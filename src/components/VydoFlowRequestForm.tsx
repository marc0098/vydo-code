'use client'

import { useState } from 'react'
import { sendMetricEvent } from './MetricsTracker'

const WHATSAPP_NUMBER = '5538998274483'
const WHATSAPP_DISPLAY = '(38) 99827-4483'

const PLAN_OPTIONS = [
  { value: 'mensal', label: 'SaaS Gerenciado (mensal)' },
  { value: 'anual', label: 'SaaS Gerenciado (anual)' },
  { value: 'licenca', label: 'Licença Dedicada (servidor próprio)' },
]

function normalizeSlugInput(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32)
}

function whatsappHref(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function VydoFlowRequestForm() {
  const [contactName, setContactName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [slug, setSlug] = useState('')
  const [plan, setPlan] = useState('mensal')
  const [notes, setNotes] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [protocol, setProtocol] = useState('')

  const planLabel =
    PLAN_OPTIONS.find((option) => option.value === plan)?.label ?? plan

  const summaryMessage = [
    'Olá! Acabei de solicitar o VydoFlow no site.',
    protocol ? `Protocolo: ${protocol}` : '',
    `Empresa: ${companyName || '—'}`,
    `Responsável: ${contactName || '—'}`,
    `WhatsApp: ${whatsapp || '—'}`,
    `E-mail: ${email || '—'}`,
    `Subdomínio: ${slug ? `${slug}.vydocode.com.br` : '—'}`,
    `Plano: ${planLabel}`,
    notes ? `Observações: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  const directWhatsapp = whatsappHref(
    'Olá! Quero saber mais sobre o VydoFlow (CRM com WhatsApp, IA, Pix e Agenda).',
  )

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    setError('')
    setProtocol('')
    setSubmitting(true)

    try {
      const response = await fetch('/api/vydoflow/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName,
          companyName,
          email,
          whatsapp,
          slug,
          plan,
          notes,
          website,
        }),
      })

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; protocol?: string; error?: string }
        | null

      if (!response.ok || !data?.ok) {
        setError(
          data?.error ??
            'Não foi possível enviar agora. Tente novamente ou fale com a gente no WhatsApp.',
        )
        return
      }

      setProtocol(data.protocol ?? '')
      void sendMetricEvent({
        eventType: 'cta_click',
        path: '/vydoflow',
        itemId: 'vydoflow',
      })
    } catch {
      setError(
        'Falha de conexão. Tente novamente ou fale com a gente no WhatsApp.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (protocol) {
    return (
      <div className="vf-success" role="status" aria-live="polite">
        <h3 className="vf-success-title">Solicitação registrada.</h3>
        <p className="vf-success-text">
          Seu protocolo é{' '}
          <strong className="vf-success-code">{protocol}</strong>. Para agilizar,
          envie o resumo agora no WhatsApp, que já vai com tudo preenchido.
        </p>
        <a
          className="vf-wa-btn"
          href={whatsappHref(summaryMessage)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            void sendMetricEvent({
              eventType: 'cta_click',
              path: '/vydoflow',
              itemId: 'vydoflow',
            })
          }
        >
          Enviar no WhatsApp {WHATSAPP_DISPLAY}
        </a>
        <button
          type="button"
          className="vf-link-btn"
          onClick={() => {
            setProtocol('')
            setNotes('')
          }}
        >
          Enviar outra solicitação
        </button>
      </div>
    )
  }

  return (
    <form className="vf-form" onSubmit={handleSubmit} noValidate>
      <div className="vf-form-grid">
        <label className="vf-field">
          <span className="vf-label">Nome completo *</span>
          <input
            className="vf-input"
            type="text"
            name="contactName"
            autoComplete="name"
            required
            maxLength={120}
            value={contactName}
            onChange={(event) => setContactName(event.target.value)}
            placeholder="Como podemos te chamar?"
          />
        </label>

        <label className="vf-field">
          <span className="vf-label">Empresa *</span>
          <input
            className="vf-input"
            type="text"
            name="companyName"
            autoComplete="organization"
            required
            maxLength={120}
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
            placeholder="Nome da empresa"
          />
        </label>

        <label className="vf-field">
          <span className="vf-label">WhatsApp *</span>
          <input
            className="vf-input"
            type="tel"
            name="whatsapp"
            autoComplete="tel"
            inputMode="tel"
            required
            maxLength={32}
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            placeholder="(38) 99999-9999"
          />
        </label>

        <label className="vf-field">
          <span className="vf-label">E-mail *</span>
          <input
            className="vf-input"
            type="email"
            name="email"
            autoComplete="email"
            required
            maxLength={160}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="voce@empresa.com.br"
          />
        </label>

        <label className="vf-field">
          <span className="vf-label">Subdomínio desejado *</span>
          <input
            className="vf-input"
            type="text"
            name="slug"
            required
            maxLength={32}
            value={slug}
            onChange={(event) => setSlug(normalizeSlugInput(event.target.value))}
            placeholder="clinica-silva"
            pattern="[a-z0-9-]{3,32}"
          />
          <span className="vf-hint">
            {slug ? `${slug}.vydocode.com.br` : 'clinica-silva.vydocode.com.br'}
          </span>
        </label>

        <label className="vf-field">
          <span className="vf-label">Plano *</span>
          <select
            className="vf-select"
            name="plan"
            required
            value={plan}
            onChange={(event) => setPlan(event.target.value)}
          >
            {PLAN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="vf-field vf-field--full">
          <span className="vf-label">Observações</span>
          <textarea
            className="vf-textarea"
            name="notes"
            rows={4}
            maxLength={1200}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Conte o tamanho da equipe, volume de atendimento, integrações que precisa..."
          />
        </label>
      </div>

      <input
        className="vf-honeypot"
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
      />

      {error && (
        <p className="vf-error" role="alert">
          {error}
        </p>
      )}

      <div className="vf-form-actions">
        <button className="vf-submit" type="submit" disabled={submitting}>
          {submitting ? 'Enviando...' : 'Solicitar proposta'}
        </button>
        <a
          className="vf-wa-btn vf-wa-btn--ghost"
          href={directWhatsapp}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() =>
            void sendMetricEvent({
              eventType: 'cta_click',
              path: '/vydoflow',
              itemId: 'vydoflow',
            })
          }
        >
          Falar no WhatsApp {WHATSAPP_DISPLAY}
        </a>
      </div>

      <p className="vf-privacy">
        Seus dados são usados apenas para responder a esta solicitação. Nada de
        spam.
      </p>
    </form>
  )
}
