import type { Metadata } from 'next'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { PlanilhasClient } from '@/components/PlanilhasClient'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  alternates: {canonical:'/planilhas'},
  openGraph: {url:'/planilhas',images:['/lab-social.png']},
  title: 'Mini Sistemas no Google Sheets — Vydo Code Lab',
  description:
    '6 mini sistemas administrativos prontos em Google Sheets + Apps Script com painel HTML visual. Baixe grátis, instale na sua conta Google em 5 minutos e use sem mensalidade.',
}

export default async function PlanilhasPage() {
  if (await isMaintenanceModeEnabled()) {
    return <MaintenancePage />
  }

  return (
    <>
      <MetricsTracker eventType="page_view" path="/planilhas" />
      <PlanilhasClient />
    </>
  )
}
