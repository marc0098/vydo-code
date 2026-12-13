import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LabItemForm } from '@/components/admin/LabItemForm'
import { getItemByIdForAdmin } from '@/lib/catalog-queries'

export const dynamic = 'force-dynamic'

export default async function EditarConteudoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const item = await getItemByIdForAdmin(id)

  if (!item) {
    notFound()
  }

  return (
    <div className="admin-container admin-container--narrow">
      <div className="admin-page-header">
        <div>
          <span className="section-kicker">Editar item</span>
          <h1 className="admin-page-title">{item.title}</h1>
        </div>
        <Link href="/admin/conteudos" className="product-back-link">
          ← Voltar para lista
        </Link>
      </div>

      <LabItemForm initialItem={item} />
    </div>
  )
}
