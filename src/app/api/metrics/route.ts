import { createHash } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { pruneOldMetricsIfNeeded, withRlsContext } from '@/db'
import { labItems, metricsEvents } from '@/db/schema'
import { getAdminSession } from '@/lib/auth'
import {
  anonymizeIp,
  isLikelyBotOrNonBrowser,
  isSameOriginRequest,
  METRICS_SESSION_COOKIE,
  verifyMetricsToken,
} from '@/lib/metrics-auth'
import {
  hasValidOwnerDeviceCookie,
  isAllowedMetricsHost,
  isOwnerIpIgnored,
} from '@/lib/metrics-owner'
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit'

const VALID_EVENTS = new Set(['page_view', 'item_view', 'cta_click', 'download'])
const ALLOWED_BODY_KEYS = new Set([
  'token',
  'eventType',
  'itemId',
  'path',
  'referrer',
  'clientTs',
])
const MAX_BODY_BYTES = 1024
const DEDUP_WINDOW_MS = 30 * 60 * 1000
const MAX_CLIENT_TS_SKEW_MS = 5 * 60 * 1000
const VALID_PATH_RE = /^\/[a-zA-Z0-9/_-]{0,120}$/
const VALID_SLUG_RE = /^[a-z0-9-]{2,80}$/

function sanitizeReferrer(rawReferrer: unknown): string | null {
  if (typeof rawReferrer !== 'string' || !rawReferrer.trim()) {
    return null
  }
  try {
    const parsed = new URL(rawReferrer.trim())
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null
    }
    return `${parsed.origin}${parsed.pathname}`.slice(0, 200)
  } catch {
    return null
  }
}

function detectDeviceType(userAgent: string): 'mobile' | 'desktop' {
  return /(android|iphone|ipad|ipod|mobile)/i.test(userAgent) ? 'mobile' : 'desktop'
}

function detectSourceLabel(userAgent: string, referrer: string | null): string {
  const uaAndRef = `${userAgent} ${referrer ?? ''}`
  if (/instagram/i.test(uaAndRef)) return 'Instagram'
  if (/tiktok|musical_ly|bytedance/i.test(uaAndRef)) return 'TikTok'
  if (/fban|fbav|facebook\.com|fb\.com/i.test(uaAndRef)) return 'Facebook'
  if (/whatsapp/i.test(uaAndRef)) return 'WhatsApp'
  if (/google\./i.test(referrer ?? '')) return 'Google'
  if (/youtube\.com|youtu\.be/i.test(uaAndRef)) return 'YouTube'

  if (!referrer) return 'Direto'
  try {
    const host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '')
    if (
      !host ||
      host === 'vydocode.com.br' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.trycloudflare.com')
    ) {
      return 'Direto'
    }
    return host.slice(0, 60)
  } catch {
    return 'Direto'
  }
}

export async function POST(request: Request) {
  try {
    if (!isAllowedMetricsHost(request)) {
      return NextResponse.json({ ok: true, ignored: 'host' })
    }

    const adminSession = await getAdminSession()
    if (adminSession) {
      return NextResponse.json({ ok: true, ignored: 'admin' })
    }

    if (await hasValidOwnerDeviceCookie()) {
      return NextResponse.json({ ok: true, ignored: 'owner_device' })
    }

    const clientIp = getClientIp(request.headers)
    if (await isOwnerIpIgnored(clientIp)) {
      return NextResponse.json({ ok: true, ignored: 'owner_ip' })
    }

    const purpose = request.headers.get('purpose')?.toLowerCase() ?? ''
    const secPurpose = request.headers.get('sec-purpose')?.toLowerCase() ?? ''
    if (
      purpose === 'prefetch' ||
      secPurpose.includes('prefetch') ||
      request.headers.has('next-router-prefetch')
    ) {
      return NextResponse.json({ ok: true, ignored: 'prefetch' })
    }

    const userAgent = request.headers.get('user-agent')?.trim() ?? ''
    if (!isSameOriginRequest(request) || isLikelyBotOrNonBrowser(userAgent)) {
      return NextResponse.json({ ok: false }, { status: 403 })
    }

    const contentType = request.headers.get('content-type')?.toLowerCase() ?? ''
    if (!contentType.startsWith('application/json')) {
      return NextResponse.json({ ok: false }, { status: 415 })
    }

    const contentLength = Number(request.headers.get('content-length') ?? 0)
    if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false }, { status: 413 })
    }

    const cookieStore = await cookies()
    const sid = cookieStore.get(METRICS_SESSION_COOKIE)?.value
    if (!sid || !/^[a-f0-9-]{36}$/i.test(sid)) {
      return NextResponse.json({ ok: false }, { status: 403 })
    }

    const rateIp1m = consumeRateLimit(`metrics:ip1m:${clientIp}`, 10, 60_000)
    const rateIp15m = consumeRateLimit(`metrics:ip15m:${clientIp}`, 40, 15 * 60_000)
    const rateSid = consumeRateLimit(`metrics:sid:${sid}`, 15, 15 * 60_000)
    if (!rateIp1m.allowed || !rateIp15m.allowed || !rateSid.allowed) {
      const retryAfter = Math.max(
        rateIp1m.retryAfterSeconds,
        rateIp15m.retryAfterSeconds,
        rateSid.retryAfterSeconds,
      )
      return NextResponse.json(
        { ok: false, error: 'Too many requests' },
        {
          status: 429,
          headers: { 'Retry-After': String(retryAfter) },
        },
      )
    }

    const rawBody = await request.text()
    if (!rawBody || Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return NextResponse.json({ ok: false }, { status: 413 })
    }

    const parsed = JSON.parse(rawBody) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    for (const key of Object.keys(parsed)) {
      if (!ALLOWED_BODY_KEYS.has(key)) {
        return NextResponse.json({ ok: false }, { status: 400 })
      }
    }

    const body = parsed as {
      token?: unknown
      eventType?: unknown
      itemId?: unknown
      path?: unknown
      referrer?: unknown
      clientTs?: unknown
    }

    if (typeof body.token !== 'string' || body.token.length < 20) {
      return NextResponse.json({ ok: false }, { status: 403 })
    }

    const tokenResult = await verifyMetricsToken(body.token, {
      sid,
      ip: clientIp,
      ua: userAgent,
    })
    if (!tokenResult.valid) {
      return NextResponse.json({ ok: false }, { status: 403 })
    }

    if (
      typeof body.clientTs !== 'number' ||
      !Number.isFinite(body.clientTs) ||
      Math.abs(Date.now() - body.clientTs) > MAX_CLIENT_TS_SKEW_MS
    ) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    if (
      typeof body.eventType !== 'string' ||
      !VALID_EVENTS.has(body.eventType)
    ) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    if (
      typeof body.path !== 'string' ||
      !VALID_PATH_RE.test(body.path) ||
      /^\/(admin|api)(\/|$)/.test(body.path)
    ) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    let cleanItemId: string | null = null
    if (body.itemId !== undefined && body.itemId !== null) {
      if (typeof body.itemId !== 'string' || !VALID_SLUG_RE.test(body.itemId)) {
        return NextResponse.json({ ok: false }, { status: 400 })
      }
      cleanItemId = body.itemId
    }

    if (body.eventType !== 'page_view' && cleanItemId) {
      const exists = await withRlsContext({ role: 'anon' }, async (tx) => {
        const [item] = await tx
          .select({ slug: labItems.slug })
          .from(labItems)
          .where(and(eq(labItems.slug, cleanItemId!), eq(labItems.published, true)))
          .limit(1)
        return Boolean(item)
      })
      if (!exists) {
        return NextResponse.json({ ok: false }, { status: 400 })
      }
    }

    const cleanEventType = body.eventType as
      | 'page_view'
      | 'item_view'
      | 'cta_click'
      | 'download'
    const cleanPath = body.path

    const cleanReferrer = sanitizeReferrer(body.referrer)
    const dayKey = new Date().toISOString().slice(0, 10)
    const salt = process.env.AUTH_SECRET ?? 'vydo-metrics-salt'

    const visitorHash = createHash('sha256')
      .update(`${clientIp}|${userAgent}|${dayKey}|${salt}`)
      .digest('hex')
      .slice(0, 24)

    const bucket30m = Math.floor(Date.now() / DEDUP_WINDOW_MS)
    const dedupKey = createHash('sha256')
      .update(
        `${visitorHash}|${cleanEventType}|${cleanItemId ?? cleanPath}|${bucket30m}`,
      )
      .digest('hex')
      .slice(0, 32)

    const deviceType = detectDeviceType(userAgent)
    const sourceLabel = detectSourceLabel(userAgent, cleanReferrer)
    const anonIp = anonymizeIp(clientIp)
    const userAgentSummary = userAgent.slice(0, 160)
    const originHost = (
      request.headers.get('x-forwarded-host') ??
      request.headers.get('host') ??
      ''
    )
      .split(',')[0]
      .trim()
      .slice(0, 80)

    try {
      await withRlsContext({ role: 'anon' }, async (tx) =>
        tx.insert(metricsEvents).values({
          eventType: cleanEventType,
          itemId: cleanItemId,
          path: cleanPath,
          referrer: cleanReferrer,
          visitorHash,
          dedupKey,
          deviceType,
          sourceLabel,
          anonIp,
          userAgentSummary,
          originHost,
          createdAt: new Date(),
        }),
      )
    } catch (insertErr) {
      const pgCode =
        (insertErr as { code?: string; cause?: { code?: string } })?.code ??
        (insertErr as { cause?: { code?: string } })?.cause?.code
      if (pgCode === '23505') {
        return NextResponse.json({ ok: true, deduplicated: true })
      }
      throw insertErr
    }

    void pruneOldMetricsIfNeeded().catch(() => {})

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
}
