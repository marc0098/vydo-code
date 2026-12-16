import { AdminNavLink } from '@/components/admin/AdminNavLink'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { logoutAdminAction } from '@/app/admin/actions'
import { VydoLogo } from '@/components/VydoLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import {
  ChartMetricsIcon,
  ExternalLinkIcon,
  CloudServerIcon,
  FolderContentIcon,
  PlusCircleIcon,
  ShieldTotpIcon,
  UsersTeamIcon,
  WrenchMaintenanceIcon,
} from '@/components/icons/src'
import { getAdminSession } from '@/lib/auth'
import { countPendingCrmClients } from '@/lib/crm'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login')
  }

  const maintenanceActive = await isMaintenanceModeEnabled()
  const pendingClients = await countPendingCrmClients()

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-inner">
          <div className="admin-brand-group">
            <VydoLogo />
            <span className="admin-badge">ADMIN</span>
          </div>

          <nav className="admin-nav" aria-label="Navegação do painel">
            <AdminNavLink href="/admin">
              <ChartMetricsIcon size={16} />
              <span>Métricas</span>
            </AdminNavLink>
            <AdminNavLink href="/admin/conteudos">
              <FolderContentIcon size={16} />
              <span>Conteúdos</span>
            </AdminNavLink>
            <AdminNavLink href="/admin/bio">
              <ExternalLinkIcon size={16} />
              <span>Link da bio</span>
            </AdminNavLink>
            <AdminNavLink href="/admin/clientes">
              <UsersTeamIcon size={16} />
              <span>Clientes CRM</span>
              {pendingClients > 0 && (
                <span className="admin-nav-badge" aria-label={`${pendingClients} solicitações pendentes`}>
                  {pendingClients}
                </span>
              )}
            </AdminNavLink>
            <AdminNavLink href="/admin/sites">
              <CloudServerIcon size={16} />
              <span>Sites Nuvem</span>
            </AdminNavLink>
            <AdminNavLink href="/admin/manutencao">
              <WrenchMaintenanceIcon size={16} />
              <span>Manutenção</span>
              {maintenanceActive && (
                <span
                  className="admin-maint-nav-dot"
                  aria-label="Modo manutenção ativo"
                />
              )}
            </AdminNavLink>
            <AdminNavLink href="/admin/seguranca">
              <ShieldTotpIcon size={16} />
              <span>Segurança 2FA</span>
            </AdminNavLink>
            <AdminNavLink href="/admin/conteudos/novo">
              <PlusCircleIcon size={16} />
              <span>Novo Conteúdo</span>
            </AdminNavLink>
          </nav>

          <div className="admin-user-actions">
            <ThemeToggle />
            <Link href="/" target="_blank" className="admin-ext-link">
              Ver site ↗
            </Link>
            <form action={logoutAdminAction}>
              <button type="submit" className="admin-logout-btn">
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="admin-main">{children}</main>
    </div>
  )
}
