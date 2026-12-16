import { createHash } from 'node:crypto'
import { cookies } from 'next/headers'
import { eq } from 'drizzle-orm'
import { jwtVerify, SignJWT } from 'jose'
import { withRlsContext } from '@/db'
import { siteSettings } from '@/db/schema'

export const OWNER_DEVICE_COOKIE = 'vydo_owner_device'
export const SECURE_OWNER_DEVICE_COOKIE = '__Host-vydo_owner_device'
export const OWNER_SHIELD_SETTING_KEY = 'metrics_owner_shield_v1'

const OWNER_IP_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000
const MAX_TRACKED_OWNER_IPS = 3

export interface OwnerIpEntry {
  hash: string
  mask: string
  updatedAt: number
}

export interface OwnerShieldConfig {
  enabled: boolean
  ipHashes: OwnerIpEntry[]
}

function getOwnerSecretKey(): Uint8Array {
  const envSecret = process.env.AUTH_SECRET?.trim()
  if (process.env.NODE_ENV === 'production') {
    if (!envSecret || envSecret.length < 32) {
      throw new Error(
        'AUTH_SECRET must be set with at least 32 characters in production.',
      )
    }
    return new TextEncoder().encode(`owner-metrics:${envSecret}`)
  }

  if (!envSecret) throw new Error('Set AUTH_SECRET in .env')
  return new TextEncoder().encode(`owner-metrics:${envSecret}`)
}

export function getOwnerDeviceCookieName(): string {
  const isSecure =
    process.env.NODE_ENV === 'production' &&
    process.env.COOKIE_SECURE !== 'false'
  return isSecure ? SECURE_OWNER_DEVICE_COOKIE : OWNER_DEVICE_COOKIE
}

export function hashOwnerIp(ip: string): string {
  const secret = process.env.AUTH_SECRET ?? 'vydo-metrics-salt'
  return createHash('sha256')
    .update(`owner-ip:${ip.trim()}:${secret}`)
    .digest('hex')
    .slice(0, 24)
}

export function maskIpForDisplay(ip: string): string {
  const trimmed = ip.trim()
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(trimmed)) {
    const parts = trimmed.split('.')
    return `${parts[0]}.${parts[1]}.${parts[2]}.*`
  }
  if (trimmed.includes(':')) {
    return `${trimmed.split(':').slice(0, 3).join(':')}::*`
  }
  return 'local'
}

export function isAllowedMetricsHost(request: Request): boolean {
  if (process.env.NODE_ENV !== 'production') {
    return true
  }

  const host = (
    request.headers.get('x-forwarded-host') ??
    request.headers.get('host') ??
    ''
  )
    .split(',')[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, '')

  return host === 'vydocode.com.br' || host === 'www.vydocode.com.br'
}

export async function signOwnerDeviceToken(): Promise<string> {
  return new SignJWT({ typ: 'owner_dev' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('365d')
    .sign(getOwnerSecretKey())
}

export async function verifyOwnerDeviceToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getOwnerSecretKey())
    return payload.typ === 'owner_dev'
  } catch {
    return false
  }
}

export async function signOwnerLinkToken(): Promise<string> {
  return new SignJWT({ typ: 'owner_link' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(getOwnerSecretKey())
}

export async function verifyOwnerLinkToken(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, getOwnerSecretKey())
    return payload.typ === 'owner_link'
  } catch {
    return false
  }
}

export async function hasValidOwnerDeviceCookie(): Promise<boolean> {
  const cookieStore = await cookies()
  const token =
    cookieStore.get(getOwnerDeviceCookieName())?.value ??
    cookieStore.get(OWNER_DEVICE_COOKIE)?.value
  if (!token) return false
  return verifyOwnerDeviceToken(token)
}

export async function issueOwnerDeviceCookie(): Promise<void> {
  const token = await signOwnerDeviceToken()
  const cookieStore = await cookies()
  const isSecure =
    process.env.NODE_ENV === 'production' &&
    process.env.COOKIE_SECURE !== 'false'

  cookieStore.set(getOwnerDeviceCookieName(), token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecure,
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
}

export async function readOwnerShieldConfig(): Promise<OwnerShieldConfig> {
  try {
    const row = await withRlsContext({ role: 'anon' }, async (tx) => {
      const [found] = await tx
        .select({ value: siteSettings.value })
        .from(siteSettings)
        .where(eq(siteSettings.key, OWNER_SHIELD_SETTING_KEY))
        .limit(1)
      return found ?? null
    })

    if (!row) {
      return { enabled: true, ipHashes: [] }
    }

    const parsed = JSON.parse(row.value) as Partial<OwnerShieldConfig>
    const now = Date.now()
    const ipHashes = Array.isArray(parsed.ipHashes)
      ? parsed.ipHashes.filter(
          (entry): entry is OwnerIpEntry =>
            Boolean(entry) &&
            typeof entry.hash === 'string' &&
            typeof entry.mask === 'string' &&
            typeof entry.updatedAt === 'number' &&
            now - entry.updatedAt < OWNER_IP_MAX_AGE_MS,
        )
      : []

    return {
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
      ipHashes: ipHashes.slice(0, MAX_TRACKED_OWNER_IPS),
    }
  } catch {
    return { enabled: true, ipHashes: [] }
  }
}

export async function syncAdminOwnerIp(
  adminUserId: string,
  clientIp: string,
): Promise<OwnerShieldConfig> {
  const current = await readOwnerShieldConfig()
  const trimmedIp = clientIp.trim()
  if (
    !trimmedIp ||
    trimmedIp === 'local' ||
    trimmedIp === '127.0.0.1' ||
    trimmedIp === '::1'
  ) {
    return current
  }

  const hash = hashOwnerIp(trimmedIp)
  const existingLatest = current.ipHashes[0]
  const now = Date.now()

  // Avoid unnecessary writes if the most recent IP hash was refreshed within the last hour
  if (
    existingLatest?.hash === hash &&
    now - existingLatest.updatedAt < 60 * 60 * 1000
  ) {
    return current
  }

  const nextEntry: OwnerIpEntry = {
    hash,
    mask: maskIpForDisplay(trimmedIp),
    updatedAt: now,
  }

  const nextConfig: OwnerShieldConfig = {
    enabled: current.enabled,
    ipHashes: [
      nextEntry,
      ...current.ipHashes.filter((entry) => entry.hash !== hash),
    ].slice(0, MAX_TRACKED_OWNER_IPS),
  }

  await withRlsContext({ role: 'admin', userId: adminUserId }, async (tx) => {
    await tx
      .insert(siteSettings)
      .values({
        key: OWNER_SHIELD_SETTING_KEY,
        value: JSON.stringify(nextConfig),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          value: JSON.stringify(nextConfig),
          updatedAt: new Date(),
        },
      })
  })

  return nextConfig
}

export async function setOwnerIpShieldEnabled(
  adminUserId: string,
  enabled: boolean,
): Promise<void> {
  const current = await readOwnerShieldConfig()
  const nextConfig: OwnerShieldConfig = {
    enabled,
    ipHashes: current.ipHashes,
  }

  await withRlsContext({ role: 'admin', userId: adminUserId }, async (tx) => {
    await tx
      .insert(siteSettings)
      .values({
        key: OWNER_SHIELD_SETTING_KEY,
        value: JSON.stringify(nextConfig),
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          value: JSON.stringify(nextConfig),
          updatedAt: new Date(),
        },
      })
  })
}

export async function isOwnerIpIgnored(clientIp: string): Promise<boolean> {
  const trimmedIp = clientIp.trim()
  if (!trimmedIp || trimmedIp === 'local') return false

  const config = await readOwnerShieldConfig()
  if (!config.enabled || config.ipHashes.length === 0) {
    return false
  }

  const hash = hashOwnerIp(trimmedIp)
  return config.ipHashes.some((entry) => entry.hash === hash)
}
