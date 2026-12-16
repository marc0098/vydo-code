'use client'

import { useState, useTransition } from 'react'
import { toggleOwnerIpShieldAction } from '@/app/admin/actions'

export function OwnerMetricsShieldCard({
  enabled,
  ipMasks,
  currentIpMask,
  currentDeviceMarked,
  ignorePath,
}: {
  enabled: boolean
  ipMasks: string[]
  currentIpMask: string
  currentDeviceMarked: boolean
  ignorePath: string
}) {
  const [copied, setCopied] = useState(false)
  const [isPending, startTransition] = useTransition()

  function handleToggle() {
    const data = new FormData()
    data.set('enabled', enabled ? 'false' : 'true')
    startTransition(async () => {
      await toggleOwnerIpShieldAction(data)
    })
  }

  async function handleCopyMobileLink() {
    const fullUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${ignorePath}`
        : `https://vydocode.com.br${ignorePath}`
    try {
      await navigator.clipboard.writeText(fullUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copie este link e abra no celular / Instagram:', fullUrl)
    }
  }

  return (
    <section className="admin-panel" style={{ marginBottom: 20 }}>
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-panel-title">Blindagem de Métricas Reais</h2>
          <span className="admin-panel-sub">
            Seus acessos em casa (Wi-Fi), aba anônima e aparelhos marcados não entram nos números.
          </span>
        </div>
        <button
          type="button"
          onClick={handleToggle}
          disabled={isPending}
          className="admin-action-btn"
        >
          {isPending
            ? 'Salvando...'
            : enabled
              ? 'Pausar filtro do Wi-Fi'
              : 'Ativar filtro do Wi-Fi'}
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 12,
          marginTop: 12,
          fontSize: 13,
        }}
      >
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
          }}
        >
          <strong>Rede Wi-Fi do Proprietário</strong>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>
            {enabled
              ? ipMasks.length > 0
                ? `Ativo (${ipMasks.join(', ')})`
                : `Ativo (IP atual: ${currentIpMask})`
              : 'Pausado (seu Wi-Fi está sendo contado)'}
          </p>
        </div>

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
          }}
        >
          <strong>Este navegador</strong>
          <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>
            {currentDeviceMarked
              ? 'Marcado como Dono (365 dias, mesmo após sair do Admin)'
              : 'Sessão admin ativa'}
          </p>
        </div>

        <div
          style={{
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--bg)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            justifyContent: 'space-between',
          }}
        >
          <div>
            <strong>Ignorar seu celular no 4G/5G e Instagram</strong>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>
              Copie o link (válido 24h) e abra 1 vez no celular e no Instagram.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyMobileLink}
            className="admin-action-btn"
          >
            {copied ? 'Link copiado!' : 'Copiar link para marcar celular'}
          </button>
        </div>
      </div>
    </section>
  )
}
