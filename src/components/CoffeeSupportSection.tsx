import { brand } from '@/data/catalog'
import { ExternalLinkIcon } from '@/components/icons/src'

const coffeeMessage = encodeURIComponent('Oi, Marcelo! Quero pagar um cafezinho pelo Vydo Code Lab. Pode me passar a chave Pix?')

export function CoffeeSupportSection() {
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

        <a className="lab-support" href={`${brand.whatsapp}?text=${coffeeMessage}`} target="_blank" rel="noopener noreferrer">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 19h27v6a13.5 13.5 0 0 1-27 0zM34 20h3a6 6 0 0 1 0 12h-5M5 42h34M16 13c4-4-4-5 0-10M25 13c4-4-4-5 0-10"/>
          </svg>
          <span>
            <strong>Te ajudou? <br />pague um cafezinho!!</strong>
            <span className="lab-support-link">Pedir chave Pix pelo WhatsApp <ExternalLinkIcon size={15} /></span>
          </span>
        </a>
      </div>
    </section>
  )
}
