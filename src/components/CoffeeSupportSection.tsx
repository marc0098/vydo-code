'use client'

import { brand } from '@/data/catalog'
import { useId, useState } from 'react'
import { CheckCircleIcon, ExternalLinkIcon, PixBoltIcon } from '@/components/icons/src'

const TEST_PIX_KEY = 'pix-teste@vydocode.com.br'
const INSTAGRAM_URL = brand.instagram

export function CoffeeSupportSection() {
  const heading = useId()
  const [copied, setCopied] = useState(false)

  const copyPix = () => {
    if (globalThis.navigator?.clipboard) {
      void navigator.clipboard.writeText(TEST_PIX_KEY).then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
    }
  }

  return (
    <section
      id={brand.anchors.support}
      className="catalog-section vydo-coffee-section"
      aria-labelledby={heading}
    >
      <div className="vydo-coffee-panel">
        <div className="vydo-coffee-copy">
          <h2 id={heading} className="vydo-coffee-title">
            Vamos construir juntos?
          </h2>
          <p className="vydo-coffee-desc">
            Entre na comunidade para trocar ideias com quem também cria ferramentas e acompanhar os
            próximos projetos.
          </p>

          <div className="vydo-coffee-actions">
            <a
              href={INSTAGRAM_URL}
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

        <details className="lab-support">
          <summary>
            Um café para o Lab <small>Pix em teste</small>
          </summary>
          <div className="vydo-pix-card">
            <div className="vydo-pix-qr">
              <svg
                viewBox="0 0 120 120"
                width="88"
                height="88"
                role="img"
                aria-label="QR Code Pix (chave de teste)"
              >
                <rect width="120" height="120" rx="10" fill="#ffffff" />
                <g fill="#111318">
                  <rect x="10" y="10" width="28" height="28" rx="4" />
                  <rect x="15" y="15" width="18" height="18" rx="2" fill="#ffffff" />
                  <rect x="19" y="19" width="10" height="10" rx="1" />

                  <rect x="82" y="10" width="28" height="28" rx="4" />
                  <rect x="87" y="15" width="18" height="18" rx="2" fill="#ffffff" />
                  <rect x="91" y="19" width="10" height="10" rx="1" />

                  <rect x="10" y="82" width="28" height="28" rx="4" />
                  <rect x="15" y="87" width="18" height="18" rx="2" fill="#ffffff" />
                  <rect x="19" y="91" width="10" height="10" rx="1" />

                  <rect x="46" y="12" width="6" height="6" />
                  <rect x="58" y="12" width="6" height="6" />
                  <rect x="70" y="12" width="6" height="6" />
                  <rect x="46" y="24" width="12" height="6" />
                  <rect x="64" y="24" width="6" height="12" />
                  <rect x="46" y="36" width="6" height="12" />
                  <rect x="58" y="42" width="12" height="6" />

                  <rect x="12" y="46" width="12" height="6" />
                  <rect x="30" y="46" width="6" height="12" />
                  <rect x="12" y="58" width="6" height="12" />
                  <rect x="24" y="64" width="12" height="6" />

                  <rect x="46" y="54" width="18" height="18" rx="4" fill="#4F6BFF" />
                  <rect x="51" y="59" width="8" height="8" rx="2" fill="#D8F852" />

                  <rect x="70" y="46" width="12" height="6" />
                  <rect x="88" y="46" width="20" height="6" />
                  <rect x="76" y="58" width="6" height="12" />
                  <rect x="88" y="58" width="12" height="6" />
                  <rect x="102" y="64" width="6" height="12" />

                  <rect x="46" y="78" width="6" height="12" />
                  <rect x="58" y="84" width="12" height="6" />
                  <rect x="76" y="78" width="12" height="6" />
                  <rect x="94" y="84" width="14" height="6" />
                  <rect x="46" y="96" width="18" height="6" />
                  <rect x="70" y="96" width="6" height="12" />
                  <rect x="82" y="96" width="12" height="12" rx="2" />
                  <rect x="100" y="96" width="8" height="12" />
                </g>
              </svg>
              <span className="vydo-pix-tag">Chave de teste</span>
            </div>

            <div className="vydo-pix-info">
              <div className="vydo-pix-head">
                <PixBoltIcon size={16} />
                <strong>Cafezinho no Pix</strong>
              </div>
              <p className="vydo-pix-sub">Chave de demonstração. Não faça pagamentos.</p>
              <button
                type="button"
                onClick={copyPix}
                className="vydo-p-cmd vydo-pix-copy-btn"
                title="Copiar chave Pix"
              >
                <code>{TEST_PIX_KEY}</code>
                <span>
                  {copied ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircleIcon size={14} /> Copiada!
                    </span>
                  ) : (
                    'Copiar Pix'
                  )}
                </span>
              </button>
            </div>
          </div>
        </details>
      </div>
    </section>
  )
}
