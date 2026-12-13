import { NextResponse } from 'next/server'
import {
  getCrmClientByLicenseHash,
  hashLicenseKey,
  touchCrmClientLastSeen,
} from '@/lib/crm'
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const DAY_MS = 24 * 60 * 60 * 1000
const LICENSE_KEY_RE = /^vf_live_[a-f0-9]{48}$/i

function noStore(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  })
}

function readBearer(request: Request): string {
  const header = request.headers.get('authorization') ?? ''
  const match = /^Bearer\s+(.+)$/i.exec(header.trim())
  return match?.[1]?.trim() ?? ''
}

export async function GET(request: Request) {
  try {
    const clientIp = getClientIp(request.headers)
    const rate = consumeRateLimit(`vydoflow-license:ip:${clientIp}`, 600, 60_000)
    if (!rate.allowed) {
      return noStore({ error: 'Muitas verificações de licença.' }, 429)
    }

    const licenseKey = readBearer(request)
    if (!licenseKey || !LICENSE_KEY_RE.test(licenseKey)) {
      return noStore({ error: 'Licença inválida.' }, 401)
    }

    const licenseHash = hashLicenseKey(licenseKey)
    const client = await getCrmClientByLicenseHash(licenseHash)
    if (!client) {
      return noStore({ error: 'Licença inválida.' }, 401)
    }

    const now = new Date()
    // Heartbeat: o painel mostra "Online" quando o último contato foi há menos de 10 min.
    void touchCrmClientLastSeen(client.id, now).catch(() => {})

    const base = {
      slug: client.slug,
      companyName: client.companyName,
    }

    if (client.status === 'suspended' || client.status === 'canceled') {
      return noStore({
        allowed: false,
        status: client.status,
        ...base,
        paidUntil: client.paidUntil?.toISOString() ?? null,
        graceUntil: null,
        inGrace: false,
        reason: client.status,
      })
    }

    if (client.status === 'pending') {
      return noStore({
        allowed: false,
        status: 'pending',
        ...base,
        paidUntil: null,
        graceUntil: null,
        inGrace: false,
        reason: 'pending',
      })
    }

    // Ativo sem data de vencimento = licença sem expiração (ex.: implantação dedicada).
    if (!client.paidUntil) {
      return noStore({
        allowed: true,
        status: client.status,
        ...base,
        paidUntil: null,
        graceUntil: null,
        inGrace: false,
        reason: null,
      })
    }

    const paidUntil = client.paidUntil
    const graceUntil = new Date(
      paidUntil.getTime() + Math.max(0, client.graceDays) * DAY_MS,
    )

    if (now.getTime() <= graceUntil.getTime()) {
      return noStore({
        allowed: true,
        status: client.status,
        ...base,
        paidUntil: paidUntil.toISOString(),
        graceUntil: graceUntil.toISOString(),
        inGrace: now.getTime() > paidUntil.getTime(),
        reason: null,
      })
    }

    return noStore({
      allowed: false,
      status: client.status,
      ...base,
      paidUntil: paidUntil.toISOString(),
      graceUntil: graceUntil.toISOString(),
      inGrace: false,
      reason: 'expired',
    })
  } catch (error) {
    console.error('[vydoflow/license] falha ao validar licença', error)
    return noStore({ error: 'Não foi possível validar a licença agora.' }, 503)
  }
}
