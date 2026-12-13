'use client'

import { Share, useFavorites } from './CatalogSection'
import Image from 'next/image'
import Link from 'next/link'
import type { LabItem } from '@/data/catalog'
import { ArrowRightIcon, CheckCircleIcon } from '@/components/icons/src'
import { sendMetricEvent } from './MetricsTracker'

const WHATSAPP_URL =
  'https://wa.me/5538998274483?text=Ol%C3%A1!%20Quero%20saber%20mais%20sobre%20o%20VydoFlow.'

export function VydoFlowSpotlight({ item }: { item: LabItem }) {
  const { favorites, toggle } = useFavorites()
  const targetHref = item.deliveryUrl ?? '/vydoflow'

  const trackClick = () => {
    sendMetricEvent({
      eventType: 'cta_click',
      path: targetHref,
      itemId: item.id,
    })
  }

  return (
    <aside className="flow-feature" aria-label="Produto principal Pro">
      <div className="flow-copy">
        <div className="lab-row">
          <Image src="/mascots/vydoflow.svg" alt="" width={54} height={54} />
          <span>{item.priceLabel}</span>
        </div>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <ul>
          {item.highlights.slice(0, 4).map((highlight) => (
            <li key={highlight}>
              <CheckCircleIcon size={18} />
              {highlight}
            </li>
          ))}
        </ul>
        <div className="lab-row">
          <Link href={targetHref} onClick={trackClick} className="lab-btn">
            {item.ctaLabel}
            <ArrowRightIcon size={18} />
          </Link>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            Falar no WhatsApp
          </a>
        </div>
      </div>
      <div className="flow-preview">
        <a href={targetHref} onClick={trackClick} aria-label="Ver o VydoFlow">
          <Image
            src={item.image}
            alt="Painel do VydoFlow"
            width={850}
            height={480}
            sizes="(max-width:900px) 90vw, 640px"
            unoptimized={item.image.startsWith('/api/')}
          />
        </a>
        <span>{item.meta}</span>
      </div>
      <div className="lab-row lab-pro-actions">
        <button
          type="button"
          className="lab-btn"
          aria-pressed={favorites.includes(item.id)}
          onClick={() => toggle(item.id)}
        >
          {favorites.includes(item.id) ? 'Remover dos favoritos' : 'Favoritar VydoFlow'}
        </button>
        <Share path="/vydoflow" title={item.title} />
      </div>
    </aside>
  )
}
