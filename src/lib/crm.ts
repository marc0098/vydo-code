import { createHash, randomBytes, randomUUID } from 'node:crypto'
import { count, desc, eq } from 'drizzle-orm'
import { withRlsContext } from '@/db'
import { crmClients, type DbCrmClient } from '@/db/schema'
import { getAdminSession } from '@/lib/auth'

export const CRM_PLANS = ['mensal', 'anual', 'licenca'] as const
export type CrmPlan = (typeof CRM_PLANS)[number]

export const CRM_STATUSES = ['pending', 'active', 'suspended', 'canceled'] as const
export type CrmStatus = (typeof CRM_STATUSES)[number]

export const CRM_PLAN_LABELS: Record<CrmPlan, string> = {
  mensal: 'SaaS Gerenciado — mensal',
  anual: 'SaaS Gerenciado — anual',
  licenca: 'Licença Dedicada',
}

export const CRM_STATUS_LABELS: Record<CrmStatus, string> = {
  pending: 'Pendente',
  active: 'Ativo',
  suspended: 'Suspenso',
  canceled: 'Cancelado',
}

const RESERVED_SLUGS = new Set([
  'www',
  'crm',
  'admin',
  'api',
  'mail',
  'app',
  'painel',
  'dashboard',
  'vydo',
  'vydocode',
  'vydoflow',
  'suporte',
  'status',
  'blog',
  'docs',
  'help',
  'smtp',
  'ftp',
  'ns1',
  'ns2',
  'localhost',
])

export function normalizeSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
}

export function isValidSlug(slug: string): boolean {
  return (
    /^[a-z0-9-]{3,32}$/.test(slug) &&
    !slug.startsWith('-') &&
    !slug.endsWith('-') &&
    !slug.includes('--') &&
    !RESERVED_SLUGS.has(slug)
  )
}

export function normalizeWhatsapp(value: string): string | null {
  const digits = value.replace(/\D/g, '')
  if (digits.length < 10 || digits.length > 15) return null
  return digits
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) && value.length <= 160
}

export function hashLicenseKey(key: string): string {
  return createHash('sha256').update(key).digest('hex')
}

/** vf_live_ + 24 bytes em hexadecimal (48 caracteres). */
export function generateLicenseKey(): string {
  return `vf_live_${randomBytes(24).toString('hex')}`
}

/** Prefixo visível só para identificar a chave no painel: vf_live_9a2c… */
export function licenseKeyPrefix(key: string): string {
  return `${key.slice(0, 12)}…`
}

export function buildLicenseCommand(slug: string, licenseKey: string): string {
  return `~/vydoflow/novo-cliente.sh ${slug} ${licenseKey}`
}

export interface CrmLeadInput {
  companyName: string
  contactName: string
  email: string
  whatsapp: string
  slug: string
  plan: CrmPlan
  notes?: string
}

export async function isSlugAvailable(slug: string): Promise<boolean> {
  const row = await withRlsContext({ role: 'admin' }, async (tx) => {
    const [found] = await tx
      .select({ id: crmClients.id })
      .from(crmClients)
      .where(eq(crmClients.slug, slug))
      .limit(1)
    return found ?? null
  })
  return !row
}

export async function createCrmLead(
  input: CrmLeadInput,
): Promise<{ id: string }> {
  const id = randomUUID()
  const now = new Date()

  // A política pública de INSERT só aceita status pending e sem licença.
  await withRlsContext({ role: 'anon' }, async (tx) => {
    await tx.insert(crmClients).values({
      id,
      companyName: input.companyName,
      contactName: input.contactName,
      email: input.email,
      whatsapp: input.whatsapp,
      slug: input.slug,
      plan: input.plan,
      setupCents: 0,
      monthlyCents: 0,
      status: 'pending',
      licenseKeyHash: null,
      licenseKeyPrefix: null,
      paidUntil: null,
      graceDays: 3,
      lastSeenAt: null,
      notes: input.notes ?? '',
      createdAt: now,
      updatedAt: now,
    })
  })

  return { id }
}

export async function getCrmClientsForAdmin(): Promise<DbCrmClient[]> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  return withRlsContext({ role: 'admin', userId: session.sub }, async (tx) =>
    tx.select().from(crmClients).orderBy(desc(crmClients.createdAt)),
  )
}

export async function getCrmClientByIdForAdmin(
  id: string,
): Promise<DbCrmClient | null> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  return withRlsContext({ role: 'admin', userId: session.sub }, async (tx) => {
    const [found] = await tx
      .select()
      .from(crmClients)
      .where(eq(crmClients.id, id))
      .limit(1)
    return found ?? null
  })
}

export async function countPendingCrmClients(): Promise<number> {
  const session = await getAdminSession()
  if (!session) return 0

  const [row] = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) =>
      tx
        .select({ total: count() })
        .from(crmClients)
        .where(eq(crmClients.status, 'pending')),
  )
  return Number(row?.total ?? 0)
}

/** Consulta da licença: o RLS só libera a linha cujo hash bate com app.license_hash. */
export async function getCrmClientByLicenseHash(
  licenseHash: string,
): Promise<DbCrmClient | null> {
  return withRlsContext(
    { role: 'anon', licenseHash },
    async (tx) => {
      const [found] = await tx
        .select()
        .from(crmClients)
        .where(eq(crmClients.licenseKeyHash, licenseHash))
        .limit(1)
      return found ?? null
    },
  )
}

export async function touchCrmClientLastSeen(
  id: string,
  when = new Date(),
): Promise<void> {
  await withRlsContext({ role: 'admin' }, async (tx) => {
    await tx
      .update(crmClients)
      .set({ lastSeenAt: when, updatedAt: when })
      .where(eq(crmClients.id, id))
  })
}
