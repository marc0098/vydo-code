'use client'

import { useActionState } from 'react'
import { type ActionState, loginAdminAction } from '@/app/admin/actions'

const INITIAL_STATE: ActionState = {}

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    INITIAL_STATE,
  )

  return (
    <form action={formAction} className="admin-form">
      {state.error && (
        <div className="admin-alert" role="alert">
          {state.error}
        </div>
      )}

      {state.requiresMfa && state.mfaToken ? (
        <>
          <input type="hidden" name="mfaToken" value={state.mfaToken} />
          <label className="admin-field">
            <span className="admin-label">Código do autenticador (2FA)</span>
            <input
              type="text"
              name="totpCode"
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              autoFocus
              autoComplete="one-time-code"
              placeholder="000000"
              className="admin-input"
            />
          </label>
        </>
      ) : (
        <>
          <label className="admin-field">
            <span className="admin-label">E-mail</span>
            <input
              type="email"
              name="email"
              required
              autoComplete="email"
              placeholder="seu@email.com"
              className="admin-input"
            />
          </label>

          <label className="admin-field">
            <span className="admin-label">Senha</span>
            <input
              type="password"
              name="password"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="admin-input"
            />
          </label>
        </>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="lab-modal-primary admin-submit"
      >
        {isPending
          ? 'Verificando...'
          : state.requiresMfa
            ? 'Confirmar Código 2FA'
            : 'Entrar no Painel'}
      </button>
    </form>
  )
}
