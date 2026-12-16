import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

// Keep the editor independent of React hydration and of the embedding script.
export async function SiteBuilderEmbed() {
  const editor = await readFile(join(process.cwd(), 'public/criador-de-sites/gerador/editor.html'), 'utf8')
  const html = `<!doctype html>
<html lang="pt-BR"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/criador-de-sites/gerador/gerador.css?v=lab4">
</head><body class="gerador-incorporado">
<script>
const root = parent.document.documentElement
function syncTheme() { document.documentElement.dataset.theme = root.dataset.theme || 'light' }
syncTheme()
const observer = new MutationObserver(syncTheme)
observer.observe(root, {attributes:true,attributeFilter:['data-theme']})
addEventListener('pagehide', () => observer.disconnect(), {once:true})
</script>
${editor}
<script src="/criador-de-sites/config.js"></script>
<script src="/criador-de-sites/gerador/gerador.js?v=lab4" onerror="document.getElementById('estado').textContent='Falha ao carregar o editor. Reabra a página no navegador.'"></script>
</body></html>`
  return (
    <div className="vydo-builder-wrap">
      <div className="vydo-builder-host">
        <iframe title="Criador de Sites e Landing Pages — Vydo Code" srcDoc={html} suppressHydrationWarning
          style={{ width: '100%', height: 720, border: 0 }} />
      </div>
    </div>
  )
}
