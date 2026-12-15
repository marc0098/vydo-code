import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { readBio } from '@/lib/bio-settings'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'
import { BioShowcase } from './BioShowcase'
import './bio.css'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Marcelo · Vydo Code Lab',
  robots: { index: false, follow: true },
}

export default async function Bio({ searchParams }: {
  searchParams: Promise<{ abrir?: string }>
}) {
  const ua = (await headers()).get('user-agent') || ''
  if (!/\bInstagram\b/i.test(ua)) redirect('/')
  if (await isMaintenanceModeEnabled()) return <MaintenancePage />
  const platform = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) ? 'ios' : 'other'
  const { abrir } = await searchParams
  const links = await readBio().catch(() => null)
  if (!links) redirect('/')
  return <main className="bio-page">
    <MetricsTracker eventType="page_view" path="/bio" />
    <BioShowcase links={links.filter(link=>link.enabled)} platform={platform} fallback={abrir} />
  </main>
}
