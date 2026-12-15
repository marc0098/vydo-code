import { readBio } from '@/lib/bio-settings'
import { getAdminSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { BioEditor } from './BioEditor'
import './editor.css'

export default async function AdminBio() {
  if (!await getAdminSession()) redirect('/admin/login')
  return <BioEditor links={await readBio()} />
}
