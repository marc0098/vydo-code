'use client'

import { useState, useRef, useEffect } from 'react'
import { examples, fields, generate, type Kind } from '@/lib/generators'
import { drawPoster } from '../../public/lab-generate.js'
import { Instagram } from './HeroSection'
import { Share } from './CatalogSection'
import { sendMetricEvent } from './MetricsTracker'

type PosterState = { slide: number; story: boolean; color: string }
function Poster({ slides, path, initial }: { slides: string[]; path: string; initial?: PosterState }) {
  const [slide, select] = useState(initial?.slide ?? 0)
  const [story, resize] = useState(initial?.story ?? false)
  const [style, theme] = useState(initial?.color ?? 'Violeta')
  const [png, setPng] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [shareError, setShareError] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    drawPoster(ctx, slides, slide, story, style)
    let active = true
    let url = ''
    setFile(null)
    setShareError(false)
    setPng('')
    ctx.canvas.toBlob((blob) => {
      if (!active || !blob) return
      url = URL.createObjectURL(blob)
      setPng(url)
      if (typeof navigator.canShare === 'function' && typeof File !== 'undefined') {
        const image = new File([blob], 'vydo-' + (slide + 1) + '.png', { type: 'image/png' })
        if (navigator.canShare({ files: [image] })) setFile(image)
      }
    }, 'image/png')
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [slide, slides, story, style])

  return (
    <>
      <div className="lab-row">
        <select aria-label="Cor da imagem" value={style} onChange={(e) => theme(e.target.value)}>
          <option>Violeta</option>
          <option>Limão</option>
          <option>Grafite</option>
        </select>
        <button type="button" className="lab-btn" onClick={() => resize(!story)}>
          {story ? 'Usar formato de feed' : 'Usar formato de Stories'}
        </button>
      </div>
      <canvas
        ref={canvas}
        role="img"
        width="1080"
        height={story ? 1920 : 1350}
        aria-label={slides[slide]}
      />
      <small>PNG · 1080 × {story ? 1920 : 1350} px</small>
      <div className="lab-row">
        <button
          type="button"
          className="lab-btn"
          disabled={!slide}
          onClick={() => select(slide - 1)}
        >
          Anterior
        </button>
        <span>
          {slide + 1} / {slides.length}
        </span>
        <button
          type="button"
          className="lab-btn"
          disabled={slide === slides.length - 1}
          onClick={() => select(slide + 1)}
        >
          Próxima
        </button>
        {file && (
          <button type="button" className="lab-btn" onClick={async () => {
            try {
              await navigator.share({ files: [file] })
            } catch (error) {
              if ((error as Error).name !== 'AbortError') setShareError(true)
            }
          }}>Compartilhar imagem</button>
        )}
        {shareError && <span role="status">Use Baixar PNG ou abra no navegador externo.</span>}
        {png && (
          <a
            className="lab-btn primary"
            href={png}
            download={'vydo-' + (story ? 'story' : 'slide') + '-' + (slide + 1) + '.png'}
            onClick={() => void sendMetricEvent({ eventType: 'download', path })}
          >
            Baixar PNG {slide + 1}
          </a>
        )}
      </div>
    </>
  )
}

export function ToolStudio({ kind, path, title }: { kind: Kind; path: string; title: string }) {
  const [values, set] = useState(['', '', ''])
  const [result, show] = useState<string[]>([])
  const [error, warn] = useState('')
  const [version, refresh] = useState(0)
  const output = useRef<HTMLElement>(null)
  const [initial, setInitial] = useState<PosterState>()
  const carousel = kind === 'criador-de-carrosseis'
  const bio = kind === 'bio-para-instagram'
  function update(values: string[]) {
    set(values)
    show([])
    warn('')
  }
  useEffect(() => {
    const form = output.current?.previousElementSibling as HTMLFormElement | null
    if (!form) return
    form.dataset.ready = 'true'
    const values = Array.from(form.querySelectorAll('input,textarea'), field => (field as HTMLInputElement).value)
    if (values.some(Boolean)) set(values)
    const fallback = form.querySelector('output')
    if (fallback?.dataset.generated && values.every(x => x.trim())) show(generate(kind, values))
    if (fallback?.dataset.pending) requestAnimationFrame(() => form.requestSubmit())
    const row = form.querySelector<HTMLElement>('[data-lite-actions]')
    if (row?.dataset.slide) setInitial({
      slide: Number(row.dataset.slide),
      story: row.dataset.story === 'true',
      color: row.dataset.color || 'Violeta',
    })
    row?.remove()
    if (fallback) fallback.textContent = ''
  }, [kind])
  function run() {
    if (values.some((x) => !x.trim())) return warn('Preencha os três campos.')
    const generated = generate(kind, values)
    if (bio && generated.some((line) => [...line].length > 150))
      return warn('Encurte os campos para a bio ficar em até 150 caracteres.')
    if (carousel && (generated.length > 10 || generated.some((x) => x.length > 180)))
      return warn('Use até 8 ideias de no máximo 180 caracteres cada.')
    show(generated)
    setInitial(undefined)
    refresh((v) => v + 1)
    void sendMetricEvent({ eventType: 'cta_click', path: '/eventos/resultado' + path })
    requestAnimationFrame(() => output.current?.focus())
  }
  const text = result.join('\n\n')
  return (
    <div className="lab-tool">
      <form
        data-tool={kind}
        data-examples={JSON.stringify(examples[kind])}
        id={'form-' + kind}
        onSubmit={(e) => {
          e.preventDefault()
          run()
        }}
        onFocus={() =>
          void sendMetricEvent({ eventType: 'cta_click', path: '/eventos/uso' + path })
        }
      >
        {fields[kind].map((label, i) => {
          const props = {
            value: values[i],
            required: true,
            placeholder: 'Ex.: ' + examples[kind][i],
            onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              update(values.map((v, index) => (index === i ? e.target.value : v))),
          }
          return (
            <label key={label} htmlFor={kind + '-' + i}>
              {label}
              {carousel && i === 1 ? (
                <textarea id={kind + '-' + i} rows={6} maxLength={1447} {...props} />
              ) : (
                <input id={kind + '-' + i} maxLength={bio ? 42 : 120} {...props} />
              )}
            </label>
          )
        })}
        <div className="lab-row">
          <button type="submit" className="lab-btn primary">
            {carousel ? 'Montar carrossel' : 'Gerar resultado'}
          </button>
          <button data-example="" type="button" className="lab-btn" onClick={() => update([...examples[kind]])}>
            Usar exemplo
          </button>
          <button data-clear="" type="button" className="lab-btn" onClick={() => update(['', '', ''])}>
            Limpar
          </button>
        </div>
        {/* The initial controls own this region until the effect adopts their state. */}
        <div data-early-output="" suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: '<output aria-live="polite"></output>' }} />
        {error && <p role="alert">{error}</p>}
      </form>
      <section className="lab-result" ref={output} tabIndex={-1}>
        <h2>{result.length ? 'Seu resultado' : 'Como começar'}</h2>
        {!result.length ? (
          <p>
            Preencha os campos ou use o exemplo. Depois,{' '}
            {carousel
              ? 'monte os slides e baixe um PNG por vez.'
              : 'gere e copie o texto para adaptar do seu jeito.'}
          </p>
        ) : (
          <>
            {/* biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard scrolling for the 30-day plan. */}
            <pre tabIndex={0}>{text}</pre>
            <Share key={'share' + version} result={text} path={path} title={title} />
            {(carousel || bio || kind === 'ganchos-para-reels') && (
              <Poster initial={initial} key={version} slides={result} path={path} />
            )}
            <p>
              Gostou? Marque @marcelo.vydo quando publicar. No Instagram eu mostro como crio essas
              ferramentas.
            </p>
            <Instagram>Acompanhar os próximos projetos</Instagram>
          </>
        )}
      </section>
    </div>
  )
}
