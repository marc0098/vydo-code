'use client'

import { useEffect, useRef } from 'react'

export function SiteBuilderEmbed() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    host.innerHTML = ''
    host.setAttribute('data-rito-gerador', '')
    host.setAttribute(
      'data-rito-gerador-titulo',
      'Criador de Sites e Landing Pages — Vydo Code',
    )

    const script = document.createElement('script')
    script.src = '/criador-de-sites/gerador/embutir.js'
    script.dataset.base = '/criador-de-sites/'
    script.async = false
    host.parentElement?.appendChild(script)

    const syncTheme = () => {
      const tema =
        document.documentElement.getAttribute('data-theme') === 'dark'
          ? 'dark'
          : 'light'
      const iframe = host.querySelector('iframe')
      iframe?.contentWindow?.postMessage({ tipo: 'vydo-tema', tema }, '*')
    }

    const observer = new MutationObserver(syncTheme)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    return () => {
      observer.disconnect()
      script.remove()
      host.innerHTML = ''
    }
  }, [])

  return (
    <div className="vydo-builder-wrap">
      <div ref={hostRef} className="vydo-builder-host" />
    </div>
  )
}
