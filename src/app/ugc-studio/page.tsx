import { LabHeader } from '@/components/HeroSection'
import { Footer } from '@/components/Footer'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'
import { UGCStudio } from '@/components/UGCStudio'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'UGC Studio grátis | Vydo Code Lab',
  description: 'Transforme as informações do seu produto em um plano UGC completo, pronto para gravar.',
  alternates: { canonical: '/ugc-studio' },
}

export default async function UGCStudioPage() {
  if (await isMaintenanceModeEnabled()) {
    return <MaintenancePage />
  }

  return (
    <div className="lab">
      <LabHeader />
      <MetricsTracker eventType="page_view" path="/ugc-studio" />
      <main>
        <UGCStudio />
        <a className="lab-btn primary" href="/story-lab">Criar figurinhas no Story Lab</a>
      </main>
      <Footer />
    </div>
  )
}
