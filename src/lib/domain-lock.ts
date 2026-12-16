const ALLOWED_HOSTS = new Set(['vydocode.com.br', 'www.vydocode.com.br'])

export function isAuthorizedHost(): boolean {
  if (typeof window === 'undefined') return true
  if (process.env.NODE_ENV !== 'production') return true
  const host = window.location.hostname.toLowerCase()
  return ALLOWED_HOSTS.has(host)
}
