'use client'

import { useActionState, useState } from 'react'
import Link from 'next/link'
import { type ActionState, saveLabItemAction } from '@/app/admin/actions'
import type { DbLabItem } from '@/db/schema'

const INITIAL_STATE: ActionState = {}

export function LabItemForm({ initialItem }: { initialItem?: DbLabItem | null }) {
  const [state, formAction, isPending] = useActionState(
    saveLabItemAction,
    INITIAL_STATE,
  )

  const [tier, setTier] = useState<'free' | 'pro'>(initialItem?.tier ?? 'free')
  const [imageUrl, setImageUrl] = useState<string>(
    initialItem?.imageUrl ?? '/cards/sistema-starter.jpg',
  )
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const initialPriceReais =
    initialItem && initialItem.priceCents > 0
      ? (initialItem.priceCents / 100).toString()
      : '97'

  const initialHighlights = Array.isArray(initialItem?.highlights)
    ? initialItem.highlights.join('\n')
    : 'Código-fonte estruturado e pronto para uso\nDocumentação direta ao ponto'

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    setUploading(true)
    setUploadError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })

      const data = (await response.json()) as { url?: string; error?: string }
      if (!response.ok || !data.url) {
        setUploadError(data.error ?? 'Erro ao enviar imagem.')
      } else {
        setImageUrl(data.url)
      }
    } catch {
      setUploadError('Erro de conexão ao enviar imagem.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <form action={formAction} className="admin-editor-form">
      <input type="hidden" name="id" value={initialItem?.id ?? ''} />

      {state.error && (
        <div className="admin-alert" role="alert">
          {state.error}
        </div>
      )}

      <div className="admin-form-grid">
        <label className="admin-field">
          <span className="admin-label">Título *</span>
          <input
            type="text"
            name="title"
            required
            defaultValue={initialItem?.title ?? ''}
            placeholder="Ex: Sistema SaaS Completo Next.js"
            className="admin-input"
          />
        </label>

        <label className="admin-field">
          <span className="admin-label">Slug na URL (opcional — gerado automático)</span>
          <input
            type="text"
            name="slug"
            defaultValue={initialItem?.slug ?? ''}
            placeholder="ex: sistema-saas-nextjs"
            className="admin-input"
          />
        </label>
      </div>

      <label className="admin-field">
        <span className="admin-label">Descrição curta *</span>
        <textarea
          name="description"
          required
          rows={3}
          defaultValue={initialItem?.description ?? ''}
          placeholder="Descreva em 1 ou 2 frases o que este projeto entrega..."
          className="admin-textarea"
        />
      </label>

      <div className="admin-form-grid admin-form-grid--three">
        <label className="admin-field">
          <span className="admin-label">Categoria *</span>
          <select
            name="category"
            defaultValue={initialItem?.category ?? 'sistema'}
            className="admin-select"
          >
            <option value="sistema">Sistema</option>
            <option value="skill">Skill</option>
            <option value="prompt">Prompt</option>
          </select>
        </label>

        <label className="admin-field">
          <span className="admin-label">Plano *</span>
          <select
            name="tier"
            value={tier}
            onChange={(e) => setTier(e.target.value as 'free' | 'pro')}
            className="admin-select"
          >
            <option value="free">Grátis</option>
            <option value="pro">Pago (Pro)</option>
          </select>
        </label>

        <label className="admin-field">
          <span className="admin-label">
            {tier === 'pro' ? 'Preço (R$) *' : 'Preço (Grátis)'}
          </span>
          <input
            type="number"
            step="0.01"
            min="0"
            name="priceReais"
            disabled={tier === 'free'}
            defaultValue={initialPriceReais}
            className="admin-input"
          />
        </label>
      </div>

      <div className="admin-form-grid">
        <label className="admin-field">
          <span className="admin-label">Resumo técnico / Meta *</span>
          <input
            type="text"
            name="meta"
            required
            defaultValue={initialItem?.meta ?? ''}
            placeholder="Ex: Next.js 16 • TS, 12 prompts, SKILL.md"
            className="admin-input"
          />
        </label>

        <label className="admin-field">
          <span className="admin-label">Link de entrega / Checkout / Repositório</span>
          <input
            type="text"
            name="deliveryUrl"
            defaultValue={initialItem?.deliveryUrl ?? ''}
            placeholder="https://... (link de download, checkout ou GitHub)"
            className="admin-input"
          />
        </label>
      </div>

      {/* Image Upload + URL Input */}
      <div className="admin-upload-box">
        <div className="admin-upload-controls">
          <span className="admin-label">Imagem do Card (16:9) *</span>
          <p className="admin-upload-hint">
            Envie um arquivo do seu computador (JPG, PNG, WebP até 8 MB) ou cole
            uma URL/caminho abaixo.
          </p>

          <div className="admin-upload-row">
            <label className="admin-file-btn">
              {uploading ? 'Enviando...' : '↑ Enviar imagem do computador'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={handleFileUpload}
                disabled={uploading}
                hidden
              />
            </label>
          </div>

          {uploadError && <span className="admin-upload-err">{uploadError}</span>}

          <input
            type="text"
            name="imageUrl"
            required
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="/uploads/minha-capa.jpg ou https://..."
            className="admin-input"
          />
        </div>

        <div className="admin-upload-preview">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="Pré-visualização da capa" />
          ) : (
            <span>Sem prévia</span>
          )}
        </div>
      </div>

      <label className="admin-field">
        <span className="admin-label">
          O que está incluído (1 item por linha)
        </span>
        <textarea
          name="highlightsText"
          rows={4}
          defaultValue={initialHighlights}
          className="admin-textarea"
        />
      </label>

      <label className="admin-checkbox-row">
        <input
          type="checkbox"
          name="published"
          defaultChecked={initialItem ? initialItem.published : true}
        />
        <span>Publicar imediatamente no catálogo público</span>
      </label>

      <div className="admin-form-footer">
        <Link href="/admin/conteudos" className="hero-pill-btn">
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={isPending || uploading}
          className="lab-modal-primary"
        >
          {isPending
            ? 'Salvando...'
            : initialItem
              ? 'Salvar Alterações'
              : 'Criar Conteúdo'}
        </button>
      </div>
    </form>
  )
}
