import Link from 'next/link'
import {
  toggleConstructionModeAction,
  toggleMaintenanceModeAction,
} from '@/app/admin/actions'
import {
  getConstructionStatusForAdmin,
  getMaintenanceStatusForAdmin,
} from '@/lib/settings-queries'

export const dynamic = 'force-dynamic'

function formatUpdatedAt(date: Date | null): string {
  return date
    ? date.toLocaleString('pt-BR', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'America/Sao_Paulo',
      })
    : 'Ainda não alterado'
}

export default async function AdminManutencaoPage() {
  const [maintenance, construction] = await Promise.all([
    getMaintenanceStatusForAdmin(),
    getConstructionStatusForAdmin(),
  ])
  const formattedUpdatedAt = formatUpdatedAt(maintenance.updatedAt)
  const formattedConstructionUpdatedAt = formatUpdatedAt(construction.updatedAt)

  return (
    <div className="admin-container admin-container--narrow">
      <div className="admin-page-header">
        <div>
          <span className="section-kicker">Disponibilidade</span>
          <h1 className="admin-page-title">Modo Manutenção</h1>
        </div>
        <Link
          href="/manutencao"
          target="_blank"
          className="admin-ext-link"
        >
          Pré-visualizar tela ↗
        </Link>
      </div>

      <section className="admin-maint-card">
        <div className="admin-maint-head">
          <div>
            <span
              className={`admin-maint-pill ${
                maintenance.enabled ? 'admin-maint-pill--on' : 'admin-maint-pill--off'
              }`}
            >
              <span className="admin-maint-pill-dot" />
              {maintenance.enabled ? 'Manutenção Ativa' : 'Site Online'}
            </span>
            <h2 className="admin-maint-heading">
              {maintenance.enabled
                ? 'Os visitantes estão vendo a página de manutenção'
                : 'O site está aberto normalmente para visitantes'}
            </h2>
            <p className="admin-maint-desc">
              {maintenance.enabled
                ? 'As rotas públicas (início, catálogo e produtos) exibem a tela animada "Estamos aprimorando sua experiência — Por favor, volte em breve". O painel /admin continua acessível apenas para você.'
                : 'Ative para exibir a página de manutenção nas rotas públicas. O painel administrativo continuará disponível.'}
            </p>
          </div>
        </div>

        <div className="admin-maint-meta">
          <span>Última atualização: {formattedUpdatedAt}</span>
          <span>Rota pública: /manutencao</span>
        </div>

        <div className="admin-maint-actions">
          <form action={toggleMaintenanceModeAction}>
            <input
              type="hidden"
              name="enabled"
              value={maintenance.enabled ? 'false' : 'true'}
            />
            <button
              type="submit"
              className={
                maintenance.enabled
                  ? 'admin-maint-btn admin-maint-btn--off'
                  : 'admin-maint-btn admin-maint-btn--on'
              }
            >
              {maintenance.enabled
                ? 'Desativar manutenção e voltar ao ar'
                : 'Ativar modo manutenção'}
            </button>
          </form>

          <Link href="/manutencao" target="_blank" className="admin-action-btn">
            Abrir /manutencao ↗
          </Link>
        </div>
      </section>

      <section className="admin-maint-card" style={{ marginTop: 20 }}>
        <div className="admin-maint-head">
          <div>
            <span
              className={`admin-maint-pill ${
                construction.enabled ? 'admin-maint-pill--on' : 'admin-maint-pill--off'
              }`}
            >
              <span className="admin-maint-pill-dot" />
              {construction.enabled ? 'Modo Construção Ativo' : 'Catálogo Liberado'}
            </span>
            <h2 className="admin-maint-heading">
              {construction.enabled
                ? 'O robô sinaliza a área em desenvolvimento'
                : 'Todas as seções da home estão visíveis e desbloqueadas'}
            </h2>
            <p className="admin-maint-desc">
              {construction.enabled
                ? 'Os projetos disponíveis continuam acessíveis. A seção de apoio fica oculta.'
                : 'Ative para exibir o mascote de construção sem bloquear o catálogo e ocultar a seção de apoio.'}
            </p>
          </div>
        </div>

        <div className="admin-maint-meta">
          <span>Última atualização: {formattedConstructionUpdatedAt}</span>
          <span>Afeta apenas a página inicial (/)</span>
        </div>

        <div className="admin-maint-actions">
          <form action={toggleConstructionModeAction}>
            <input
              type="hidden"
              name="enabled"
              value={construction.enabled ? 'false' : 'true'}
            />
            <button
              type="submit"
              className={
                construction.enabled
                  ? 'admin-maint-btn admin-maint-btn--off'
                  : 'admin-maint-btn admin-maint-btn--on'
              }
            >
              {construction.enabled
                ? 'Desativar modo construção e liberar seções'
                : 'Ativar modo construção'}
            </button>
          </form>

          <Link href="/" target="_blank" className="admin-action-btn">
            Ver página inicial ↗
          </Link>
        </div>
      </section>
    </div>
  )
}
