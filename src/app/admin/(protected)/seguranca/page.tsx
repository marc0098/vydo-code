import { eq } from 'drizzle-orm'
import { redirect } from 'next/navigation'
import { TotpSetupCard } from '@/components/admin/TotpSetupCard'
import { withRlsContext } from '@/db'
import { users } from '@/db/schema'
import { getAdminSession } from '@/lib/auth'
import { buildOtpAuthUri, generateTotpSecret } from '@/lib/totp'

export const dynamic = 'force-dynamic'

export default async function AdminSegurancaPage() {
  const session = await getAdminSession()
  if (!session) {
    redirect('/admin/login')
  }

  const user = await withRlsContext(
    { role: 'admin', userId: session.sub },
    async (tx) => {
      const [found] = await tx
        .select({
          email: users.email,
          totpEnabled: users.totpEnabled,
        })
        .from(users)
        .where(eq(users.id, session.sub))
        .limit(1)
      return found ?? null
    },
  )

  if (!user) {
    redirect('/admin/login')
  }

  const secret = user.totpEnabled ? undefined : generateTotpSecret()
  const otpauthUri = secret ? buildOtpAuthUri(user.email, secret) : undefined

  return (
    <div className="admin-container admin-container--narrow">
      <div className="admin-page-header">
        <div>
          <span className="section-kicker">Autenticação</span>
          <h1 className="admin-page-title">Segurança &amp; 2FA (MFA)</h1>
        </div>
      </div>

      <TotpSetupCard
        enabled={user.totpEnabled}
        email={user.email}
        secret={secret}
        otpauthUri={otpauthUri}
      />
    </div>
  )
}
