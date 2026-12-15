'use server'

import { revalidatePath } from 'next/cache'
import { getAdminSession } from '@/lib/auth'
import { BIO_KEY } from '@/lib/bio-settings'
import { initialBio, validLink } from '@/data/bio'
import { withRlsContext } from '@/db'
import { siteSettings } from '@/db/schema'

export async function saveBio(_: string, data: FormData) {
  const admin=await getAdminSession()
  if (!admin) return 'Sessão expirada. Entre novamente.'
  const links=initialBio.map(({id})=>({
    id, enabled:data.has(id+'-enabled'),
    title:String(data.get(id+'-title')??'').trim(),
    href:String(data.get(id+'-href')??'').trim(),
    badge:String(data.get(id+'-badge')??''),
  }))
  const invalid=links.findIndex(link=>!validLink(link))
  if (invalid!==-1) return 'Revise “'+initialBio[invalid].title+'”. Use um título e um caminho do site ou um link HTTPS válido.'
  const record={value:JSON.stringify(links),updatedAt:new Date()}
  try {
    await withRlsContext({role:'admin',userId:admin.sub},async tx=>{
      await tx.insert(siteSettings).values({key:BIO_KEY,...record})
        .onConflictDoUpdate({target:siteSettings.key,set:record})
    })
  } catch { return 'Não foi possível salvar. Tente novamente.' }
  revalidatePath('/bio')
  revalidatePath('/admin/bio')
  return 'Bio atualizada.'
}
