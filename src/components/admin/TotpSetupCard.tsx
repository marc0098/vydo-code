'use client'

import { useActionState, useState } from 'react'
import { disableTotpAction, enableTotpAction } from '@/app/admin/actions'

interface TotpSetupCardProps {
  enabled: boolean
  email: string
  secret?: string
  otpauthUri?: string
}

export function TotpSetupCard({
  enabled,
  email,
  secret,
  otpauthUri,
}: TotpSetupCardProps) {
  const [enableState, enableAction, enabling] = useActionState(
    enableTotpAction,
    {},
  )
  const [disableState, disableAction, disabling] = useActionState(
    disableTotpAction,
    {},
  )
  const [copied, setCopied] = useState(false)

  function copySecret() {
    if (!secret || !navigator.clipboard) return
    void navigator.clipboard.writeText(secret).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    })
  }

  return (
    <section className="admin-maint-card">
      <div>
        <span
          className={`admin-maint-pill ${
            enabled ? 'admin-maint-pill--off' : 'admin-maint-pill--on'
          }`}
        >
          <span className="admin-maint-pill-dot" />
          {enabled ? '2FA TOTP Ativo' : '2FA Desativado'}
        </span>

        <h2 className="admin-maint-heading">
          {enabled
            ? 'Autenticação em duas etapas está protegendo sua conta'
            : 'Ativar autenticação em duas etapas (Google Authenticator / Authy)'}
        </h2>
        <p className="admin-maint-desc">
          Conta: <strong>{email}</strong>
        </p>
      </div>

      {enabled ? (
        <form action={disableAction} className="admin-form">
          {disableState.error && (
            <div className="admin-alert" role="alert">
              {disableState.error}
            </div>
          )}

          <label className="admin-field">
            <span className="admin-label">Confirme sua senha atual para desativar</span>
            <input
              type="password"
              name="currentPassword"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="admin-input"
            />
          </label>

          <button
            type="submit"
            disabled={disabling}
            className="admin-action-btn admin-action-btn--danger"
            style={{ width: 'fit-content' }}
          >
            {disabling ? 'Desativando...' : 'Desativar 2FA'}
          </button>
        </form>
      ) : (
        <div className="admin-form">
          {enableState.error && (
            <div className="admin-alert" role="alert">
              {enableState.error}
            </div>
          )}

          <div className="admin-maint-meta" style={{ flexDirection: 'column', gap: 8 }}>
            <span>1. Abra o Google Authenticator, Authy ou Microsoft Authenticator e adicione uma chave manual (ou toque no link abaixo no celular):</span>
            <code style={{ color: 'var(--peach)', fontSize: 14, wordBreak: 'break-all' }}>
              {secret}
            </code>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
              <button
                type="button"
                onClick={copySecret}
                className="admin-action-btn"
              >
                {copied ? 'Chave copiada!' : 'Copiar chave'}
              </button>
              {otpauthUri && (
                <a href={otpauthUri} className="admin-action-btn">
                  Abrir no app autenticador ↗
                </a>
              )}
            </div>
          </div>

          <form action={enableAction} className="admin-form">
            <input type="hidden" name="secret" value={secret ?? ''} />
            <label className="admin-field">
              <span className="admin-label">2. Digite o código de 6 dígitos gerado no app</span>
              <input
                type="text"
                name="code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                placeholder="000000"
                className="admin-input"
              />
            </label>

            <button
              type="submit"
              disabled={enabling}
              className="lab-modal-primary"
              style={{ width: 'fit-content', border: 0, cursor: 'pointer' }}
            >
              {enabling ? 'Ativando...' : 'Ativar 2FA'}
            </button>
          </form>
        </div>
      )}
    </section>
  )
}
