import { mobileControls } from './mobile-controls'

// Runs before hydration. Only the tool whose React controls are not ready
// uses the browser module. Never send form contents over the network.
export const startup = String.raw`
(() => {
  const root = document.documentElement
  ${mobileControls}
  if (/Instagram/i.test(navigator.userAgent) && /Android/i.test(navigator.userAgent)) {
    root.dataset.instagram = 'true'
    document.addEventListener('DOMContentLoaded', () => {
      const address = document.querySelector('[data-browser-address]')
      if (address) {
        address.value = location.origin + location.pathname + location.hash
        address.addEventListener('click', () => address.select())
      }
    })
  }
  try {
    if (localStorage.getItem('vydo-theme') === 'dark') root.dataset.theme = 'dark'
  } catch {}
  document.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (!button) return
    const mode = button.dataset.mode
    if (mode && button.matches('.vydo-theme-btn')) {
      root.dataset.theme = mode
      try { localStorage.setItem('vydo-theme', mode) } catch {}
      button.parentElement.querySelectorAll('[data-mode]').forEach(b => {
        b.classList.toggle('is-active', b.dataset.mode === mode)
        b.setAttribute('aria-pressed', String(b.dataset.mode === mode))
      })
    }
    const form = button.form
    if (!form || !form.dataset.tool || form.dataset.ready) return
    if (!button.matches('[data-example],[data-clear]')) return
    edited = true
    const values = button.hasAttribute('data-example') ? JSON.parse(form.dataset.examples) : []
    form.querySelectorAll('input,textarea').forEach((field,i) => { field.value = values[i] || '' })
    form.dispatchEvent(new Event('input', { bubbles: true }))
  })
  document.addEventListener('input', event => {
    const form = event.target.closest('form[data-tool]:not([data-ready])')
    if (!form) return
    const out = form.querySelector('output')
    out.textContent = ''
    delete out.dataset.pending
    delete out.dataset.generated
    form.querySelector('[data-lite-actions]')?.remove()
  })
  document.addEventListener('submit', async event => {
    const form = event.target
    if (!form.matches('form[data-tool]:not([data-ready])')) return
    event.preventDefault()
    const out = form.querySelector('output')
    out.dataset.pending = 'true'
    out.textContent = 'Gerando…'
    try {
      const {generate, drawPoster} = window.vydoTools || await import('/lab-generate.js?v=2')
      if (form.dataset.ready || !out.textContent) return
      delete out.dataset.pending
      const values = Array.from(form.querySelectorAll('input,textarea'), x => x.value.trim())
      if (!values.every(Boolean)) { out.textContent = 'Preencha os três campos.'; return }
      const kind = form.dataset.tool
      const result = generate(kind,values)
      if (kind === 'bio-para-instagram' && result.some(x => [...x].length > 150)) {
        out.textContent = 'Encurte os campos para a bio ficar em até 150 caracteres.'
        return
      }
      if (kind === 'criador-de-carrosseis' && (result.length > 10 || result.some(x => x.length > 180))) {
        out.textContent = 'Use até 8 ideias de no máximo 180 caracteres cada.'
        return
      }
      out.dataset.generated = 'true'
      out.textContent = result.join('\n\n')
      form.querySelector('[data-lite-actions]')?.remove()
      addActions(form, result, drawPoster)
    } catch {
      delete out.dataset.pending
      if (!form.dataset.ready) out.textContent = 'Sem conexão com a ferramenta. Verifique a rede e tente de novo.'
    }
  })
  // Give an interrupted deployment one fresh request, never a reload loop.
  let edited = false
  document.addEventListener('input', () => { edited = true }, {once:true})
  window.addEventListener('error', event => {
    const script = event.target
    if (!script || script.tagName !== 'SCRIPT' || !script.src.startsWith(location.origin+'/_next/static/')) return
    const url = new URL(location.href)
    if (edited || url.searchParams.has('lab_retry') || !navigator.onLine || !document.querySelector('.lab,.product-page')) return
    url.searchParams.set('lab_retry','1')
    location.replace(url.href)
  }, true)
})()
`
