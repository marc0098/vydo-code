'use client'

import { useTransition } from 'react'
import {
  deleteLabItemAction,
  togglePublishItemAction,
} from '@/app/admin/actions'

export function ItemRowActions({
  id,
  title,
  published,
}: {
  id: string
  title: string
  published: boolean
}) {
  const [isPending, startTransition] = useTransition()

  return (
    <div className="admin-row-actions">
      <button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            await togglePublishItemAction(id, !published)
          })
        }
        className="admin-action-btn"
      >
        {published ? 'Ocultar' : 'Publicar'}
      </button>

      <button
        type="button"
        disabled={isPending}
        onClick={() => {
          if (!window.confirm(`Tem certeza que deseja excluir "${title}"?`)) {
            return
          }
          startTransition(async () => {
            await deleteLabItemAction(id)
          })
        }}
        className="admin-action-btn admin-action-btn--danger"
      >
        Excluir
      </button>
    </div>
  )
}
