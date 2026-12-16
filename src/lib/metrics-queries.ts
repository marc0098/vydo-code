import { headers } from 'next/headers'
import { gte } from 'drizzle-orm'
import { withRlsContext } from '@/db'
import { labItems, metricsEvents } from '@/db/schema'
import { getAdminSession } from '@/lib/auth'
import {
  hasValidOwnerDeviceCookie,
  maskIpForDisplay,
  signOwnerLinkToken,
  syncAdminOwnerIp,
} from '@/lib/metrics-owner'
import { getClientIp } from '@/lib/rate-limit'

export interface DailyMetricPoint {
  dateKey: string
  label: string
  views: number
  clicks: number
}

export interface TopItemMetric {
  slug: string
  title: string
  tier: 'free' | 'pro'
  category: string
  views: number
  clicks: number
}

export interface RecentAccessMetric {
  id: number
  eventType: 'page_view' | 'item_view' | 'cta_click' | 'download'
  targetLabel: string
  deviceType: string
  sourceLabel: string
  createdAt: Date
}

export async function getDashboardMetrics() {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Não autorizado')
  }

  const now = Date.now()
  const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)
  const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000)

  const clientIp = getClientIp(await headers())
  const [ownerShield, currentDeviceMarked, ignoreToken, [events30d, allItems]] =
    await Promise.all([
      syncAdminOwnerIp(session.sub, clientIp),
      hasValidOwnerDeviceCookie(),
      signOwnerLinkToken(),
      withRlsContext({ role: 'admin', userId: session.sub }, async (tx) =>
        Promise.all([
          tx
            .select()
            .from(metricsEvents)
            .where(gte(metricsEvents.createdAt, thirtyDaysAgo)),
          tx.select().from(labItems),
        ]),
      ),
    ])

  let views7d = 0
  let views30d = 0
  let clicks7d = 0
  let clicks30d = 0
  const visitors7dSet = new Set<string>()
  const visitors30dSet = new Set<string>()

  // Build last 7 days buckets
  const dayBuckets = new Map<string, DailyMetricPoint>()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000)
    const dateKey = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
    })
    dayBuckets.set(dateKey, { dateKey, label, views: 0, clicks: 0 })
  }

  const itemStatsMap = new Map<string, { views: number; clicks: number }>()
  const pageViewsMap = new Map<string, number>()
  const sourceStatsMap = new Map<string, number>()

  for (const ev of events30d) {
    const ts = ev.createdAt instanceof Date ? ev.createdAt.getTime() : Number(ev.createdAt)
    const isLast7d = ts >= sevenDaysAgo.getTime()
    const dateKey = new Date(ts).toISOString().slice(0, 10)

    visitors30dSet.add(ev.visitorHash)
    if (isLast7d) visitors7dSet.add(ev.visitorHash)

    const isView = ev.eventType === 'page_view' || ev.eventType === 'item_view'
    const isClick = ev.eventType === 'cta_click' || ev.eventType === 'download'

    if (isView) {
      views30d++
      if (isLast7d) views7d++
      const bucket = dayBuckets.get(dateKey)
      if (bucket) bucket.views++
      if (ev.eventType === 'page_view') {
        pageViewsMap.set(ev.path, (pageViewsMap.get(ev.path) ?? 0) + 1)
      }
    }

    if (isClick) {
      clicks30d++
      if (isLast7d) clicks7d++
      const bucket = dayBuckets.get(dateKey)
      if (bucket) bucket.clicks++
    }

    const src = ev.sourceLabel ?? 'Direto'
    sourceStatsMap.set(src, (sourceStatsMap.get(src) ?? 0) + 1)

    if (ev.itemId) {
      const current = itemStatsMap.get(ev.itemId) ?? { views: 0, clicks: 0 }
      if (ev.eventType === 'item_view') current.views++
      if (isClick) current.clicks++
      itemStatsMap.set(ev.itemId, current)
    }
  }

  const topItems: TopItemMetric[] = allItems
    .map((item) => {
      const stats = itemStatsMap.get(item.slug) ?? { views: 0, clicks: 0 }
      return {
        slug: item.slug,
        title: item.title,
        tier: item.tier,
        category: item.category,
        views: stats.views,
        clicks: stats.clicks,
      }
    })
    .sort((a, b) => b.views + b.clicks * 2 - (a.views + a.clicks * 2))
    .slice(0, 6)

  const publishedItems = allItems.filter((i) => i.published)
  const freeCount = publishedItems.filter((i) => i.tier === 'free').length
  const proCount = publishedItems.filter((i) => i.tier === 'pro').length

  const itemTitleBySlug = new Map(allItems.map((i) => [i.slug, i.title]))

  const recentAccesses: RecentAccessMetric[] = [...events30d]
    .sort((a, b) => {
      const ta = a.createdAt instanceof Date ? a.createdAt.getTime() : Number(a.createdAt)
      const tb = b.createdAt instanceof Date ? b.createdAt.getTime() : Number(b.createdAt)
      return tb - ta || b.id - a.id
    })
    .slice(0, 15)
    .map((ev) => ({
      id: ev.id,
      eventType: ev.eventType,
      targetLabel: ev.itemId
        ? (itemTitleBySlug.get(ev.itemId) ?? ev.itemId)
        : ev.path === '/'
          ? 'Página Inicial'
          : ev.path,
      deviceType: ev.deviceType ?? 'desktop',
      sourceLabel: ev.sourceLabel ?? 'Direto',
      createdAt:
        ev.createdAt instanceof Date
          ? ev.createdAt
          : new Date(Number(ev.createdAt)),
    }))

  const topPages = Array.from(pageViewsMap.entries())
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6)

  const topSources = Array.from(sourceStatsMap.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  return {
    views7d,
    views30d,
    clicks7d,
    clicks30d,
    uniqueVisitors7d: visitors7dSet.size,
    uniqueVisitors30d: visitors30dSet.size,
    totalItems: allItems.length,
    publishedCount: publishedItems.length,
    freeCount,
    proCount,
    dailySeries: Array.from(dayBuckets.values()),
    topItems,
    topPages,
    topSources,
    recentAccesses,
    ownerShield: {
      enabled: ownerShield.enabled,
      ipMasks: ownerShield.ipHashes.map((e) => e.mask),
      currentIpMask: maskIpForDisplay(clientIp),
      currentDeviceMarked,
      ignorePath: `/api/metrics/ignore?t=${encodeURIComponent(ignoreToken)}`,
    },
  }
}
