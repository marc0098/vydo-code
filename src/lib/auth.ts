import { cookies } from 'next/headers'
import { jwtVerify, SignJWT } from 'jose'

export const SESSION_COOKIE_NAME = 'vydo_admin_session'
export const SECURE_SESSION_COOKIE_NAME = '__Host-vydo_admin_session'

export function getSessionCookieName(): string {
  const isSecure =
    process.env.NODE_ENV === 'production' &&
    process.env.COOKIE_SECURE !== 'false'
  return isSecure ? SECURE_SESSION_COOKIE_NAME : SESSION_COOKIE_NAME
}

export interface AdminSessionPayload {
  sub: string
  email: string
  name: string
  role: 'admin' | 'member'
}

function getSecretKey(): Uint8Array {
  const envSecret = process.env.AUTH_SECRET?.trim()
  if (process.env.NODE_ENV === 'production') {
    if (!envSecret || envSecret.length < 32) {
      throw new Error(
        'AUTH_SECRET must be set with at least 32 characters in production.',
      )
    }
    return new TextEncoder().encode(envSecret)
  }

  if (!envSecret) throw new Error('Set AUTH_SECRET in .env')
  const secret = envSecret
  return new TextEncoder().encode(secret)
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({
    typ: 'admin_sess',
    email: payload.email,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getSecretKey())
}

export async function verifyAdminToken(
  token: string,
): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    if (
      !payload.sub ||
      payload.role !== 'admin' ||
      (payload.typ && payload.typ !== 'admin_sess')
    ) {
      return null
    }
    return {
      sub: payload.sub,
      email: String(payload.email ?? ''),
      name: String(payload.name ?? 'Admin'),
      role: 'admin',
    }
  } catch {
    return null
  }
}

export async function signPreAuthMfaToken(
  userId: string,
  email: string,
): Promise<string> {
  return new SignJWT({
    typ: 'mfa_pre',
    email,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime('3m')
    .sign(getSecretKey())
}

export async function verifyPreAuthMfaToken(
  token: string,
): Promise<{ sub: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey())
    if (
      payload.typ !== 'mfa_pre' ||
      !payload.sub ||
      typeof payload.email !== 'string'
    ) {
      return null
    }
    return { sub: payload.sub, email: payload.email }
  } catch {
    return null
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies()
  const primaryName = getSessionCookieName()
  const token =
    cookieStore.get(primaryName)?.value ??
    cookieStore.get(SESSION_COOKIE_NAME)?.value
  if (!token) return null
  return verifyAdminToken(token)
}
