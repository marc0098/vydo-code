import { AdminSitesClient } from '@/components/AdminSitesClient'
import { listCloudflareSites, type HostedSiteMeta } from '@/lib/cloudflare-sites'

export const dynamic = 'force-dynamic'

export default async function AdminSitesPage() {
  let items: HostedSiteMeta[] = []
  try {
    items = await listCloudflareSites()
  } catch {
    items = []
  }

  return <AdminSitesClient initialItems={items} />
}
