'use client'

import { useTransition } from 'react'
import { resetMetricsAction } from '@/app/admin/actions'

export function ResetMetricsButton() {
  const [isPending, startTransition] = useTransition()

  function handleReset() {
    if (
      !window.confirm(
        'Tem certeza que deseja zerar todo o histórico de métricas?',
      )
    ) {
      return
    }

    startTransition(async () => {
      await resetMetricsAction()
    })
  }

  return (
    <button
      type="button"
      onClick={handleReset}
      disabled={isPending}
      className="admin-action-btn admin-action-btn--danger"
    >
      {isPending ? 'Zerando...' : 'Zerar métricas'}
    </button>
  )
}
