'use client'

import { useState } from 'react'
import { brand } from '@/data/catalog'
import { CheckCircleIcon, ExternalLinkIcon, PixBoltIcon } from '@/components/icons/src'
import { sendMetricEvent } from './MetricsTracker'

export function CoffeeSupportSection() {
  const [copied, setCopied] = useState(false)

  async function handleCopyPix() {
    void sendMetricEvent({
      eventType: 'cta_click',
      path: '/eventos/cafezinho-pix',
    })
    try {
      await navigator.clipboard.writeText(brand.pixKey)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      window.prompt('Copie a chave Pix (CNPJ):', brand.pixKey)
    }
  }

  return (
    <section
      id={brand.anchors.support}
      className="catalog-section vydo-coffee-section"
      aria-labelledby="lab-community"
    >
      <div className="vydo-coffee-panel">
        <div className="vydo-coffee-copy">
          <h2 id="lab-community" className="vydo-coffee-title">
            Vamos construir juntos?
          </h2>
          <p className="vydo-coffee-desc">
            Entre na comunidade para trocar ideias com quem também cria ferramentas e acompanhar os
            próximos projetos.
          </p>

          <div className="vydo-coffee-actions">
            <a
              href={brand.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="vydo-p-get"
            >
              <span>Seguir @marcelo.vydo</span>
              <ExternalLinkIcon size={15} />
            </a>
            <a
              href={brand.community}
              target="_blank"
              rel="noopener noreferrer"
              className="vydo-pro-wa"
            >
              Comunidade WhatsApp
            </a>
          </div>
        </div>

        <div className="lab-support">
          <svg
            width="48"
            height="48"
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7 19h27v6a13.5 13.5 0 0 1-27 0zM34 20h3a6 6 0 0 1 0 12h-5M5 42h34M16 13c4-4-4-5 0-10M25 13c4-4-4-5 0-10" />
          </svg>
          <div className="lab-support-body">
            <strong>
              Te ajudou? <br />
              pague um cafezinho!!
            </strong>
            <div className="lab-support-pix">
              <span>Chave Pix (CNPJ):</span>{' '}
              <code>{brand.cnpj}</code>
            </div>
            <div className="lab-support-actions">
              <button
                type="button"
                onClick={handleCopyPix}
                className="lab-support-copy"
              >
                {copied ? <CheckCircleIcon size={15} /> : <PixBoltIcon size={15} />}
                <span>{copied ? 'Chave Pix copiada!' : 'Copiar chave Pix'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
