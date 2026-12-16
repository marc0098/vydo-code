import fs from 'node:fs/promises'
import path from 'node:path'
import { transform } from 'esbuild'

const root = process.cwd()
const srcPath = path.join(root, 'src', 'lib', 'criador-gerador.src.js')
const outPath = path.join(root, 'public', 'criador-de-sites', 'gerador', 'gerador.js')

const DOMAIN_LOCK_GUARD = `
const __vydoHost = (() => {
  try {
    return (window.parent !== window ? window.parent.location.hostname : window.location.hostname).toLowerCase();
  } catch {
    return '';
  }
})();
if (__vydoHost && __vydoHost !== 'vydocode.com.br' && __vydoHost !== 'www.vydocode.com.br' && __vydoHost !== 'localhost' && __vydoHost !== '127.0.0.1') {
  const estadoEl = document.getElementById('estado');
  if (estadoEl) estadoEl.textContent = 'Disponível apenas em vydocode.com.br';
  return;
}
`

const raw = await fs.readFile(srcPath, 'utf8')
const withLock = raw.replace('(() => {', `(() => {\n${DOMAIN_LOCK_GUARD}`)

const result = await transform(withLock, {
  loader: 'js',
  minify: true,
  legalComments: 'none',
  drop: ['debugger'],
  target: 'es2020',
  charset: 'utf8',
})

await fs.writeFile(outPath, result.code, 'utf8')
console.log(
  `Obfuscated gerador.js: ${raw.length} bytes -> ${result.code.length} bytes`,
)
