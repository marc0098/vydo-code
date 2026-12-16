import { eq } from 'drizzle-orm'
import { withRlsContext } from '@/db'
import { siteSettings } from '@/db/schema'
import { initialBio, validLink, type BioLink } from '@/data/bio'

export const BIO_KEY = 'instagram_bio_v1'

export async function readBio(): Promise<BioLink[]> {
  const [row] = await withRlsContext({role:'anon'}, tx => tx
    .select({value:siteSettings.value}).from(siteSettings)
    .where(eq(siteSettings.key,BIO_KEY)).limit(1))
  if (!row) return initialBio
  const saved: BioLink[] = JSON.parse(row.value)
  return initialBio.map(base=>{
    const link=saved.find(entry=>entry.id===base.id)
    if (!link) return base
    if (typeof link.enabled!=='boolean' || !validLink(link)) throw new Error('Configuração da bio inválida')
    if (link.id === 'coffee' && link.href.includes('passar+a+chave+Pix')) {
      return { ...link, href: base.href }
    }
    return link
  })
}
