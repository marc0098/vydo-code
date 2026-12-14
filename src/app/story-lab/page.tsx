import { LabHeader } from '@/components/HeroSection'
import { Footer } from '@/components/Footer'
import { MaintenancePage } from '@/components/MaintenancePage'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'
import { MetricsTracker } from '@/components/MetricsTracker'
import { Studio } from './Studio'
import './story.css'

export const dynamic = 'force-dynamic'
export const metadata = {
  title:'Figurinhas grátis para Stories | Vydo Story Lab',
  description:'Personalize figurinhas, aplique sobre fotos e baixe PNG transparente ou Story em alta resolução.',
  alternates:{canonical:'/story-lab'},
}
export default async function Page(){
  if(await isMaintenanceModeEnabled()) return <MaintenancePage/>
  return <div className="lab"><LabHeader/><MetricsTracker eventType="page_view" path="/story-lab"/><Studio/><Footer/></div>
}
