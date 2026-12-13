'use client'

import { useActionState, useState } from 'react'
import {
  approveClientAction,
  renewClientAction,
  rotateLicenseKeyAction,
  saveClientNotesAction,
  toggleSuspensionAction,
  type ClienteActionState,
} from '@/app/admin/clientes-actions'

const EMPTY: ClienteActionState = {}

export interface CrmClientRow {
  id: string
  companyName: string
  contactName: string
  email: string
  whatsapp: string
  slug: string
  plan: 'mensal' | 'anual' | 'licenca'
  planLabel: string
  status: 'pending' | 'active' | 'suspended' | 'canceled'
  statusLabel: string
  licenseKeyPrefix: string | null
  paidUntil: string | null
  graceDays: number
  lastSeenAt: string | null
  notes: string
  setupCents: number
  monthlyCents: number
}

function money(cents: number): string {
  if (!cents) return '—'
  return (cents / 100).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  })
}

function dateTime(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
    timeZone: 'America/Sao_Paulo',
  })
}

function isOnline(iso: string | null): boolean {
  if (!iso) return false
  return Date.now() - new Date(iso).getTime() < 10 * 60 * 1000
}

export function ClientActions({ client }: { client: CrmClientRow }) {
  const [approveState, approveAction, approvePending] = useActionState(
    approveClientAction,
    EMPTY,
  )
  const [renewState, renewAction, renewPending] = useActionState(
    renewClientAction,
    EMPTY,
  )
  const [suspendState, suspendAction, suspendPending] = useActionState(
    toggleSuspensionAction,
    EMPTY,
  )
  const [rotateState, rotateAction, rotatePending] = useActionState(
    rotateLicenseKeyAction,
    EMPTY,
  )
  const [notesState, notesAction, notesPending] = useActionState(
    saveClientNotesAction,
    EMPTY,
  )
  const [copied, setCopied] = useState('')

  const licenseState = approveState.licenseKey
    ? approveState
    : rotateState.licenseKey
      ? rotateState
      : null

  // Recém-aprovado: a lista ainda mostra "Pendente" até a próxima navegação
  // (de propósito, para a chave não sumir da tela antes de ser copiada).
  const activated = Boolean(approveState.licenseKey || rotateState.licenseKey)
  const status = activated ? 'active' : client.status

  const error =
    approveState.error ||
    renewState.error ||
    suspendState.error ||
    rotateState.error ||
    notesState.error
  const message =
    approveState.message ||
    renewState.message ||
    suspendState.message ||
    notesState.message
  const busy =
    approvePending || renewPending || suspendPending || rotatePending

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      window.setTimeout(() => setCopied(''), 1800)
    } catch {
      window.prompt('Copie manualmente:', value)
    }
  }

  const cloudflareBlock = licenseState?.cloudflare
    ? [
        `Subdomain: ${licenseState.cloudflare.subdomain}`,
        `Domain: ${licenseState.cloudflare.domain}`,
        `Service URL: ${licenseState.cloudflare.serviceUrl}`,
      ].join('\n')
    : ''

  return (
    <div className="crm-row-actions">
      <div className="crm-status-line">
        <span
          className={`crm-health ${isOnline(client.lastSeenAt) ? 'crm-health--online' : 'crm-health--offline'}`}
        >
          <span className="crm-health-dot" />
          {isOnline(client.lastSeenAt) ? 'Online' : 'Offline'}
        </span>
        <span className="crm-health-meta">
          Último contato: {dateTime(client.lastSeenAt)}
        </span>
      </div>

      <div className="crm-actions-line">
        {status === 'pending' && (
          <form action={approveAction}>
            <input type="hidden" name="id" value={client.id} />
            <button type="submit" className="vf-submit crm-btn" disabled={busy}>
              {approvePending ? 'Gerando...' : 'Aprovar & gerar licença'}
            </button>
          </form>
        )}

        {status !== 'pending' && client.plan !== 'licenca' && (
          <form action={renewAction}>
            <input type="hidden" name="id" value={client.id} />
            <button type="submit" className="admin-action-btn" disabled={busy}>
              {renewPending ? 'Renovando...' : 'Renovar +30 dias'}
            </button>
          </form>
        )}

        {status !== 'pending' && (
          <form action={suspendAction}>
            <input type="hidden" name="id" value={client.id} />
            <button
              type="submit"
              className="admin-action-btn admin-action-btn--danger"
              disabled={busy}
              onClick={(event) => {
                if (
                  status !== 'suspended' &&
                  !window.confirm(
                    `Suspender ${client.companyName}? A instância bloqueia o acesso na próxima verificação, mas os dados continuam salvos.`,
                  )
                ) {
                  event.preventDefault()
                }
              }}
            >
              {suspendPending
                ? 'Salvando...'
                : status === 'suspended'
                  ? 'Reativar'
                  : 'Suspender'}
            </button>
          </form>
        )}

        {client.licenseKeyPrefix && (
          <form action={rotateAction}>
            <input type="hidden" name="id" value={client.id} />
            <button
              type="submit"
              className="admin-action-btn"
              disabled={busy}
              onClick={(event) => {
                if (
                  !window.confirm(
                    'Rotacionar a chave invalida a licença atual. A instância fica bloqueada até você atualizar o VYDO_LICENSE_KEY no servidor. Continuar?',
                  )
                ) {
                  event.preventDefault()
                }
              }}
            >
              {rotatePending ? 'Gerando...' : 'Rotacionar chave'}
            </button>
          </form>
        )}
      </div>

      {error && (
        <p className="admin-alert" role="alert">
          {error}
        </p>
      )}
      {message && !error && (
        <p className="crm-ok" role="status">
          {message}
        </p>
      )}

      {licenseState?.licenseKey && (
        <div className="crm-license-box">
          <span className="crm-license-kicker">
            Chave exibida uma única vez. Copie agora — a lista atualiza quando
            você sair e voltar.
          </span>
          <div className="crm-copy-row">
            <code className="crm-code">{licenseState.licenseKey}</code>
            <button
              type="button"
              className="admin-action-btn"
              onClick={() => copy('key', licenseState.licenseKey ?? '')}
            >
              {copied === 'key' ? 'Copiado' : 'Copiar chave'}
            </button>
          </div>

          {licenseState.command && (
            <>
              <span className="crm-license-label">
                Comando no servidor (vydoflow)
              </span>
              <div className="crm-copy-row">
                <pre className="crm-code crm-code--block">
                  <code>{licenseState.command}</code>
                </pre>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => copy('cmd', licenseState.command ?? '')}
                >
                  {copied === 'cmd' ? 'Copiado' : 'Copiar comando'}
                </button>
              </div>
            </>
          )}

          {cloudflareBlock && (
            <>
              <span className="crm-license-label">
                Rota no Cloudflare Tunnel
              </span>
              <div className="crm-copy-row">
                <pre className="crm-code crm-code--block">
                  <code>{cloudflareBlock}</code>
                </pre>
                <button
                  type="button"
                  className="admin-action-btn"
                  onClick={() => copy('cf', cloudflareBlock)}
                >
                  {copied === 'cf' ? 'Copiado' : 'Copiar rota'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <details className="crm-notes">
        <summary>Anotações internas</summary>
        <form action={notesAction} className="crm-notes-form">
          <input type="hidden" name="id" value={client.id} />
          <textarea
            className="vf-textarea"
            name="notes"
            rows={3}
            maxLength={2000}
            defaultValue={client.notes}
            placeholder="Pagamento, combinados, próximo contato..."
          />
          <button type="submit" className="admin-action-btn" disabled={notesPending}>
            {notesPending ? 'Salvando...' : 'Salvar anotações'}
          </button>
        </form>
      </details>

      <div className="crm-row-meta">
        <span>Setup: {money(client.setupCents)}</span>
        <span>Mensal: {money(client.monthlyCents)}</span>
        <span>Carência: {client.graceDays} dias</span>
      </div>

      <div className="crm-row-contact">
        <span>{client.contactName}</span>
        <span>{client.email}</span>
        <span>{client.whatsapp}</span>
        <span>{client.planLabel}</span>
      </div>
    </div>
  )
}
