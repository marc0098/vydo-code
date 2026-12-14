'use client'

import Image from 'next/image'
import { useEffect, useState, useId } from 'react'
import { brand } from '@/data/catalog'
import { Instagram } from './HeroSection'

export function AboutSection() {
  const field = useId()
  const [idea, setIdea] = useState('')
  useEffect(() => {
    const entry = document.getElementById(field) as HTMLTextAreaElement | null
    if (entry?.value) setIdea(entry.value)
  }, [field])
  return (
    <section className="lab-about" id={brand.anchors.creator}>
      <div>
        <div className="lab-crew" aria-hidden="true">
          {['criador-sites', 'skill', 'muse-ugc'].map((name) => (
            <Image key={name} src={'/mascots/' + name + '.svg'} width={64} height={64} alt="" />
          ))}
        </div>
        <h2>Quem está por trás do laboratório?</h2>
        <p>
          Sou o Marcelo. Eu programo, testo ideias com IA e compartilho o que funciona aqui no Lab.
          No Instagram, mostro os bastidores, inclusive quando o código resolve dar trabalho.
        </p>
        <Instagram>Acompanhar @marcelo.vydo</Instagram>
      </div>
      <form
        id={brand.anchors.ideas}
        data-idea={brand.whatsapp}
        ref={form => { if (form) form.dataset.active = 'true' }}
        onSubmit={(e) => {
          e.preventDefault()
          if (idea.trim())
            window.open(
              brand.whatsapp +
                '?text=' +
                encodeURIComponent('Oi, Marcelo! Minha ideia para o Lab é ' + idea.trim()),
              '_blank',
              'noopener,noreferrer',
            )
        }}
      >
        <h2>
          <label htmlFor={field}>O que eu devo construir agora?</label>
        </h2>
        <textarea
          id={field}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          required
          maxLength={600}
          rows={4}
          placeholder="Eu queria uma ferramenta para…"
        />
        <span suppressHydrationWarning className="idea-count">{idea.length + ' / 600'}</span>
        <button suppressHydrationWarning type="submit" className="lab-btn primary" disabled={!idea.trim()}>
          Levar ideia ao WhatsApp
        </button>
        <small>Você revisa a mensagem antes de enviar.</small>
      </form>
    </section>
  )
}
