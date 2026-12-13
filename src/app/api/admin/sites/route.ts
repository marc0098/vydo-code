import { NextRequest, NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth'
import {
  deleteCloudflareSite,
  listCloudflareSites,
  setCloudflareSiteStatus,
  type HostedSiteStatus,
} from '@/lib/cloudflare-sites'

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  try {
    const items = await listCloudflareSites()
    return NextResponse.json({ items })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao listar sites.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const slug = String(body?.slug || '').toLowerCase().trim()
  const status = body?.status as HostedSiteStatus

  if (!slug || !['pending', 'active', 'suspended'].includes(status)) {
    return NextResponse.json({ error: 'Parâmetros inválidos.' }, { status: 400 })
  }

  try {
    const site = await setCloudflareSiteStatus(slug, status)
    return NextResponse.json({ ok: true, site })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao atualizar status.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const slug = (req.nextUrl.searchParams.get('slug') || '').toLowerCase().trim()
  if (!slug) {
    return NextResponse.json({ error: 'Slug obrigatório.' }, { status: 400 })
  }

  try {
    await deleteCloudflareSite(slug)
    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erro ao remover site.'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
