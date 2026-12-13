import { NextResponse } from 'next/server'
import {
  createCrmLead,
  isValidEmail,
  isValidSlug,
  isSlugAvailable,
  normalizeSlug,
  normalizeWhatsapp,
  CRM_PLANS,
  type CrmPlan,
} from '@/lib/crm'
import { isSameOriginRequest } from '@/lib/metrics-auth'
import { consumeRateLimit, getClientIp } from '@/lib/rate-limit'

export const dynamic = 'force-dynamic'

const RATE_LIMIT_MAX = 5
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000
const MAX_BODY_BYTES = 8 * 1024

function clean(value: unknown, max: number): string {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function protocolFor(id: string): string {
  return `VF-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`
}

function jsonError(message: string, status = 400) {
  return NextResponse.json(
    { ok: false, error: message },
    { status, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: Request) {
  try {
    if (!isSameOriginRequest(request)) {
      return jsonError('Origem da solicitação não permitida.', 403)
    }

    const contentType = request.headers.get('content-type')?.toLowerCase() ?? ''
    if (!contentType.startsWith('application/json')) {
      return jsonError('Formato de envio inválido.', 415)
    }

    const clientIp = getClientIp(request.headers)
    const rate = consumeRateLimit(
      `vydoflow-leads:ip:${clientIp}`,
      RATE_LIMIT_MAX,
      RATE_LIMIT_WINDOW_MS,
    )
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Muitas solicitações em pouco tempo. Aguarde alguns minutos e tente novamente.',
        },
        {
          status: 429,
          headers: {
            'Cache-Control': 'no-store',
            'Retry-After': String(rate.retryAfterSeconds),
          },
        },
      )
    }

    const rawBody = await request.text()
    if (!rawBody || Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
      return jsonError('Solicitação muito grande.', 413)
    }

    let parsed: unknown
    try {
      parsed = JSON.parse(rawBody)
    } catch {
      return jsonError('Dados inválidos na solicitação.')
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return jsonError('Dados inválidos na solicitação.')
    }

    const body = parsed as Record<string, unknown>

    // Honeypot: humano não preenche. A resposta é propositalmente "normal".
    if (clean(body.website, 120)) {
      return NextResponse.json(
        { ok: true, protocol: protocolFor(crypto.randomUUID()), slug: '' },
        { headers: { 'Cache-Control': 'no-store' } },
      )
    }

    const contactName = clean(body.contactName, 120)
    const companyName = clean(body.companyName, 120)
    const email = clean(body.email, 160).toLowerCase()
    const whatsappRaw = clean(body.whatsapp, 32)
    const slug = normalizeSlug(clean(body.slug, 48))
    const planRaw = clean(body.plan, 20) as CrmPlan
    const notes = clean(body.notes, 1200)

    if (contactName.length < 2) {
      return jsonError('Informe seu nome completo.')
    }
    if (companyName.length < 2) {
      return jsonError('Informe o nome da empresa.')
    }
    if (!isValidEmail(email)) {
      return jsonError('Informe um e-mail válido.')
    }
    const whatsapp = normalizeWhatsapp(whatsappRaw)
    if (!whatsapp) {
      return jsonError('Informe um WhatsApp válido com DDD.')
    }
    if (!isValidSlug(slug)) {
      return jsonError(
        'Subdomínio inválido. Use de 3 a 32 caracteres: letras minúsculas, números e hífen (sem começar/terminar com hífen).',
      )
    }
    if (!CRM_PLANS.includes(planRaw)) {
      return jsonError('Escolha um plano válido.')
    }

    if (!(await isSlugAvailable(slug))) {
      return jsonError(
        'Este subdomínio já está em uso. Escolha outro ou fale com a gente no WhatsApp.',
        409,
      )
    }

    const created = await createCrmLead({
      companyName,
      contactName,
      email,
      whatsapp,
      slug,
      plan: planRaw,
      notes,
    })

    return NextResponse.json(
      {
        ok: true,
        protocol: protocolFor(created.id),
        slug,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch (error) {
    const pgCode =
      (error as { code?: string; cause?: { code?: string } })?.code ??
      (error as { cause?: { code?: string } })?.cause?.code
    if (pgCode === '23505') {
      return jsonError(
        'Este subdomínio já está em uso. Escolha outro ou fale com a gente no WhatsApp.',
        409,
      )
    }
    console.error('[vydoflow/leads] falha ao registrar solicitação', error)
    return jsonError(
      'Não foi possível registrar agora. Tente novamente ou fale com a gente no WhatsApp.',
      500,
    )
  }
}
