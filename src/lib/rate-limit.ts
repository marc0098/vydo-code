interface RateLimitEntry {
  count: number
  resetAt: number
}

const MAX_KEYS = 10_000

const globalForRateLimit = globalThis as unknown as {
  rateLimitStore?: Map<string, RateLimitEntry>
}

function getStore(): Map<string, RateLimitEntry> {
  if (!globalForRateLimit.rateLimitStore) {
    globalForRateLimit.rateLimitStore = new Map<string, RateLimitEntry>()
  }
  return globalForRateLimit.rateLimitStore
}

function pruneExpired(store: Map<string, RateLimitEntry>, now: number): void {
  for (const [k, entry] of store.entries()) {
    if (entry.resetAt <= now) {
      store.delete(k)
    }
  }
  if (store.size >= MAX_KEYS) {
    const excess = store.size - Math.floor(MAX_KEYS * 0.75)
    let removed = 0
    for (const k of store.keys()) {
      store.delete(k)
      removed++
      if (removed >= excess) break
    }
  }
}

export function getClientIp(headersList: {
  get(name: string): string | null
}): string {
  const cfIp = headersList.get('cf-connecting-ip')?.trim()
  if (cfIp) return cfIp.slice(0, 64)

  const xff = headersList.get('x-forwarded-for')?.split(',')[0]?.trim()
  if (xff) return xff.slice(0, 64)

  const realIp = headersList.get('x-real-ip')?.trim()
  if (realIp) return realIp.slice(0, 64)

  return 'local'
}

export function consumeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now()
  const store = getStore()

  if (store.size >= MAX_KEYS) {
    pruneExpired(store, now)
  }

  const existing = store.get(key)
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    return {
      allowed: true,
      remaining: Math.max(limit - 1, 0),
      retryAfterSeconds: Math.ceil(windowMs / 1000),
    }
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(Math.ceil((existing.resetAt - now) / 1000), 1),
    }
  }

  existing.count += 1
  return {
    allowed: true,
    remaining: Math.max(limit - existing.count, 0),
    retryAfterSeconds: Math.max(Math.ceil((existing.resetAt - now) / 1000), 1),
  }
}

export function resetRateLimit(key: string): void {
  getStore().delete(key)
}

export function peekFailureCount(key: string): number {
  const now = Date.now()
  const entry = getStore().get(key)
  if (!entry || entry.resetAt <= now) {
    return 0
  }
  return entry.count
}

export function recordLoginFailure(
  key: string,
  windowMs: number,
): number {
  const now = Date.now()
  const store = getStore()
  if (store.size >= MAX_KEYS) {
    pruneExpired(store, now)
  }

  const existing = store.get(key)
  if (!existing || existing.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs })
    return 1
  }

  existing.count += 1
  return existing.count
}
