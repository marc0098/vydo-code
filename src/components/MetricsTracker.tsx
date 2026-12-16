'use client'

import { useEffect, useRef } from 'react'

const DEDUP_WINDOW_MS = 30 * 60 * 1000
const TOKEN_TTL_MS = 12 * 60 * 1000
const TOKEN_CACHE_KEY = 'vydo_mtok'
const IGNORED_CACHE_KEY = 'vydo_mign'
const IGNORED_TTL_MS = 10 * 60 * 1000

function isProductionHost(): boolean {
  if (typeof window === 'undefined') return false
  const host = window.location.hostname.toLowerCase()
  return host === 'vydocode.com.br' || host === 'www.vydocode.com.br'
}

function shouldSkipDuplicateMetric(storageKey: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return false
    const lastTs = Number(window.sessionStorage.getItem(storageKey) ?? 0)
    if (Number.isFinite(lastTs) && lastTs > 0 && Date.now() - lastTs < DEDUP_WINDOW_MS) {
      return true
    }
    window.sessionStorage.setItem(storageKey, String(Date.now()))
  } catch {
    // Ignore storage access errors (private browsing)
  }
  return false
}

async function getOrFetchMetricsToken(): Promise<string | null> {
  try {
    if (globalThis.window?.sessionStorage) {
      const ignoredUntil = Number(window.sessionStorage.getItem(IGNORED_CACHE_KEY) ?? 0)
      if (Number.isFinite(ignoredUntil) && Date.now() < ignoredUntil) {
        return null
      }

      const cachedRaw = window.sessionStorage.getItem(TOKEN_CACHE_KEY)
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw) as { token?: string; exp?: number }
        if (
          typeof cached.token === 'string' &&
          typeof cached.exp === 'number' &&
          Date.now() < cached.exp
        ) {
          return cached.token
        }
      }
    }

    const res = await fetch('/api/metrics/token', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
    })
    if (!res.ok) return null

    const data = (await res.json()) as { token?: string | null; ignored?: string }
    if (!data.token) {
      if (data.ignored && globalThis.window?.sessionStorage) {
        window.sessionStorage.setItem(IGNORED_CACHE_KEY, String(Date.now() + IGNORED_TTL_MS))
      }
      return null
    }

    try {
      if (globalThis.window?.sessionStorage) {
        window.sessionStorage.setItem(
          TOKEN_CACHE_KEY,
          JSON.stringify({ token: data.token, exp: Date.now() + TOKEN_TTL_MS }),
        )
      }
    } catch {
      // Ignore storage access errors
    }

    return data.token
  } catch {
    return null
  }
}

export async function sendMetricEvent(payload: {
  eventType: 'page_view' | 'item_view' | 'cta_click' | 'download'
  path: string
  itemId?: string
}) {
  try {
    if (
      process.env.NODE_ENV !== 'production' ||
      !isProductionHost() ||
      navigator.webdriver ||
      navigator.doNotTrack === '1'
    ) {
      return
    }

    const dedupId = `${payload.eventType}:${payload.itemId || payload.path}`
    if (shouldSkipDuplicateMetric(`vydo_metric:${dedupId}`)) {
      return
    }

    const token = await getOrFetchMetricsToken()
    if (!token) {
      return
    }

    const body = JSON.stringify({
      token,
      eventType: payload.eventType,
      path: payload.path,
      ...(payload.itemId ? { itemId: payload.itemId } : {}),
      referrer:
        typeof document !== 'undefined'
          ? document.referrer
            ? new URL(document.referrer).origin
            : null
          : null,
      clientTs: Date.now(),
    })

    await fetch('/api/metrics', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
    })
  } catch {
    // Ignore tracking network errors silently
  }
}

export function MetricsTracker({
  eventType = 'page_view',
  path,
  itemId,
}: {
  eventType?: 'page_view' | 'item_view'
  path: string
  itemId?: string
}) {
  const trackedKeyRef = useRef<string | null>(null)

  useEffect(() => {
    const key = `${eventType}:${path}:${itemId ?? ''}`
    if (trackedKeyRef.current === key) return

    let timerId: ReturnType<typeof setTimeout> | null = null

    const scheduleTrack = () => {
      if (trackedKeyRef.current === key) return
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return
      }
      if (timerId) clearTimeout(timerId)
      timerId = setTimeout(() => {
        if (trackedKeyRef.current === key) return
        trackedKeyRef.current = key
        void sendMetricEvent({ eventType, path, itemId })
      }, 800)
    }

    function trackLink(event: MouseEvent) {
      const a = event.target instanceof Element ? event.target.closest('a') : null
      if (!a) return
      const action =
        a.hostname === 'www.instagram.com'
          ? 'instagram'
          : a.hostname === 'chat.whatsapp.com'
            ? 'comunidade'
            : a.hash === '#pro'
              ? 'area-pro'
              : a.hostname === 'wa.me'
                ? 'whatsapp'
                : ''
      if (action) void sendMetricEvent({ eventType: 'cta_click', path: '/eventos/' + action })
    }
    document.addEventListener('click', trackLink)
    scheduleTrack()
    const onVisibilityChange = () => scheduleTrack()
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      if (timerId) clearTimeout(timerId)
      document.removeEventListener('click', trackLink)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [eventType, path, itemId])

  return null
}
