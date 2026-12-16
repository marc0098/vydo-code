import Link from 'next/link'
import { OwnerMetricsShieldCard } from '@/components/admin/OwnerMetricsShieldCard'
import { ResetMetricsButton } from '@/components/admin/ResetMetricsButton'
import { getDashboardMetrics } from '@/lib/metrics-queries'

export const dynamic = 'force-dynamic'

function formatEventAction(
  eventType: 'page_view' | 'item_view' | 'cta_click' | 'download',
): string {
  if (eventType === 'download' || eventType === 'cta_click') {
    return 'Acessou produto'
  }
  if (eventType === 'item_view') {
    return 'Visualizou produto'
  }
  return 'Visitou página'
}

export default async function AdminDashboardPage() {
  const metrics = await getDashboardMetrics()
  const maxDailyViews = Math.max(
    ...metrics.dailySeries.map((d) => d.views),
    1,
  )

  return (
    <div className="admin-container">
      <div className="admin-page-header">
        <div>
          <span className="section-kicker">Visão geral</span>
          <h1 className="admin-page-title">Métricas do Lab</h1>
        </div>
        <div className="admin-header-actions">
          <ResetMetricsButton />
          <Link href="/admin/conteudos/novo" className="lab-modal-primary">
            + Adicionar Conteúdo
          </Link>
        </div>
      </div>

      <p className="admin-metrics-note">
        Robôs, localhost, recarregamentos repetidos (F5 &lt; 30 min), seu Wi-Fi residencial e seus dispositivos marcados como Dono são filtrados automaticamente.
      </p>

      <OwnerMetricsShieldCard {...metrics.ownerShield} />

      <section className="admin-kpi-grid" aria-label="Indicadores principais">
        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Visualizações (7 dias)</span>
          <strong className="admin-kpi-value">{metrics.views7d}</strong>
          <span className="admin-kpi-sub">{metrics.views30d} nos últimos 30 dias</span>
        </div>

        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Visitantes únicos (7 dias)</span>
          <strong className="admin-kpi-value">{metrics.uniqueVisitors7d}</strong>
          <span className="admin-kpi-sub">
            {metrics.uniqueVisitors30d} nos últimos 30 dias
          </span>
        </div>

        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Cliques & Downloads (7 dias)</span>
          <strong className="admin-kpi-value">{metrics.clicks7d}</strong>
          <span className="admin-kpi-sub">{metrics.clicks30d} nos últimos 30 dias</span>
        </div>

        <div className="admin-kpi-card">
          <span className="admin-kpi-label">Catálogo publicado</span>
          <strong className="admin-kpi-value">
            {metrics.publishedCount}/{metrics.totalItems}
          </strong>
          <span className="admin-kpi-sub">
            {metrics.freeCount} Grátis • {metrics.proCount} Pro
          </span>
        </div>
      </section>

      <div className="admin-two-col">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">Acessos nos últimos 7 dias</h2>
            <span className="admin-panel-sub">Páginas públicas</span>
          </div>

          <div className="admin-chart">
            {metrics.dailySeries.map((day) => {
              const heightPct = Math.max(
                Math.round((day.views / maxDailyViews) * 100),
                day.views > 0 ? 10 : 3,
              )
              return (
                <div key={day.dateKey} className="admin-chart-col">
                  <span className="admin-chart-count">{day.views}</span>
                  <div className="admin-chart-track">
                    <div
                      className="admin-chart-bar"
                      style={{ height: `${heightPct}%` }}
                      title={`${day.label}: ${day.views} visualizações, ${day.clicks} cliques`}
                    />
                  </div>
                  <span className="admin-chart-label">{day.label}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2 className="admin-panel-title">Páginas mais acessadas (30d)</h2>
            <span className="admin-panel-sub">Visitantes reais</span>
          </div>

          <div className="admin-rank-list">
            {metrics.topPages.map((pg) => (
              <div key={pg.path} className="admin-rank-row">
                <div className="admin-rank-info">
                  <span className="admin-rank-title">
                    {pg.path === '/' ? 'Página Inicial (/)' : pg.path}
                  </span>
                </div>
                <div className="admin-rank-numbers">
                  <span>{pg.views} views</span>
                </div>
              </div>
            ))}
            {metrics.topPages.length === 0 && (
              <p className="admin-empty-cell">Nenhuma visualização registrada.</p>
            )}
          </div>

          <div className="admin-panel-head" style={{ marginTop: 18 }}>
            <h2 className="admin-panel-title">Origens de tráfego (30d)</h2>
            <Link href="/admin/conteudos" className="course-link">
              Catálogo →
            </Link>
          </div>

          <div className="admin-rank-list">
            {metrics.topSources.map((src) => (
              <div key={src.source} className="admin-rank-row">
                <div className="admin-rank-info">
                  <span className="admin-rank-title">{src.source}</span>
                </div>
                <div className="admin-rank-numbers">
                  <span>{src.count} eventos</span>
                </div>
              </div>
            ))}
            {metrics.topSources.length === 0 && (
              <p className="admin-empty-cell">Nenhuma origem registrada.</p>
            )}
          </div>
        </section>
      </div>

      <section className="admin-panel" style={{ marginTop: 20 }}>
        <div className="admin-panel-head">
          <h2 className="admin-panel-title">Últimos Acessos Reais</h2>
          <span className="admin-panel-sub">Últimos 15 eventos filtrados</span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ação</th>
                <th>Destino</th>
                <th>Origem</th>
                <th>Dispositivo</th>
                <th>Horário</th>
              </tr>
            </thead>
            <tbody>
              {metrics.recentAccesses.map((ev) => (
                <tr key={ev.id}>
                  <td>{formatEventAction(ev.eventType)}</td>
                  <td>{ev.targetLabel}</td>
                  <td>
                    <span className="category-chip">{ev.sourceLabel}</span>
                  </td>
                  <td>
                    {ev.deviceType === 'mobile' ? 'Celular' : 'Computador'}
                  </td>
                  <td>
                    {ev.createdAt.toLocaleString('pt-BR', {
                      dateStyle: 'short',
                      timeStyle: 'short',
                      timeZone: 'America/Sao_Paulo',
                    })}
                  </td>
                </tr>
              ))}

              {metrics.recentAccesses.length === 0 && (
                <tr>
                  <td colSpan={5} className="admin-empty-cell">
                    Nenhum acesso real registrado ainda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
