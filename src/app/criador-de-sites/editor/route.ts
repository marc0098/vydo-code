import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (await isMaintenanceModeEnabled()) {
    return new Response(null, { status: 307, headers: { Location: '/manutencao', 'Cache-Control': 'no-store' } })
  }
  const editor = await readFile(join(process.cwd(), 'public/criador-de-sites/gerador/editor.html'), 'utf8')
  const html = `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Editor de sites | Vydo Code Lab</title>
<link rel="stylesheet" href="/criador-de-sites/gerador/gerador.css?v=lab4">
</head><body>
<script>try { if (localStorage.getItem('vydo-theme') === 'dark') document.documentElement.dataset.theme='dark' } catch {}</script>
<a style="display:inline-block;padding:14px;color:inherit" href="/#gratuitos">← Voltar ao catálogo</a>
${editor}
<script src="/criador-de-sites/config.js"></script>
<script src="/criador-de-sites/gerador/gerador.js?v=lab4"></script>
</body></html>`
  return new Response(html, { headers: {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex',
  } })
}
