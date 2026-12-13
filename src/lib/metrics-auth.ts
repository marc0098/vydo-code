import { createHash } from 'node:crypto'
import { jwtVerify, SignJWT } from 'jose'

export const METRICS_SESSION_COOKIE = 'vydo_msid'

const BOT_UA_PATTERN =
  /bot|crawl|spider|slurp|headless|phantomjs|playwright|puppeteer|selenium|lighthouse|pagespeed|ptst|curl|wget|python|aiohttp|httpx|go-http-client|java\/|libwww|censys|shodan|urlscan|virustotal|uptimerobot|pingdom|statuscake|datadog|facebookexternalhit|facebot|twitterbot|linkedinbot|slackbot|discordbot|telegrambot|whatsapp\/|applebot|bingpreview/i

function getMetricsSecretKey(): Uint8Array {
  const envSecret = process.env.AUTH_SECRET?.trim()
  if (process.env.NODE_ENV === 'production') {
    if (!envSecret || envSecret.length < 32) {
      throw new Error(
        'AUTH_SECRET must be set with at least 32 characters in production.',
      )
    }
    return new TextEncoder().encode(`metrics:${envSecret}`)
  }

  if (!envSecret) throw new Error('Set AUTH_SECRET in .env')
  const secret = envSecret
  return new TextEncoder().encode(`metrics:${secret}`)
}

export function isLikelyBotOrNonBrowser(userAgent: string): boolean {
  if (!userAgent || userAgent.length < 25 || !userAgent.startsWith('Mozilla/5.0')) {
    return true
  }
  return BOT_UA_PATTERN.test(userAgent)
}

export function anonymizeIp(ip: string): string {
  const trimmed = ip.trim()
  if (!trimmed || trimmed === 'local') return 'local'
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(trimmed)) {
    const parts = trimmed.split('.')
    return `${parts[0]}.${parts[1]}.${parts[2]}.0`
  }
  if (trimmed.includes(':')) {
    const hextets = trimmed.split(':').slice(0, 3).join(':')
    return `${hextets}::`
  }
  return 'local'
}

export function hashBinding(ip: string, ua: string): string {
  const secret = process.env.AUTH_SECRET ?? 'vydo-metrics-salt'
  return createHash('sha256')
    .update(`${ip}|${ua}|${secret}`)
    .digest('hex')
    .slice(0, 24)
}

export function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get('sec-fetch-site')?.toLowerCase()
  if (secFetchSite && secFetchSite !== 'same-origin') {
    return false
  }

  const requestHost = (
    request.headers.get('x-forwarded-host') ??
    request.headers.get('host') ??
    ''
  )
    .split(',')[0]
    .trim()
    .toLowerCase()

  const origin = request.headers.get('origin')
  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase()
      if (!requestHost || originHost !== requestHost) {
        return false
      }
      return true
    } catch {
      return false
    }
  }

  if (process.env.NODE_ENV === 'production') {
    if (secFetchSite === 'same-origin') return true
    const referer = request.headers.get('referer')
    if (referer) {
      try {
        return new URL(referer).host.toLowerCase() === requestHost
      } catch {
        return false
      }
    }
    return false
  }

  return true
}

export async function signMetricsToken(params: {
  sid: string
  ip: string
  ua: string
}): Promise<string> {
  return new SignJWT({
    typ: 'm_tok',
    sid: params.sid,
    bh: hashBinding(params.ip, params.ua),
    iatMs: Date.now(),
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(getMetricsSecretKey())
}

export async function verifyMetricsToken(
  token: string,
  params: { sid: string; ip: string; ua: string },
): Promise<{ valid: boolean }> {
  try {
    const { payload } = await jwtVerify(token, getMetricsSecretKey())
    if (
      payload.typ !== 'm_tok' ||
      typeof payload.sid !== 'string' ||
      typeof payload.bh !== 'string' ||
      typeof payload.iatMs !== 'number'
    ) {
      return { valid: false }
    }

    if (payload.sid !== params.sid) {
      return { valid: false }
    }

    if (payload.bh !== hashBinding(params.ip, params.ua)) {
      return { valid: false }
    }

    // Require >= 400ms dwell between token issuance and submission to stop instant automated bursts
    if (Date.now() - payload.iatMs < 400) {
      return { valid: false }
    }

    return { valid: true }
  } catch {
    return { valid: false }
  }
}
