import Image from 'next/image'
import Link from 'next/link'
import { ItemRowActions } from '@/components/admin/ItemRowActions'
import { getAllItemsForAdmin } from '@/lib/catalog-queries'

export const dynamic = 'force-dynamic'

export default async function AdminConteudosPage() {
  const items = await getAllItemsForAdmin()

  return (
    <div className="admin-container">
      <div className="admin-page-header">
        <div>
          <span className="section-kicker">Catálogo</span>
          <h1 className="admin-page-title">Gerenciar Conteúdos</h1>
        </div>
        <Link href="/admin/conteudos/novo" className="lab-modal-primary">
          + Novo Conteúdo
        </Link>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Conteúdo</th>
              <th>Categoria</th>
              <th>Plano / Preço</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.dbId}>
                <td>
                  <div className="admin-item-cell">
                    <div className="admin-item-thumb">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="96px"
                        className="card-media-img"
                      />
                    </div>
                    <div>
                      <strong className="admin-item-title">{item.title}</strong>
                      <span className="admin-item-slug">/lab/{item.id}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="category-chip">{item.categoryLabel}</span>
                </td>
                <td>
                  <span
                    className={`tier-badge ${
                      item.tier === 'pro' ? 'tier-badge--pro' : 'tier-badge--free'
                    }`}
                  >
                    {item.priceLabel}
                  </span>
                </td>
                <td>
                  <span
                    className={`admin-status-dot ${
                      item.published
                        ? 'admin-status-dot--live'
                        : 'admin-status-dot--draft'
                    }`}
                  >
                    {item.published ? 'Publicado' : 'Rascunho'}
                  </span>
                </td>
                <td>
                  <div className="admin-actions-cell">
                    <Link
                      href={`/admin/conteudos/${item.dbId}`}
                      className="admin-action-btn"
                    >
                      Editar
                    </Link>
                    <ItemRowActions
                      id={item.dbId}
                      title={item.title}
                      published={item.published}
                    />
                  </div>
                </td>
              </tr>
            ))}

            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="admin-empty-cell">
                  Nenhum conteúdo cadastrado. Clique em &ldquo;+ Novo Conteúdo&rdquo; para criar o primeiro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
