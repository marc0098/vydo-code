import Link from 'next/link'
import { LabItemForm } from '@/components/admin/LabItemForm'

export default function NovoConteudoPage() {
  return (
    <div className="admin-container admin-container--narrow">
      <div className="admin-page-header">
        <div>
          <span className="section-kicker">Novo item</span>
          <h1 className="admin-page-title">Adicionar Conteúdo</h1>
        </div>
        <Link href="/admin/conteudos" className="product-back-link">
          ← Voltar para lista
        </Link>
      </div>

      <LabItemForm />
    </div>
  )
}
