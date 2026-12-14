'use client'

import { useState, useRef, useEffect } from 'react'
import { examples, fields, generate, type Kind } from '@/lib/generators'
import { Instagram } from './HeroSection'
import { Share } from './CatalogSection'
import { sendMetricEvent } from './MetricsTracker'

function Poster({ slides, path }: { slides: string[]; path: string }) {
  const [slide, select] = useState(0)
  const [story, resize] = useState(false)
  const [style, theme] = useState('Violeta')
  const [png, setPng] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [shareError, setShareError] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const height = story ? 1920 : 1350
    const light = style === 'Limão'
    ctx.fillStyle = light ? '#d4fc45' : style === 'Grafite' ? '#111318' : '#5343db'
    ctx.fillRect(0, 0, 1080, height)
    ctx.fillStyle = light ? '#111318' : '#d4fc45'
    const top = story ? 280 : 95
    ctx.font = 'bold 44px monospace'
    ctx.fillText('</>  ' + (slide + 1) + ' / ' + slides.length, 80, top + 50)
    ctx.fillRect(80, top + 95, 920, 5)
    ctx.fillRect(80, height - top - 100, 920, 5)
    ctx.font = 'bold 36px Arial'
    ctx.fillText('Vydo Code Lab   ·   @marcelo.vydo', 80, height - top - 20)
    ctx.fillStyle = light ? '#111318' : 'white'
    let lines: string[] = [],
      size = 108
    for (; size >= 20; size -= 2) {
      ctx.font = 'bold ' + size + 'px Arial'
      lines = []
      for (const para of slides[slide].split('\n')) {
        let current = ''
        for (const word of para.split(/\s+/)) {
          if (ctx.measureText(current + ' ' + word).width > 910 && current) {
            lines.push(current)
            current = ''
          }
          current += (current ? ' ' : '') + word
        }
        lines.push(current)
      }
      if (
        lines.length * size * 1.18 < height - 2 * top - 290 &&
        lines.every((x) => ctx.measureText(x).width <= 910)
      )
        break
    }
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => {
      ctx.fillText(line, 80, height / 2 + (i - (lines.length - 1) / 2) * size * 1.18, 920)
    })
    ctx.textBaseline = 'alphabetic'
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
        <output aria-live="polite" />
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
              <Poster key={version} slides={result} path={path} />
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
