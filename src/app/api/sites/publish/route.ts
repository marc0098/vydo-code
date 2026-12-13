import { NextRequest, NextResponse } from 'next/server'
import { publishSiteToCloudflare } from '@/lib/cloudflare-sites'

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,46}[a-z0-9])?$/
const RATE_WINDOW_MS = 10 * 60 * 1000
const RATE_MAX = 6
const ipHits = new Map<string, number[]>()

function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS)
  if (recent.length >= RATE_MAX) {
    ipHits.set(ip, recent)
    return false
  }
  recent.push(now)
  ipHits.set(ip, recent)
  return true
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get('cf-connecting-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Muitas tentativas em pouco tempo. Aguarde alguns minutos.' },
      { status: 429 },
    )
  }

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Dados inválidos.' }, { status: 400 })
  }

  const slug = String(body.slug || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)

  if (!SLUG_RE.test(slug)) {
    return NextResponse.json(
      { error: 'Escolha um endereço válido com letras e números (ex.: barbearia-joao).' },
      { status: 400 },
    )
  }

  const html = typeof body.html === 'string' ? body.html.trim() : ''
  if (!html || html.length < 100 || !/^<!doctype html|^<html/i.test(html)) {
    return NextResponse.json({ error: 'Conteúdo HTML do site inválido.' }, { status: 400 })
  }

  if (html.length > 4_000_000) {
    return NextResponse.json(
      { error: 'O site excedeu o limite de 4MB. Use imagens menores ou links de imagem.' },
      { status: 413 },
    )
  }

  try {
    const site = await publishSiteToCloudflare({
      slug,
      html,
      title: String(body.title || slug).slice(0, 120),
      ownerName: String(body.ownerName || '').slice(0, 120),
      whatsapp: String(body.whatsapp || '').slice(0, 30),
      template: String(body.template || 'loja').slice(0, 40),
      status: 'pending',
    })

    return NextResponse.json({ ok: true, site })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao publicar site na nuvem.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
