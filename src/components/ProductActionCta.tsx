'use client'

import { sendMetricEvent } from './MetricsTracker'

interface ProductActionCtaProps {
  slug: string
  isPro: boolean
  priceLabel: string
  deliveryUrl: string
  fallbackHref: string
}

function getSafeHref(rawUrl: string, fallbackHref: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return fallbackHref
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed
    }
  } catch {
    // Ignore invalid URL
  }
  return fallbackHref
}

export function ProductActionCta({
  slug,
  isPro,
  priceLabel,
  deliveryUrl,
  fallbackHref,
}: ProductActionCtaProps) {
  const href = getSafeHref(deliveryUrl, fallbackHref)
  const isExternal = /^https?:\/\//i.test(href)

  return (
    <a
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noreferrer' : undefined}
      className="lab-modal-primary product-cta"
      onClick={() =>
        sendMetricEvent({
          eventType: isPro ? 'cta_click' : 'download',
          path: `/lab/${slug}`,
          itemId: slug,
        })
      }
    >
      {isPro
        ? priceLabel === 'Sob consulta'
          ? 'Solicitar proposta'
          : `Liberar por ${priceLabel}`
        : 'Acessar gratuitamente'}
    </a>
  )
}
