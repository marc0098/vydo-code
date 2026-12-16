'use client'

import { useState } from 'react'
import type { HostedSiteMeta, HostedSiteStatus } from '@/lib/cloudflare-sites'

export function AdminSitesClient({ initialItems }: { initialItems: HostedSiteMeta[] }) {
  const [items, setItems] = useState<HostedSiteMeta[]>(initialItems)
  const [busySlug, setBusySlug] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const refresh = async () => {
    setError(null)
    const res = await fetch('/api/admin/sites', { cache: 'no-store' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setError(data.error || 'Falha ao carregar sites.')
      return
    }
    setItems(data.items || [])
  }

  const changeStatus = async (slug: string, status: HostedSiteStatus) => {
    setBusySlug(slug)
    setError(null)
    try {
      const res = await fetch('/api/admin/sites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, status }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Erro ao atualizar status.')
      setItems((prev) => prev.map((it) => (it.slug === slug ? data.site : it)))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar.')
    } finally {
      setBusySlug(null)
    }
  }

  const removeSite = async (slug: string) => {
    if (!confirm(`Excluir permanentemente o site "${slug}" da Cloudflare?`)) return
    setBusySlug(slug)
    setError(null)
    try {
      const res = await fetch(`/api/admin/sites?slug=${encodeURIComponent(slug)}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Erro ao excluir.')
      }
      setItems((prev) => prev.filter((it) => it.slug !== slug))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.')
    } finally {
      setBusySlug(null)
    }
  }

  const statusLabel = (st: HostedSiteStatus) => {
    if (st === 'active') return 'No ar'
    if (st === 'suspended') return 'Pausado'
    return 'Aguardando Pix (R$ 30)'
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="admin-page-header" style={{marginBottom:0,overflowWrap:"anywhere"}}>
        <div>
          <span className="section-kicker">Cloudflare</span>
          <h1 className="admin-page-title">Sites hospedados</h1>
          <p style={{ margin: '4px 0 0', fontSize: 13.5, color: 'var(--muted)' }}>
            Sites criados pelo público em <code>sites.vydocode.com.br/&lt;slug&gt;</code> — ative em 1 clique após receber o Pix de R$ 30.
          </p>
        </div>
        <button
          type="button"
          onClick={refresh}
          style={{
            minHeight: 40,
            padding: '0 16px',
            borderRadius: 10,
            border: '1px solid var(--line-strong)',
            background: 'var(--bg-card)',
            color: 'var(--ink)',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ↻ Atualizar lista
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(220,38,38,.12)', color: '#dc2626', fontSize: 13, fontWeight: 700 }}>
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div style={{ padding: 36, borderRadius: 18, border: '1px solid var(--line)', background: 'var(--bg-card)', textAlign: 'center', color: 'var(--muted)' }}>
          Nenhum site enviado ainda. Quando alguém clicar em <strong>Publicar no ar — R$ 30</strong> no Criador de Sites, ele aparecerá aqui automaticamente.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: 14 }}>
          {items.map((site) => {
            const isBusy = busySlug === site.slug
            const badgeColor =
              site.status === 'active'
                ? { bg: 'rgba(22,163,74,.14)', fg: '#16a34a' }
                : site.status === 'suspended'
                  ? { bg: 'rgba(220,38,38,.14)', fg: '#dc2626' }
                  : { bg: 'rgba(217,119,6,.16)', fg: '#d97706' }

            return (
              <article
                key={site.slug}
                style={{
                  padding: 18,
                  borderRadius: 16,
                  border: '1px solid var(--line)',
                  background: 'var(--bg-card)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <strong style={{ fontSize: 16 }}>{site.title}</strong>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 800,
                      background: badgeColor.bg,
                      color: badgeColor.fg,
                    }}
                  >
                    {statusLabel(site.status)}
                  </span>
                </div>

                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 700, wordBreak: 'break-all' }}
                >
                  {site.url} ↗
                </a>

                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  Modelo: <strong>{site.template}</strong>
                  {site.whatsapp ? ` · WhatsApp: ${site.whatsapp}` : ''}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto', paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                  {site.status !== 'active' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => changeStatus(site.slug, 'active')}
                      style={{
                        minHeight: 36,
                        padding: '0 13px',
                        borderRadius: 10,
                        border: 0,
                        background: '#16a34a',
                        color: '#fff',
                        fontSize: 12,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      ✓ Ativar site
                    </button>
                  )}
                  {site.status === 'active' && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => changeStatus(site.slug, 'suspended')}
                      style={{
                        minHeight: 36,
                        padding: '0 13px',
                        borderRadius: 10,
                        border: '1px solid var(--line-strong)',
                        background: 'var(--bg-elevated)',
                        color: 'var(--ink)',
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Pausar
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => removeSite(site.slug)}
                    style={{
                      minHeight: 36,
                      padding: '0 12px',
                      borderRadius: 10,
                      border: '1px solid rgba(220,38,38,.35)',
                      background: 'transparent',
                      color: '#dc2626',
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: 'pointer',
                      marginLeft: 'auto',
                    }}
                  >
                    Excluir
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
