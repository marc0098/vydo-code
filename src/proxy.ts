import { type NextRequest, NextResponse } from 'next/server'

function isLocalOrPrivateHost(host: string): boolean {
  const hostname = host.split(':')[0]?.toLowerCase() ?? ''
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname === '::1' ||
    hostname === '[::1]' ||
    hostname === 'vydo-code'
  ) {
    return true
  }

  return (
    hostname.startsWith('10.') ||
    hostname.startsWith('127.') ||
    hostname.startsWith('192.168.') ||
    hostname.startsWith('100.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(hostname)
  )
}

function isPlainHttpRequest(request: NextRequest): boolean {
  const forwardedProto = request.headers
    .get('x-forwarded-proto')
    ?.split(',')[0]
    ?.trim()
    .toLowerCase()
  if (forwardedProto === 'http') {
    return true
  }

  const cfVisitor = request.headers.get('cf-visitor') ?? ''
  return cfVisitor.includes('"scheme":"http"')
}

export function proxy(request: NextRequest) {
  const host = (
    request.headers.get('x-forwarded-host') ??
    request.headers.get('host') ??
    ''
  )
    .split(',')[0]
    .trim()

  if (host && !isLocalOrPrivateHost(host) && isPlainHttpRequest(request)) {
    const targetUrl = `https://${host}${request.nextUrl.pathname}${request.nextUrl.search}`
    return NextResponse.redirect(targetUrl, 301)
  }

  const response = NextResponse.next()

  if (request.nextUrl.pathname.startsWith('/admin')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
