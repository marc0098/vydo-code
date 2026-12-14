// Run against a production build or the deployed site with Node 22.
import assert from 'node:assert/strict'

const base = new URL(process.argv[2] || 'http://127.0.0.1:3000/')
const get = url => fetch(url, { signal: AbortSignal.timeout(30000) })
const home = await get(base)
assert.equal(home.status, 200)
const html = await home.text()
const sources = new Set(Array.from(html.matchAll(/<img\b[^>]*?\ssrc="([^"]+)"/gi), m => m[1]))
assert(sources.size, 'Home sem imagens')
for (const src of sources) {
  // Never trigger the incompatible native optimizer on the production host.
  assert.notEqual(new URL(src, base).pathname, '/_next/image', 'Home ainda usa o otimizador nativo')
}
assert(sources.has('/hero-bg.jpg'), 'Foto de fundo ausente')
assert([...sources].some(src => src.startsWith('/cards/')), 'Capas ausentes')
for (const src of sources) {
  const url = new URL(src, base)
  if (url.origin !== base.origin) continue
  const res = await get(url)
  assert.equal(res.status, 200, src)
  assert.match(res.headers.get('content-type') || '', /^image\//, src)
  const bytes = (await res.arrayBuffer()).byteLength
  assert(bytes > 0, src)
  console.log(res.status, bytes, src)
}
