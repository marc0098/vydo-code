import type { Metadata } from 'next'
import { MaintenancePage } from '@/components/MaintenancePage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Em Manutenção — Vydo Code Lab',
  description:
    'Estamos aprimorando sua experiência no Vydo Code Lab. Por favor, volte em breve.',
}

export default function ManutencaoRoutePage() {
  return <MaintenancePage />
}
