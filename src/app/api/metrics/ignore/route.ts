import { NextResponse } from 'next/server'
import {
  getOwnerDeviceCookieName,
  signOwnerDeviceToken,
  verifyOwnerLinkToken,
} from '@/lib/metrics-owner'

export const dynamic = 'force-dynamic'

function htmlResponse(title: string, body: string, status = 200) {
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${title}</title>
  <style>
    body {
      margin: 0;
      min-height: 100svh;
      display: grid;
      place-items: center;
      padding: 20px;
      background: #0d0f17;
      color: #f3f5ff;
      font-family: system-ui, -apple-system, sans-serif;
    }
    main {
      width: min(100%, 440px);
      background: #161926;
      border: 1px solid #2a3047;
      border-radius: 20px;
      padding: 24px;
      box-shadow: 0 18px 50px rgba(0, 0, 0, .4);
    }
    h1 { margin: 0 0 10px; font-size: 22px; line-height: 1.25; }
    p { margin: 0 0 16px; color: #b7c0d8; line-height: 1.5; font-size: 15px; }
    a {
      display: inline-block;
      background: #d4fc45;
      color: #131521;
      text-decoration: none;
      font-weight: 700;
      padding: 12px 18px;
      border-radius: 12px;
    }
  </style>
</head>
<body>
  <main>${body}</main>
</body>
</html>`

  return new NextResponse(html, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const token = url.searchParams.get('t')?.trim() ?? ''

  if (!token || !(await verifyOwnerLinkToken(token))) {
    return htmlResponse(
      'Link expirado | Vydo Code',
      `<h1>Link inválido ou expirado</h1>
       <p>Gere um novo link no painel Admin em <strong>Métricas</strong> para marcar este aparelho.</p>
       <a href="/admin">Ir para o Admin</a>`,
      403,
    )
  }

  const deviceToken = await signOwnerDeviceToken()
  const response = htmlResponse(
    'Dispositivo do Proprietário | Vydo Code',
    `<h1>Aparelho marcado como seu</h1>
     <p>Os acessos feitos por este navegador não serão mais contabilizados nas métricas do Vydo Code Lab pelos próximos <strong>365 dias</strong> (inclusive no 4G/5G).</p>
     <p>Se abriu pelo navegador do celular e também costuma testar pelo app do Instagram, abra este mesmo link dentro do Instagram uma vez.</p>
     <a href="/">Abrir o site normalmente</a>`,
    200,
  )

  response.cookies.set(getOwnerDeviceCookieName(), deviceToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure:
      process.env.NODE_ENV === 'production' &&
      process.env.COOKIE_SECURE !== 'false',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })

  return response
}
