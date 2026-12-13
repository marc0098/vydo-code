'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { withRlsContext } from '@/db'
import { crmClients, type DbCrmClient } from '@/db/schema'
import { getAdminSession } from '@/lib/auth'
import {
  buildLicenseCommand,
  generateLicenseKey,
  hashLicenseKey,
  isValidEmail,
  isValidSlug,
  isSlugAvailable,
  licenseKeyPrefix,
  normalizeSlug,
  normalizeWhatsapp,
  CRM_PLANS,
  type CrmPlan,
} from '@/lib/crm'

const DAY_MS = 24 * 60 * 60 * 1000

export interface ClienteActionState {
  error?: string
  ok?: boolean
  message?: string
  licenseKey?: string
  command?: string
  slug?: string
  cloudflare?: {
    subdomain: string
    domain: string
    serviceUrl: string
  }
}

function cloudflareFor(slug: string) {
  return {
    subdomain: slug,
    domain: 'vydocode.com.br',
    serviceUrl: `http://vydoflow-${slug}:4180`,
  }
}

function clean(value: unknown, max: number): string {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function parseMoneyCents(value: unknown): number {
  const raw = String(value ?? '')
    .replace(/\./g, '')
    .replace(',', '.')
    .trim()
  if (!raw) return 0
  const parsed = Number(raw)
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) : 0
}

function paidUntilFor(plan: CrmPlan, from = new Date()): Date | null {
  // Licença Dedicada não expira: o bloqueio é só por suspensão manual.
  if (plan === 'licenca') return null
  const days = plan === 'mensal' ? 30 : 365
  return new Date(from.getTime() + days * DAY_MS)
}

async function clientForAdmin(id: string): Promise<DbCrmClient | null> {
  const session = await getAdminSession()
  if (!session) return null
  return withRlsContext({ role: 'admin', userId: session.sub }, async (tx) => {
    const [found] = await tx
      .select()
      .from(crmClients)
      .where(eq(crmClients.id, id))
      .limit(1)
    return found ?? null
  })
}

function licenseResult(client: DbCrmClient, licenseKey: string): ClienteActionState {
  return {
    ok: true,
    message: `Licença ativa para ${client.companyName}.`,
    licenseKey,
    command: buildLicenseCommand(client.slug, licenseKey),
    slug: client.slug,
    cloudflare: cloudflareFor(client.slug),
  }
}

export async function approveClientAction(
  _prevState: ClienteActionState,
  formData: FormData,
): Promise<ClienteActionState> {
  const session = await getAdminSession()
  if (!session) return { error: 'Sessão expirada. Faça login novamente.' }

  const id = clean(formData.get('id'), 80)
  const client = await clientForAdmin(id)
  if (!client) return { error: 'Cliente não encontrado.' }

  if (client.status === 'active' && client.licenseKeyHash) {
    return {
      error:
        'Este cliente já está ativo. Use "Rotacionar chave" se precisar gerar uma nova licença.',
    }
  }

  const licenseKey = generateLicenseKey()
  const now = new Date()
  const paidUntil = paidUntilFor(client.plan, now)

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .update(crmClients)
        .set({
          status: 'active',
          licenseKeyHash: hashLicenseKey(licenseKey),
          licenseKeyPrefix: licenseKeyPrefix(licenseKey),
          paidUntil,
          updatedAt: now,
        })
        .where(eq(crmClients.id, client.id))
    },
  )

  // Sem revalidate: a linha continua na tela com a chave para ser copiada.
  // A lista se atualiza quando o admin navegar (a chave não pode sumir aqui).
  return licenseResult(
    { ...client, status: 'active', paidUntil, licenseKeyHash: 'hash' },
    licenseKey,
  )
}

export async function renewClientAction(
  _prevState: ClienteActionState,
  formData: FormData,
): Promise<ClienteActionState> {
  const session = await getAdminSession()
  if (!session) return { error: 'Sessão expirada. Faça login novamente.' }

  const id = clean(formData.get('id'), 80)
  const client = await clientForAdmin(id)
  if (!client) return { error: 'Cliente não encontrado.' }

  if (client.plan === 'licenca') {
    return {
      ok: true,
      message:
        'Licença Dedicada não expira: o acesso só é bloqueado se você suspender manualmente.',
    }
  }

  const now = new Date()
  const base =
    client.paidUntil && client.paidUntil.getTime() > now.getTime()
      ? client.paidUntil
      : now
  const paidUntil = new Date(base.getTime() + 30 * DAY_MS)

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .update(crmClients)
        .set({ status: 'active', paidUntil, updatedAt: now })
        .where(eq(crmClients.id, client.id))
    },
  )

  revalidatePath('/admin/clientes')
  return {
    ok: true,
    message: `Renovado até ${paidUntil.toLocaleDateString('pt-BR', {
      timeZone: 'America/Sao_Paulo',
    })}.`,
  }
}

export async function toggleSuspensionAction(
  _prevState: ClienteActionState,
  formData: FormData,
): Promise<ClienteActionState> {
  const session = await getAdminSession()
  if (!session) return { error: 'Sessão expirada. Faça login novamente.' }

  const id = clean(formData.get('id'), 80)
  const client = await clientForAdmin(id)
  if (!client) return { error: 'Cliente não encontrado.' }

  if (client.status === 'pending') {
    return {
      error: 'Cliente pendente ainda não tem licença. Aprove e gere a licença primeiro.',
    }
  }

  const nextStatus = client.status === 'suspended' ? 'active' : 'suspended'
  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .update(crmClients)
        .set({ status: nextStatus, updatedAt: new Date() })
        .where(eq(crmClients.id, client.id))
    },
  )

  revalidatePath('/admin/clientes')
  return {
    ok: true,
    message:
      nextStatus === 'suspended'
        ? 'Cliente suspenso. A instância recebe o bloqueio na próxima verificação (até 5 min).'
        : 'Cliente reativado. A instância volta a funcionar na próxima verificação (até 5 min).',
  }
}

export async function rotateLicenseKeyAction(
  _prevState: ClienteActionState,
  formData: FormData,
): Promise<ClienteActionState> {
  const session = await getAdminSession()
  if (!session) return { error: 'Sessão expirada. Faça login novamente.' }

  const id = clean(formData.get('id'), 80)
  const client = await clientForAdmin(id)
  if (!client) return { error: 'Cliente não encontrado.' }

  const licenseKey = generateLicenseKey()
  const now = new Date()

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .update(crmClients)
        .set({
          licenseKeyHash: hashLicenseKey(licenseKey),
          licenseKeyPrefix: licenseKeyPrefix(licenseKey),
          updatedAt: now,
        })
        .where(eq(crmClients.id, client.id))
    },
  )

  // Mesma regra da aprovação: sem revalidate para não perder a chave na tela.
  return licenseResult(
    {
      ...client,
      licenseKeyHash: 'hash',
      licenseKeyPrefix: licenseKeyPrefix(licenseKey),
    },
    licenseKey,
  )
}

export async function saveClientNotesAction(
  _prevState: ClienteActionState,
  formData: FormData,
): Promise<ClienteActionState> {
  const session = await getAdminSession()
  if (!session) return { error: 'Sessão expirada. Faça login novamente.' }

  const id = clean(formData.get('id'), 80)
  const notes = clean(formData.get('notes'), 2000)
  const client = await clientForAdmin(id)
  if (!client) return { error: 'Cliente não encontrado.' }

  await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      await tx
        .update(crmClients)
        .set({ notes, updatedAt: new Date() })
        .where(eq(crmClients.id, client.id))
    },
  )

  revalidatePath('/admin/clientes')
  return { ok: true, message: 'Anotações salvas.' }
}

export async function createManualClientAction(
  _prevState: ClienteActionState,
  formData: FormData,
): Promise<ClienteActionState> {
  const session = await getAdminSession()
  if (!session) return { error: 'Sessão expirada. Faça login novamente.' }

  const companyName = clean(formData.get('companyName'), 120)
  const contactName = clean(formData.get('contactName'), 120)
  const email = clean(formData.get('email'), 160).toLowerCase()
  const whatsappRaw = clean(formData.get('whatsapp'), 32)
  const slug = normalizeSlug(clean(formData.get('slug'), 48))
  const planRaw = clean(formData.get('plan'), 20) as CrmPlan
  const notes = clean(formData.get('notes'), 2000)
  const setupCents = parseMoneyCents(formData.get('setupReais'))
  const monthlyCents = parseMoneyCents(formData.get('monthlyReais'))
  const graceDaysRaw = Number(formData.get('graceDays') ?? 3)
  const graceDays = Number.isFinite(graceDaysRaw)
    ? Math.max(0, Math.min(90, Math.round(graceDaysRaw)))
    : 3

  if (companyName.length < 2) return { error: 'Informe o nome da empresa.' }
  if (contactName.length < 2) return { error: 'Informe o nome do responsável.' }
  if (!isValidEmail(email)) return { error: 'Informe um e-mail válido.' }
  const whatsapp = normalizeWhatsapp(whatsappRaw)
  if (!whatsapp) return { error: 'Informe um WhatsApp válido com DDD.' }
  if (!isValidSlug(slug)) {
    return {
      error:
        'Subdomínio inválido. Use de 3 a 32 caracteres, letras minúsculas, números e hífen.',
    }
  }
  if (!CRM_PLANS.includes(planRaw)) return { error: 'Escolha um plano válido.' }
  if (!(await isSlugAvailable(slug))) {
    return { error: 'Este subdomínio já está em uso.' }
  }

  const licenseKey = generateLicenseKey()
  const now = new Date()
  const id = randomUUID()
  const paidUntil = paidUntilFor(planRaw, now)

  try {
    await withRlsContext(
      { role: 'admin', userId: session.sub },
      async (tx) => {
        await tx.insert(crmClients).values({
          id,
          companyName,
          contactName,
          email,
          whatsapp,
          slug,
          plan: planRaw,
          setupCents,
          monthlyCents,
          status: 'active',
          licenseKeyHash: hashLicenseKey(licenseKey),
          licenseKeyPrefix: licenseKeyPrefix(licenseKey),
          paidUntil,
          graceDays,
          notes,
          createdAt: now,
          updatedAt: now,
        })
      },
    )
  } catch (error) {
    const pgCode =
      (error as { code?: string; cause?: { code?: string } })?.code ??
      (error as { cause?: { code?: string } })?.cause?.code
    if (pgCode === '23505') {
      return { error: 'Este subdomínio já está em uso.' }
    }
    throw error
  }

  revalidatePath('/admin/clientes')
  revalidatePath('/admin')
  return {
    ok: true,
    message: `Cliente ${companyName} cadastrado e licenciado.`,
    licenseKey,
    command: buildLicenseCommand(slug, licenseKey),
    slug,
    cloudflare: cloudflareFor(slug),
  }
}
