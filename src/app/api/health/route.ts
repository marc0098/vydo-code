import { NextResponse } from 'next/server'
import { checkDbHealth } from '@/db'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const isExternalCloudflare =
    request.headers.has('cf-ray') || request.headers.has('cf-connecting-ip')
  const healthToken = process.env.HEALTH_TOKEN?.trim()

  if (
    isExternalCloudflare &&
    (!healthToken || request.headers.get('x-health-token') !== healthToken)
  ) {
    return new NextResponse(null, { status: 404 })
  }

  try {
    await checkDbHealth()
    return NextResponse.json({ status: 'ok' })
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 503 })
  }
}
