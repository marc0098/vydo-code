import { mobileControls } from './mobile-controls'

// Runs before hydration. Only the tool whose React controls are not ready
// uses the browser module. Never send form contents over the network.
export const startup = String.raw`
(() => {
  const root = document.documentElement
  ${mobileControls}
  if (/Instagram/i.test(navigator.userAgent) && /Android/i.test(navigator.userAgent)) {
    root.dataset.instagram = 'true'
  }
  try {
    if (localStorage.getItem('vydo-theme') === 'dark') root.dataset.theme = 'dark'
  } catch {}
  if (!root.dataset.theme) root.dataset.theme = 'light'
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
  // Give an interrupted deployment one fresh request, never a reload loop.
  let edited = false
  const keepPage = () => { edited = true }
  document.addEventListener('input', keepPage, {once:true})
  document.addEventListener('pointerdown', keepPage, {once:true,capture:true})
  document.addEventListener('keydown', keepPage, {once:true,capture:true})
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
