import { brand } from './catalog'

export const bioDefaults = [
  ['reels', 'Viu no meu último Reels?', '', ''],
  ['all', 'Explorar todas as ferramentas', '/', ''],
  ['sites', 'Criar meu site grátis', '/criador-de-sites', 'Grátis'],
  ['stories', 'Criar Stories incríveis', '/story-lab', 'Grátis'],
  ['ugc', '100 prompts UGC', brand.prompts, 'Grátis'],
  ['devs', 'Área Dev', '/devs', ''],
  ['community', 'Entrar na comunidade', brand.community, ''],
  ['flow', 'Conhecer o VydoFlow', '/vydoflow', 'Pro'],
  ['contact', 'Falar comigo', brand.whatsapp, ''],
  ['coffee', 'Pagar um cafezinho', brand.whatsapp+'?text='+encodeURIComponent('Oi, Marcelo! Quero apoiar o Lab. Pode me passar a chave Pix?'), ''],
  ['instagram', 'Instagram', brand.instagram, ''],
  ['tiktok', 'TikTok', brand.tiktok, ''],
] as const

export type BioId = typeof bioDefaults[number][0]
export type BioLink = { id: BioId; title: string; href: string; badge: string; enabled: boolean }
export const badges = ['', 'Grátis', 'Novo', 'Pro']
export const initialBio: BioLink[] = bioDefaults.map(([id,title,href,badge]) => ({
  id,title,href,badge,enabled:id!=='reels',
}))

export function bioURL(value: string) {
  if (!/^(?:https:\/\/[^/]|\/(?!\/))/i.test(value) || /[\\\s;]|#Intent/i.test(value)) return null
  try {
    const url = new URL(value, brand.site)
    if (url.protocol !== 'https:' || url.username || url.password) return null
    if (url.origin===brand.site && /^\/(bio|admin|api)(\/|$)/i.test(url.pathname)) return null
    return url
  } catch { return null }
}

export function validLink(link: BioLink) {
  return link.title.length>0 && link.title.length<=65 && badges.includes(link.badge) &&
    link.href.length<=1500 && ((!link.enabled && !link.href) || !!bioURL(link.href))
}

export function launchURL(link: BioLink, platform: 'android'|'ios'|'other') {
  const url=bioURL(link.href)
  if (!url) return '/'
  if (['instagram','tiktok','community','coffee','contact'].includes(link.id) ||
    /(^|\.)(instagram\.com|wa\.me|whatsapp\.com|tiktok\.com)$/.test(url.hostname)) return url.href
  const destination=url.href.slice('https://'.length)
  if (platform==='ios') return 'x-safari-https://'+destination
  if (platform!=='android') return url.href
  const fallback=encodeURIComponent(brand.site+'/bio?abrir='+link.id)
  return 'intent://'+destination+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+fallback+';end'
}
