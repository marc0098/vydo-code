export type HostedSiteStatus = 'pending' | 'active' | 'suspended'

export interface HostedSiteMeta {
  slug: string
  title: string
  ownerName: string
  whatsapp: string
  template: string
  status: HostedSiteStatus
  url: string
  createdAt: string
  updatedAt: string
}

function getWorkerConfig() {
  const baseUrl = (process.env.VYDO_SITES_WORKER_URL || 'https://sites.vydocode.com.br').replace(/\/+$/, '')
  const secret = process.env.VYDO_SITES_WORKER_SECRET || ''
  if (!secret) {
    throw new Error('VYDO_SITES_WORKER_SECRET não configurado no servidor.')
  }
  return { baseUrl, secret }
}

async function workerFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { baseUrl, secret } = getWorkerConfig()
  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
    cache: 'no-store',
  })

  const data = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) {
    throw new Error(data.error || `Cloudflare Worker HTTP ${res.status}`)
  }
  return data
}

export async function publishSiteToCloudflare(input: {
  slug: string
  html: string
  title: string
  ownerName?: string
  whatsapp?: string
  template?: string
  status?: HostedSiteStatus
}): Promise<HostedSiteMeta> {
  const res = await workerFetch<{ ok: boolean; site: HostedSiteMeta }>('/_api/publish', {
    method: 'POST',
    body: JSON.stringify(input),
  })
  return res.site
}

export async function listCloudflareSites(): Promise<HostedSiteMeta[]> {
  const res = await workerFetch<{ items: HostedSiteMeta[] }>('/_api/list', {
    method: 'GET',
  })
  return res.items || []
}

export async function setCloudflareSiteStatus(
  slug: string,
  status: HostedSiteStatus,
): Promise<HostedSiteMeta> {
  const res = await workerFetch<{ ok: boolean; site: HostedSiteMeta }>('/_api/status', {
    method: 'POST',
    body: JSON.stringify({ slug, status }),
  })
  return res.site
}

export async function deleteCloudflareSite(slug: string): Promise<void> {
  await workerFetch<{ ok: boolean }>(`/_api/site?slug=${encodeURIComponent(slug)}`, {
    method: 'DELETE',
  })
}
