import { LabHeader } from '@/components/HeroSection'
import { Footer } from '@/components/Footer'
import { UGCStudio } from '@/components/UGCStudio'

export const metadata = {
  title: 'UGC Studio grátis | Vydo Code Lab',
  description: 'Transforme as informações do seu produto em um plano UGC completo, pronto para gravar.',
}

export default function UGCStudioPage() {
  return <div className="lab"><LabHeader /><main><UGCStudio /></main><Footer /></div>
}
