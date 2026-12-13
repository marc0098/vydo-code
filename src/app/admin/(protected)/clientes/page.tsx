import Link from 'next/link'
import { ClienteManualForm } from '@/components/admin/ClienteManualForm'
import { ClientActions, type CrmClientRow } from '@/components/admin/ClientActions'
import {
  CRM_PLAN_LABELS,
  CRM_STATUS_LABELS,
  getCrmClientsForAdmin,
  type CrmStatus,
} from '@/lib/crm'

export const dynamic = 'force-dynamic'

const DAY_MS = 24 * 60 * 60 * 1000

type TabId = 'pending' | 'active' | 'expiring' | 'overdue' | 'all'

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'pending', label: 'Pendentes' },
  { id: 'active', label: 'Ativos' },
  { id: 'expiring', label: 'Vencendo (≤ 5 dias)' },
  { id: 'overdue', label: 'Vencidos / Suspensos' },
  { id: 'all', label: 'Todos' },
]

function graceLimit(paidUntil: Date | null, graceDays: number): number | null {
  if (!paidUntil) return null
  return paidUntil.getTime() + Math.max(0, graceDays) * DAY_MS
}

function isExpired(paidUntil: Date | null, graceDays: number): boolean {
  const limit = graceLimit(paidUntil, graceDays)
  return limit !== null && Date.now() > limit
}

function isExpiring(paidUntil: Date | null, graceDays: number): boolean {
  if (!paidUntil) return false
  const limit = graceLimit(paidUntil, graceDays)
  if (limit === null) return false
  const now = Date.now()
  return limit >= now && paidUntil.getTime() <= now + 5 * DAY_MS
}

function statusBadgeClass(status: CrmStatus): string {
  if (status === 'active') return 'crm-badge crm-badge--active'
  if (status === 'suspended') return 'crm-badge crm-badge--suspended'
  if (status === 'canceled') return 'crm-badge crm-badge--canceled'
  return 'crm-badge crm-badge--pending'
}

export default async function AdminClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status } = await searchParams
  const tab: TabId =
    status && TABS.some((item) => item.id === status)
      ? (status as TabId)
      : 'pending'

  const clients = await getCrmClientsForAdmin()

  const counts = {
    pending: clients.filter((client) => client.status === 'pending').length,
    active: clients.filter((client) => client.status === 'active').length,
    expiring: clients.filter(
      (client) =>
        client.status === 'active' &&
        isExpiring(client.paidUntil, client.graceDays),
    ).length,
    overdue: clients.filter(
      (client) =>
        client.status === 'suspended' ||
        client.status === 'canceled' ||
        (client.status === 'active' &&
          isExpired(client.paidUntil, client.graceDays)),
    ).length,
    all: clients.length,
  }

  const filtered = clients.filter((client) => {
    if (tab === 'pending') return client.status === 'pending'
    if (tab === 'active') return client.status === 'active'
    if (tab === 'expiring') {
      return (
        client.status === 'active' &&
        isExpiring(client.paidUntil, client.graceDays)
      )
    }
    if (tab === 'overdue') {
      return (
        client.status === 'suspended' ||
        client.status === 'canceled' ||
        (client.status === 'active' &&
          isExpired(client.paidUntil, client.graceDays))
      )
    }
    return true
  })

  const rows: CrmClientRow[] = filtered.map((client) => ({
    id: client.id,
    companyName: client.companyName,
    contactName: client.contactName,
    email: client.email,
    whatsapp: client.whatsapp,
    slug: client.slug,
    plan: client.plan,
    planLabel: CRM_PLAN_LABELS[client.plan],
    status: client.status,
    statusLabel: CRM_STATUS_LABELS[client.status],
    licenseKeyPrefix: client.licenseKeyPrefix,
    paidUntil: client.paidUntil?.toISOString() ?? null,
    graceDays: client.graceDays,
    lastSeenAt: client.lastSeenAt?.toISOString() ?? null,
    notes: client.notes,
    setupCents: client.setupCents,
    monthlyCents: client.monthlyCents,
  }))

  return (
    <div className="admin-container">
      <div className="admin-page-header">
        <div>
          <span className="section-kicker">Distribuição comercial</span>
          <h1 className="admin-page-title">Clientes CRM</h1>
          <p className="admin-panel-sub">
            Aprove solicitações, gere licenças e controle suspensão ou renovação
            do VydoFlow sem tocar no servidor.
          </p>
        </div>
        <ClienteManualForm />
      </div>

      <section className="admin-kpi-grid crm-kpi-grid" aria-label="Resumo de clientes">
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Solicitações pendentes</span>
          <strong className="admin-kpi-value">{counts.pending}</strong>
          <span className="admin-kpi-sub">Aguardando aprovação</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Clientes ativos</span>
          <strong className="admin-kpi-value">{counts.active}</strong>
          <span className="admin-kpi-sub">Com licença emitida</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Vencendo em 5 dias</span>
          <strong className="admin-kpi-value">{counts.expiring}</strong>
          <span className="admin-kpi-sub">Inclui carência</span>
        </div>
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Vencidos / suspensos</span>
          <strong className="admin-kpi-value">{counts.overdue}</strong>
          <span className="admin-kpi-sub">Bloqueio ou ação manual</span>
        </div>
      </section>

      <nav className="crm-tabs" aria-label="Filtrar clientes">
        {TABS.map((item) => (
          <Link
            key={item.id}
            href={item.id === 'pending' ? '/admin/clientes' : `/admin/clientes?status=${item.id}`}
            className={`crm-tab ${tab === item.id ? 'crm-tab--active' : ''}`}
          >
            {item.label}
            <span className="crm-tab-count">{counts[item.id]}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <div className="admin-panel crm-empty">
          <p>Nenhum cliente nesta aba.</p>
        </div>
      ) : (
        <div className="crm-client-list">
          {rows.map((client) => {
            const paidUntilDate = client.paidUntil
              ? new Date(client.paidUntil)
              : null
            const expired = isExpired(paidUntilDate, client.graceDays)
            return (
              <article className="crm-client-card" key={client.id}>
                <div className="crm-client-head">
                  <div className="crm-client-identity">
                    <h2>{client.companyName}</h2>
                    <span className="crm-client-slug">
                      {client.slug}.vydocode.com.br
                    </span>
                  </div>
                  <div className="crm-client-badges">
                    <span className={statusBadgeClass(client.status)}>
                      {client.statusLabel}
                    </span>
                    {expired && client.status === 'active' && (
                      <span className="crm-badge crm-badge--expired">Vencido</span>
                    )}
                  </div>
                </div>

                <div className="crm-client-details">
                  <div>
                    <span className="crm-detail-label">Responsável</span>
                    <span>{client.contactName}</span>
                  </div>
                  <div>
                    <span className="crm-detail-label">Contato</span>
                    <span>{client.whatsapp}</span>
                    <span className="crm-detail-muted">{client.email}</span>
                  </div>
                  <div>
                    <span className="crm-detail-label">Plano</span>
                    <span>{client.planLabel}</span>
                  </div>
                  <div>
                    <span className="crm-detail-label">Licença</span>
                    <span>{client.licenseKeyPrefix ?? 'Ainda não gerada'}</span>
                  </div>
                  <div>
                    <span className="crm-detail-label">Pago até</span>
                    <span>
                      {paidUntilDate
                        ? paidUntilDate.toLocaleDateString('pt-BR', {
                            timeZone: 'America/Sao_Paulo',
                          })
                        : 'Sem vencimento'}
                    </span>
                    <span className="crm-detail-muted">
                      Carência de {client.graceDays} dias
                    </span>
                  </div>
                  <div>
                    <span className="crm-detail-label">Subdomínio</span>
                    <code className="crm-detail-code">
                      /{client.slug}
                    </code>
                  </div>
                </div>

                <ClientActions client={client} />
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
