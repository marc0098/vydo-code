import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth'
import {
  isLikelyBotOrNonBrowser,
  isSameOriginRequest,
  METRICS_SESSION_COOKIE,
  signMetricsToken,
} from '@/lib/metrics-auth'
import {
  hasValidOwnerDeviceCookie,
  isAllowedMetricsHost,
  isOwnerIpIgnored,
} from '@/lib/metrics-owner'
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (!isAllowedMetricsHost(request)) {
    return NextResponse.json(
      { token: null, ignored: 'host' },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const adminSession = await getAdminSession()
  if (adminSession) {
    return NextResponse.json(
      { token: null, ignored: 'admin' },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  if (await hasValidOwnerDeviceCookie()) {
    return NextResponse.json(
      { token: null, ignored: 'owner_device' },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const clientIp = getClientIp(request.headers)
  if (await isOwnerIpIgnored(clientIp)) {
    return NextResponse.json(
      { token: null, ignored: 'owner_ip' },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const userAgent = request.headers.get('user-agent')?.trim() ?? ''
  if (!isSameOriginRequest(request) || isLikelyBotOrNonBrowser(userAgent)) {
    return NextResponse.json({ token: null }, { status: 403 })
  }

  const rate = consumeRateLimit(`mtok:${clientIp}`, 15, 5 * 60_000)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds) },
      },
    )
  }

  const cookieStore = await cookies()
  const existingSid = cookieStore.get(METRICS_SESSION_COOKIE)?.value
  const sid =
    existingSid && /^[a-f0-9-]{36}$/i.test(existingSid)
      ? existingSid
      : randomUUID()

  const token = await signMetricsToken({
    sid,
    ip: clientIp,
    ua: userAgent,
  })

  const response = NextResponse.json(
    { token },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  )

  response.cookies.set(METRICS_SESSION_COOKIE, sid, {
    httpOnly: true,
    sameSite: 'strict',
    secure:
      process.env.NODE_ENV === 'production' &&
      process.env.COOKIE_SECURE !== 'false',
    path: '/',
    maxAge: 60 * 60 * 24,
  })

  return response
}
