'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { and, eq, ne } from 'drizzle-orm'
import { withRlsContext } from '@/db'
import { labItems, metricsEvents, siteSettings, users } from '@/db/schema'
import {
  getAdminSession,
  getSessionCookieName,
  SECURE_SESSION_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  signAdminToken,
  signPreAuthMfaToken,
  verifyPreAuthMfaToken,
} from '@/lib/auth'
import { hashPassword, verifyPassword } from '@/lib/password'
import {
  getClientIp,
  peekFailureCount,
  recordLoginFailure,
  resetRateLimit,
} from '@/lib/rate-limit'
import { verifyTotpCode } from '@/lib/totp'
import { issueOwnerDeviceCookie, setOwnerIpShieldEnabled } from '@/lib/metrics-owner'

export interface ActionState {
  error?: string
  requiresMfa?: boolean
  mfaToken?: string
}

const LOGIN_LOCK_WINDOW_MS = 15 * 60 * 1000
const DUMMY_PASSWORD_HASH = hashPassword('dummy-constant-time-pad-2026')

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

function isSafeHttpOrRelativeUrl(value: string): boolean {
  if (value.startsWith('/') && !value.startsWith('//')) {
    return true
  }
  try {
    const parsed = new URL(value)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

async function applyProgressiveDelay(failures: number): Promise<void> {
  const delayMs = Math.min(Math.max(failures, 1) * 750, 3500)
  await new Promise((resolve) => setTimeout(resolve, delayMs))
}

async function issueAdminSessionCookie(user: {
  id: string
  email: string
  name: string
}) {
  const token = await signAdminToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: 'admin',
  })

  const cookieStore = await cookies()
  const isSecure =
    process.env.NODE_ENV === 'production' &&
    process.env.COOKIE_SECURE !== 'false'

  cookieStore.set(getSessionCookieName(), token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecure,
    path: '/',
    maxAge: 60 * 60 * 12,
  })

  await issueOwnerDeviceCookie()
}

export async function loginAdminAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const clientIp = getClientIp(await headers())
  const ipFailKey = `login:fail:ip:${clientIp}`
  const mfaToken = String(formData.get('mfaToken') ?? '').trim()
  const totpCode = String(formData.get('totpCode') ?? '').trim()

  if (peekFailureCount(ipFailKey) >= 8) {
    console.warn(`[auth] admin login locked ip=${clientIp}`)
    return {
      error: 'Acesso temporariamente bloqueado. Aguarde alguns minutos.',
    }
  }

  // Step 2: verify TOTP 2FA challenge if pre-auth token is submitted
  if (mfaToken) {
    const preAuth = await verifyPreAuthMfaToken(mfaToken)
    if (!preAuth) {
      const fails = recordLoginFailure(ipFailKey, LOGIN_LOCK_WINDOW_MS)
      await applyProgressiveDelay(fails)
      return { error: 'Sessão de verificação expirada. Entre novamente.' }
    }

    const acctFailKey = `login:fail:acct:${clientIp}:${preAuth.email}`
    if (peekFailureCount(acctFailKey) >= 5) {
      console.warn(`[auth] admin mfa locked ip=${clientIp}`)
      return {
        error: 'Acesso temporariamente bloqueado. Aguarde alguns minutos.',
      }
    }

    const user = await withRlsContext(
      { role: 'anon', authLookupEmail: preAuth.email },
      async (tx) => {
        const [found] = await tx
          .select()
          .from(users)
          .where(eq(users.id, preAuth.sub))
          .limit(1)
        return found ?? null
      },
    )

    if (
      !user ||
      user.role !== 'admin' ||
      !user.totpEnabled ||
      !user.totpSecret ||
      !verifyTotpCode(user.totpSecret, totpCode)
    ) {
      const ipFails = recordLoginFailure(ipFailKey, LOGIN_LOCK_WINDOW_MS)
      const acctFails = recordLoginFailure(acctFailKey, LOGIN_LOCK_WINDOW_MS)
      console.warn(`[auth] admin mfa failed ip=${clientIp}`)
      await applyProgressiveDelay(Math.max(ipFails, acctFails))
      return {
        requiresMfa: true,
        mfaToken,
        error: 'Código de verificação inválido.',
      }
    }

    resetRateLimit(acctFailKey)
    await issueAdminSessionCookie(user)
    redirect('/admin')
  }

  // Step 1: email + password
  const email = String(formData.get('email') ?? '')
    .toLowerCase()
    .trim()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) {
    return { error: 'Preencha e-mail e senha.' }
  }

  const acctFailKey = `login:fail:acct:${clientIp}:${email}`
  if (peekFailureCount(acctFailKey) >= 5) {
    console.warn(`[auth] admin login locked ip=${clientIp}`)
    return {
      error: 'Acesso temporariamente bloqueado. Aguarde alguns minutos.',
    }
  }

  const user = await withRlsContext(
    { role: 'anon', authLookupEmail: email },
    async (tx) => {
      const [found] = await tx
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1)
      return found ?? null
    },
  )

  const passwordValid = verifyPassword(
    password,
    user?.passwordHash ?? DUMMY_PASSWORD_HASH,
  )

  if (!user || user.role !== 'admin' || !passwordValid) {
    const ipFails = recordLoginFailure(ipFailKey, LOGIN_LOCK_WINDOW_MS)
    const acctFails = recordLoginFailure(acctFailKey, LOGIN_LOCK_WINDOW_MS)
    console.warn(`[auth] admin login failed ip=${clientIp}`)
    await applyProgressiveDelay(Math.max(ipFails, acctFails))
    return { error: 'Credenciais inválidas.' }
  }

  if (user.totpEnabled && user.totpSecret) {
    const nextMfaToken = await signPreAuthMfaToken(user.id, user.email)
    return {
      requiresMfa: true,
      mfaToken: nextMfaToken,
    }
  }

  resetRateLimit(acctFailKey)
  await issueAdminSessionCookie(user)
  redirect('/admin')
}

export async function logoutAdminAction() {
  const cookieStore = await cookies()
  cookieStore.delete(SECURE_SESSION_COOKIE_NAME)
  cookieStore.delete(SESSION_COOKIE_NAME)
  redirect('/admin/login')
}

export async function enableTotpAction(
  _prevState: { error?: string; ok?: boolean },
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const session = await getAdminSession()
  if (!session) {
    return { error: 'Sessão expirada. Faça login novamente.' }
  }

  const secret = String(formData.get('secret') ?? '').trim().toUpperCase()
  const code = String(formData.get('code') ?? '').trim()

  if (!/^[A-Z2-7]{32}$/.test(secret) || !verifyTotpCode(secret, code)) {
    return { error: 'Código de 6 dígitos inválido. Confira o horário do celular e tente novamente.' }
  }

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .update(users)
        .set({ totpSecret: secret, totpEnabled: true })
        .where(eq(users.id, session.sub))
    },
  )

  revalidatePath('/admin/seguranca')
  return { ok: true }
}

export async function disableTotpAction(
  _prevState: { error?: string; ok?: boolean },
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const session = await getAdminSession()
  if (!session) {
    return { error: 'Sessão expirada. Faça login novamente.' }
  }

  const currentPassword = String(formData.get('currentPassword') ?? '')
  const user = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      const [found] = await tx
        .select()
        .from(users)
        .where(eq(users.id, session.sub))
        .limit(1)
      return found ?? null
    },
  )

  if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
    return { error: 'Senha atual incorreta.' }
  }

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .update(users)
        .set({ totpSecret: null, totpEnabled: false })
        .where(eq(users.id, session.sub))
    },
  )

  revalidatePath('/admin/seguranca')
  return { ok: true }
}

export async function saveLabItemAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const session = await getAdminSession()
  if (!session) {
    return { error: 'Sessão expirada. Faça login novamente.' }
  }

  const id = String(formData.get('id') ?? '').trim()
  const title = String(formData.get('title') ?? '').trim()
  const rawSlug = String(formData.get('slug') ?? '').trim()
  const slug = slugify(rawSlug || title)
  const description = String(formData.get('description') ?? '').trim()
  const category = String(formData.get('category') ?? 'sistema') as
    | 'sistema'
    | 'skill'
    | 'prompt'
  const tier = String(formData.get('tier') ?? 'free') as 'free' | 'pro'
  const priceReaisRaw = String(formData.get('priceReais') ?? '0')
    .replace(',', '.')
    .trim()
  const meta = String(formData.get('meta') ?? '').trim()
  const imageUrl = String(formData.get('imageUrl') ?? '').trim()
  const deliveryUrl = String(formData.get('deliveryUrl') ?? '').trim()
  const highlightsText = String(formData.get('highlightsText') ?? '')
  const published = formData.get('published') === 'on'

  if (!title || !slug || !description || !meta || !imageUrl) {
    return {
      error: 'Preencha todos os campos obrigatórios (título, descrição, meta e imagem).',
    }
  }

  if (!isSafeHttpOrRelativeUrl(imageUrl)) {
    return { error: 'URL da imagem inválida. Use https://, http:// ou caminho começando com /.' }
  }

  if (deliveryUrl && !isSafeHttpOrRelativeUrl(deliveryUrl)) {
    return { error: 'Link de entrega inválido. Use https://, http:// ou caminho começando com /.' }
  }

  if (!['sistema', 'skill', 'prompt'].includes(category)) {
    return { error: 'Categoria inválida.' }
  }

  if (!['free', 'pro'].includes(tier)) {
    return { error: 'Plano inválido.' }
  }

  const parsedPrice = Number(priceReaisRaw)
  const priceCents =
    tier === 'pro' && Number.isFinite(parsedPrice) && parsedPrice > 0
      ? Math.round(parsedPrice * 100)
      : 0

  const highlights = highlightsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const result = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx): Promise<ActionState> => {
      const duplicateQuery = id
        ? and(eq(labItems.slug, slug), ne(labItems.id, id))
        : eq(labItems.slug, slug)

      const [existingSlug] = await tx
        .select({ id: labItems.id })
        .from(labItems)
        .where(duplicateQuery)
        .limit(1)

      if (existingSlug) {
        return { error: `Já existe um item com o slug "${slug}". Escolha outro.` }
      }

      const now = new Date()

      if (id) {
        await tx
          .update(labItems)
          .set({
            slug,
            title,
            description,
            category,
            tier,
            priceCents,
            meta,
            imageUrl,
            highlights: highlights.length > 0 ? highlights : ['Acesso completo ao material'],
            deliveryUrl,
            published,
            updatedAt: now,
          })
          .where(eq(labItems.id, id))
      } else {
        await tx.insert(labItems).values({
          id: randomUUID(),
          slug,
          title,
          description,
          category,
          tier,
          priceCents,
          meta,
          imageUrl,
          highlights: highlights.length > 0 ? highlights : ['Acesso completo ao material'],
          deliveryUrl,
          published,
          createdAt: now,
          updatedAt: now,
        })
      }

      return {}
    },
  )

  if (result.error) {
    return result
  }

  revalidatePath('/')
  revalidatePath(`/lab/${slug}`)
  revalidatePath('/admin')
  revalidatePath('/admin/conteudos')

  redirect('/admin/conteudos')
}

export async function togglePublishItemAction(id: string, nextPublished: boolean) {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  const item = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      const [found] = await tx
        .select({ slug: labItems.slug })
        .from(labItems)
        .where(eq(labItems.id, id))
        .limit(1)

      await tx
        .update(labItems)
        .set({ published: nextPublished, updatedAt: new Date() })
        .where(eq(labItems.id, id))

      return found ?? null
    },
  )

  revalidatePath('/')
  if (item?.slug) {
    revalidatePath(`/lab/${item.slug}`)
  }
  revalidatePath('/admin')
  revalidatePath('/admin/conteudos')
}

export async function deleteLabItemAction(id: string) {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  const item = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      const [found] = await tx
        .select({ slug: labItems.slug })
        .from(labItems)
        .where(eq(labItems.id, id))
        .limit(1)

      await tx.delete(labItems).where(eq(labItems.id, id))
      return found ?? null
    },
  )

  revalidatePath('/')
  if (item?.slug) {
    revalidatePath(`/lab/${item.slug}`)
  }
  revalidatePath('/admin')
  revalidatePath('/admin/conteudos')
}

async function setBooleanSiteSetting(key: string, formData: FormData) {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  const nextValue = formData.get('enabled') === 'true' ? 'true' : 'false'

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .insert(siteSettings)
        .values({
          key,
          value: nextValue,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: {
            value: nextValue,
            updatedAt: new Date(),
          },
        })
    },
  )

  revalidatePath('/')
  revalidatePath('/manutencao')
  revalidatePath('/admin')
  revalidatePath('/admin/manutencao')
}

export async function toggleMaintenanceModeAction(formData: FormData) {
  await setBooleanSiteSetting('maintenance_mode', formData)
}

export async function toggleConstructionModeAction(formData: FormData) {
  await setBooleanSiteSetting('construction_mode', formData)
}

export async function resetMetricsAction() {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx.delete(metricsEvents)
    },
  )

  revalidatePath('/admin')
}

export async function toggleOwnerIpShieldAction(formData: FormData) {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  const enabled = formData.get('enabled') === 'true'
  await setOwnerIpShieldEnabled(session.sub, enabled)
  revalidatePath('/admin')
}
