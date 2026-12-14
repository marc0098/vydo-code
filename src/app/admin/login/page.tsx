import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/admin/LoginForm'
import { VydoLogo } from '@/components/VydoLogo'
import { getAdminSession } from '@/lib/auth'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Acesso administrativo | Vydo Code Lab',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
}

export default async function AdminLoginPage() {
  const session = await getAdminSession()
  if (session) {
    redirect('/admin')
  }

  return (
    <main className="admin-login-shell">
      <div className="admin-login-card">
        <div className="admin-login-top">
          <VydoLogo />
          <span className="admin-badge">ADMIN</span>
        </div>

        <h1 className="admin-login-title">Acesso Administrativo</h1>
        <p className="admin-login-subtitle">
          Entre para visualizar métricas do Vydo Code Lab e gerenciar sistemas,
          skills e prompts.
        </p>

        <LoginForm />

        <div className="admin-login-footer">
          <Link href="/" className="product-back-link">
            ← Voltar ao site público
          </Link>
        </div>
      </div>
    </main>
  )
}
