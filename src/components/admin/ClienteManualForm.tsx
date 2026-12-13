'use client'

import { useActionState, useState } from 'react'
import {
  createManualClientAction,
  type ClienteActionState,
} from '@/app/admin/clientes-actions'

const EMPTY: ClienteActionState = {}

function normalizeSlugInput(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
}

export function ClienteManualForm() {
  const [state, action, pending] = useActionState(
    createManualClientAction,
    EMPTY,
  )
  const [slug, setSlug] = useState('')
  const [copied, setCopied] = useState('')

  async function copy(label: string, value: string) {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(label)
      window.setTimeout(() => setCopied(''), 1800)
    } catch {
      window.prompt('Copie manualmente:', value)
    }
  }

  const cloudflareBlock = state.cloudflare
    ? [
        `Subdomain: ${state.cloudflare.subdomain}`,
        `Domain: ${state.cloudflare.domain}`,
        `Service URL: ${state.cloudflare.serviceUrl}`,
      ].join('\n')
    : ''

  return (
    <details className="crm-manual">
      <summary className="vf-submit crm-manual-toggle">
        + Novo Cliente Manual
      </summary>

      <form action={action} className="crm-manual-form">
        <div className="vf-form-grid">
          <label className="vf-field">
            <span className="vf-label">Empresa *</span>
            <input className="vf-input" name="companyName" required maxLength={120} />
          </label>
          <label className="vf-field">
            <span className="vf-label">Responsável *</span>
            <input className="vf-input" name="contactName" required maxLength={120} />
          </label>
          <label className="vf-field">
            <span className="vf-label">WhatsApp *</span>
            <input className="vf-input" name="whatsapp" required maxLength={32} />
          </label>
          <label className="vf-field">
            <span className="vf-label">E-mail *</span>
            <input className="vf-input" name="email" type="email" required maxLength={160} />
          </label>
          <label className="vf-field">
            <span className="vf-label">Subdomínio *</span>
            <input
              className="vf-input"
              name="slug"
              required
              maxLength={32}
              value={slug}
              onChange={(event) => setSlug(normalizeSlugInput(event.target.value))}
              placeholder="clinica-silva"
            />
            <span className="vf-hint">
              {slug ? `${slug}.vydocode.com.br` : 'clinica-silva.vydocode.com.br'}
            </span>
          </label>
          <label className="vf-field">
            <span className="vf-label">Plano *</span>
            <select className="vf-select" name="plan" defaultValue="mensal">
              <option value="mensal">SaaS Gerenciado — mensal</option>
              <option value="anual">SaaS Gerenciado — anual</option>
              <option value="licenca">Licença Dedicada</option>
            </select>
          </label>
          <label className="vf-field">
            <span className="vf-label">Setup (R$)</span>
            <input className="vf-input" name="setupReais" inputMode="decimal" placeholder="0" />
          </label>
          <label className="vf-field">
            <span className="vf-label">Mensalidade (R$)</span>
            <input className="vf-input" name="monthlyReais" inputMode="decimal" placeholder="0" />
          </label>
          <label className="vf-field">
            <span className="vf-label">Carência (dias)</span>
            <input
              className="vf-input"
              name="graceDays"
              type="number"
              min={0}
              max={90}
              defaultValue={3}
            />
          </label>
          <label className="vf-field vf-field--full">
            <span className="vf-label">Anotações</span>
            <textarea className="vf-textarea" name="notes" rows={3} maxLength={2000} />
          </label>
        </div>

        {state.error && (
          <p className="vf-error" role="alert">
            {state.error}
          </p>
        )}
        {state.message && !state.error && (
          <p className="crm-ok" role="status">
            {state.message}
          </p>
        )}

        <button className="vf-submit" type="submit" disabled={pending}>
          {pending ? 'Cadastrando...' : 'Cadastrar e gerar licença'}
        </button>

        {state.licenseKey && (
          <div className="crm-license-box">
            <span className="crm-license-kicker">
              Chave exibida uma única vez. Guarde agora.
            </span>
            <div className="crm-copy-row">
              <code className="crm-code">{state.licenseKey}</code>
              <button
                type="button"
                className="admin-action-btn"
                onClick={() => copy('key', state.licenseKey ?? '')}
              >
                {copied === 'key' ? 'Copiado' : 'Copiar chave'}
              </button>
            </div>

            {state.command && (
              <>
                <span className="crm-license-label">Comando no servidor</span>
                <div className="crm-copy-row">
                  <pre className="crm-code crm-code--block">
                    <code>{state.command}</code>
                  </pre>
                  <button
                    type="button"
                    className="admin-action-btn"
                    onClick={() => copy('cmd', state.command ?? '')}
                  >
                    {copied === 'cmd' ? 'Copiado' : 'Copiar comando'}
                  </button>
                </div>
              </>
            )}

            {cloudflareBlock && (
              <>
                <span className="crm-license-label">Rota no Cloudflare Tunnel</span>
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
      </form>
    </details>
  )
}
