'use client'

import { useState, useEffect, useRef, useId } from 'react'
import Image from 'next/image'
import { brand, projectPath, type LabItem } from '@/data/catalog'
import { sendMetricEvent } from './MetricsTracker'

const normalize = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const projectTags: Record<string, string[]> = {
  '100-prompts-ugc-muse': ['Inteligência artificial', 'UGC'],
  'criador-de-sites': ['Design', 'HTML'],
  'planilhas-google-sheets': ['Automações', 'Negócios'],
  vydoflow: ['CRM', 'WhatsApp'],
}
function tags(item: LabItem) {
  return item.tags ?? projectTags[item.id] ?? []
}
function category(item: LabItem) {
  return item.categoryLabel === 'Criadores de conteúdo'
    ? item.categoryLabel
    : { sistema: 'Sistemas', skill: 'Skills', prompt: 'Prompts' }[item.category]
}

export function Share({ path, title, result }: { path: string; title: string; result?: string }) {
  const [notice, setNotice] = useState('')
  const url = brand.site + path
  async function act(mode: 'copy' | 'share' | 'link') {
    setNotice('')
    try {
      if (mode === 'share' && navigator.share) {
        try {
          await navigator.share({ title, text: result || title, url })
        } catch (error) {
          if ((error as Error).name === 'AbortError') return
          return act(result ? 'copy' : 'link')
        }
        setNotice('Compartilhado')
      } else {
        const text = mode === 'copy' ? (result ?? '') : mode === 'share' && result ? result + '\n' + url : url
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          const field = document.createElement('textarea')
          field.value = text
          field.readOnly = true
          field.style.cssText = 'position:fixed;left:0;top:0;opacity:0'
          const host = document.querySelector('dialog[open]') || document.body
          host.appendChild(field)
          try {
            field.select()
            field.setSelectionRange(0, text.length)
            if (!document.execCommand('copy')) throw new Error('Clipboard unavailable')
          } finally {
            field.remove()
          }
        }
        setNotice(
          mode === 'copy'
            ? 'Resultado copiado!'
            : mode === 'share' && result
              ? 'Resultado e link copiados!'
              : 'Link copiado!',
        )
      }
      if (mode !== 'copy')
        void sendMetricEvent({ eventType: 'cta_click', path: '/eventos/compartilhar' + path })
    } catch (error) {
      if ((error as Error).name !== 'AbortError')
        setNotice('Não foi possível copiar. Selecione o texto ou link manualmente.')
    }
  }
  return (
    <div className="lab-share">
      {result && (
        <button type="button" onClick={() => act('copy')}>
          Copiar resultado
        </button>
      )}
      <button type="button" onClick={() => act('share')}>
        Compartilhar
      </button>
      <button type="button" onClick={() => act('link')}>
        Copiar link
      </button>
      <a
        href={'https://wa.me/?text=' + encodeURIComponent((result || title) + '\n' + url)}
        target="_blank"
        rel="noreferrer"
      >
        WhatsApp
      </a>
      <output>
        {notice}
        {notice.startsWith('Não') && ' ' + url}
      </output>
    </div>
  )
}

export function useFavorites() {
  const [favorites, save] = useState<string[]>([])
  const [temporary, warn] = useState(false)
  useEffect(() => {
    function readFavorites() {
      try {
        const stored = JSON.parse(localStorage.getItem('vydo-stars') || '[]')
        if (Array.isArray(stored)) save(stored.filter((id) => typeof id === 'string'))
      } catch {
        const saved = document.getElementById(brand.anchors.projects)?.dataset.stars
        if (saved) save(JSON.parse(saved))
        warn(true)
      }
    }
    readFavorites()
    window.addEventListener('vydo-stars', readFavorites)
    return () => window.removeEventListener('vydo-stars', readFavorites)
  }, [])
  function toggle(id: string) {
    const next = favorites.includes(id) ? favorites.filter((x) => x !== id) : [...favorites, id]
    save(next)
    try {
      localStorage.setItem('vydo-stars', JSON.stringify(next))
      window.dispatchEvent(new Event('vydo-stars'))
    } catch {
      warn(true)
    }
  }
  return { favorites, toggle, temporary }
}

const covers: Record<string, { mascot: string; summary: string }> = {
  'criador-de-sites': {
    mascot: 'criador-sites',
    summary: 'Escolha um dos cinco modelos, personalize a página e baixe o site completo em ZIP.',
  },
  '100-prompts-ugc-muse': {
    mascot: 'muse-ugc',
    summary: 'Encontre um roteiro em dez nichos e adapte o gancho, a modelo e o vídeo para o Muse.',
  },
  'planilhas-google-sheets': {
    mascot: 'planilhas',
    summary:
      'Controle pedidos, caixa, estoque e mais com seis sistemas prontos para o Google Sheets.',
  },
}

function mascot(item: LabItem) {
  return (
    '/mascots/' +
    (item.icon ??
      covers[item.id]?.mascot ??
      (item.id === 'vydoflow' ? 'vydoflow' : item.category)) +
    '.svg'
  )
}

function Arrow() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      <path d="M5 19 19 5M6 5h13v13" />
    </svg>
  )
}

function Bookmark({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="19"
      height="19"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinejoin="round"
      fill={filled ? 'currentColor' : 'none'}
    >
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z" />
    </svg>
  )
}

// The illustrations are decorative examples. They never collect or display visitor input.
function ProjectPreview({ item }: { item: LabItem }) {
  switch (item.id) {
    case 'story-lab':
      return <div className="story-stack">
        {['Unhas do mês', 'bom dia!', 'meu café'].map((title,i)=>(
          <div key={title}>
            <Image src={['/story-lab/31-sm.webp','/story-lab/influencer/100-sm.webp','/story-lab/influencer/1-sm.webp'][i]}
              alt="" width={180} height={320} unoptimized />
            <b>{title}</b>
          </div>
        ))}
      </div>
    case 'criador-de-sites':
      return <div className="site-screen">
        <div><i/> <i/> <i/></div>
        <Image src="/criador-de-sites/fotos/modelos/photo-1495474472287-4d71bcdd2085.webp" width={260} height={210} alt="" />
        <strong>Café<br/>de casa.</strong><span>Ver cardápio ↗</span>
      </div>
    case '100-prompts-ugc-muse':
      return <div className="ugc-screen">
        <Image src="/story-lab/influencer/0-sm.webp" alt="" width={150} height={266} unoptimized />
        <strong>100<br/><em>prompts</em></strong>
        <span>▶ UGC</span>
      </div>
    case 'bio-para-instagram':
      return (
        <div className="sample-profile">
          <Image alt="" width={56} height={56} src={mascot(item)} />
          <div>
            <b>Fotógrafa de famílias</b>
            <span>Ensaios ao ar livre em Recife</span>
            <em>Agende pelo direct ↗</em>
          </div>
        </div>
      )
    case 'ganchos-para-reels':
      return (
        <div className="sample-reel">
          <span>
            <i /> 00:03
          </span>
          <b>
            Antes de gravar,
            <br />
            <em>faça este teste.</em>
          </b>
          <svg
            viewBox="0 0 180 32"
            aria-hidden="true"
            stroke="#ffb2ce"
            strokeWidth="3"
            strokeLinecap="round"
          >
            <path d="M3 14v4m6-7v10m6-12v14m6-10v6m6-14v22m6-25v28m6-22v16m6-13v10m6-14v18m6-24v30m6-27v24m6-17v10m6-16v22m6-18v14m6-12v10m6-8v6m6-11v16m6-21v26m6-19v12m6-10v8m6-10v12m6-18v24m6-26v28m6-23v18m6-20v22m6-15v8m6-9v10m6-14v18m6-13v8m6-6v4" />
          </svg>
        </div>
      )
    case 'planejador-de-conteudo':
      return (
        <div className="sample-month">
          <b>30 dias de conteúdo</b>
          <div>
            {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
        </div>
      )
    case 'prompts-fotos-profissionais':
      return (
        <div className="sample-photo">
          <svg aria-hidden="true" viewBox="0 0 180 160" fill="none">
            <g stroke="currentColor" strokeWidth="3">
              <path d="M6 35V8h28m112 0h28v27M6 125v27h28m112 0h28v-27" />
              <circle cx="90" cy="80" r="55" />
              <circle cx="90" cy="80" r="46" />
              {[0, 60, 120, 180, 240, 300].map((deg) => (
                <path key={deg} transform={`rotate(${deg} 90 80)`} d="M90 34l22 46" />
              ))}
            </g>
            <circle cx="90" cy="80" r="17" fill="currentColor" opacity=".25" />
          </svg>
          <div>
            <b>Retrato editorial</b>
            <span>85 mm · f/1.8</span>
            <span>Luz de janela</span>
          </div>
        </div>
      )
    case 'criador-de-carrosseis':
      return (
        <div className="sample-slides">
          <span>03</span>
          <span>02</span>
          <span>
            <small>01 / 05</small>Luz natural
            <br />
            para seus
            <br />
            Reels <Arrow />
          </span>
        </div>
      )
    default:
      return (
        <Image
          src={item.image}
          alt=""
          fill
          sizes="(max-width:660px) 92vw, (max-width:1060px) 46vw, 390px"
          className="lab-cover"
          unoptimized={item.image.startsWith('/api/')}
        />
      )
  }
}

function ShareProject({ item }: { item: LabItem }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        className="project-share"
        type="button"
        aria-label={'Compartilhar ' + item.title}
        title="Compartilhar"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="5" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.5 10.5 7-4m-7 7 7 4" />
        </svg>
      </button>
      <dialog
        className="share-sheet"
        aria-labelledby={title}
        suppressHydrationWarning
        ref={dialog}
        onClose={() => {
          dialog.current?.querySelector('[data-lite-share]')?.remove()
          setOpen(false)
        }}
      >
        <form method="dialog">
          <button type="submit" aria-label="Fechar compartilhamento">
            ×
          </button>
        </form>
        <Image src={mascot(item)} width={54} height={54} alt="" />
        <h3 id={title}>{item.title}</h3>
        <div data-early-share="" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
        {open && <Share path={projectPath(item)} title={item.title} />}
      </dialog>
    </>
  )
}

export function CatalogSection({ items, pro }: { items: LabItem[]; pro: LabItem }) {
  const [query, search] = useState('')
  const [filter, select] = useState('Todos')
  const [sort, order] = useState('featured')
  const { favorites, toggle, temporary } = useFavorites()
  useEffect(() => {
    const section = document.getElementById(brand.anchors.projects)
    if (!section) return
    section.dataset.active = 'true'
    const input = section.querySelector('input')
    const sort = section.querySelector('select')
    if (input) search(input.value)
    if (sort) order(sort.value)
    if (section.dataset.filter) select(section.dataset.filter)
    section.querySelectorAll<HTMLElement>('[data-lite-hidden]').forEach(el => delete el.dataset.liteHidden)
    section.querySelectorAll<HTMLElement>('[data-project]').forEach(el => el.style.removeProperty('order'))
    section.querySelector('[data-empty]')?.remove()
    section.querySelectorAll('[data-lite-share]').forEach(el => {
      if (!el.closest('dialog[open]')) el.remove()
    })
    section.classList.remove('lite-list')
  }, [])
  const byDate = (a: LabItem, b: LabItem) => (b.launched || '').localeCompare(a.launched || '')
  const latest = items.filter((item) => item.launched).sort(byDate)
  const candidates = filter === 'Favoritos' ? [...items, pro] : items
  const results = candidates.filter(
    (item) =>
      (filter === 'Todos' ||
        filter === category(item) ||
        (filter === 'Favoritos' && favorites.includes(item.id))) &&
      normalize(
        [item.title, item.description, item.categoryLabel, ...tags(item), ...item.highlights].join(
          ' ',
        ),
      ).includes(normalize(query)),
  )
  if (sort === 'az') results.sort((a, b) => a.title.localeCompare(b.title, 'pt-BR'))
  if (sort === 'latest') results.sort(byDate)
  const featured = sort === 'featured' && filter === 'Todos' && !query
  function render(item: LabItem) {
    const path = projectPath(item)
    const starred = favorites.includes(item.id)
    const info = covers[item.id]
    const track = () =>
      void sendMetricEvent({ eventType: 'cta_click', path, ...(!item.icon && { itemId: item.id }) })
    return (
      <article suppressHydrationWarning key={item.id} className="lab-project" data-project={item.id} data-category={category(item)} data-date={item.launched}>
        <div className="lab-art">
          <a href={path} onClick={track} tabIndex={-1}>
            <span className="cover-label">Abrir {item.title}</span>
            <div className="lab-sample" aria-hidden="true">
              <ProjectPreview item={item} />
            </div>
          </a>
          <span className="project-access">
            <i />
            {item.tier === 'free' ? 'Grátis' : 'Pro'}
            <span> · Disponível</span>
          </span>
          <button
            type="button"
            suppressHydrationWarning
            aria-pressed={starred}
            aria-label={'Favoritar ' + item.title}
            title={starred ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            onClick={() => toggle(item.id)}
          >
            <Bookmark filled={starred} />
          </button>
        </div>
        <div className="lab-details">
          <div className="project-category">
            <Image src={mascot(item)} alt="" width={42} height={42} />
            {item.categoryLabel}
          </div>
          <h3>
            <a href={path} onClick={track}>
              {item.title}
            </a>
          </h3>
          <p>{info?.summary ?? item.description}</p>
          <div className="project-tags">
            {tags(item).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          {((!!info && info.summary !== item.description) || !!item.highlights.length) && (
            <details>
              <summary>Ver detalhes</summary>
              {info && <p>{item.description}</p>}
              <ul>
                {item.highlights.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </details>
          )}
          <div className="project-actions">
            <a className="lab-btn" href={path} onClick={track}>
              {item.ctaLabel}
              <Arrow />
            </a>
            <ShareProject item={item} />
          </div>
        </div>
      </article>
    )
  }
  return (
    <>
      <section id={brand.anchors.projects} suppressHydrationWarning>
        <div className="lab-row lab-controls">
          <h2>{featured && results.some(x=>x.featured) ? 'Projetos em destaque' : 'Biblioteca de projetos'}</h2>
          <div className="lab-search">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              stroke="currentColor"
              fill="none"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="10" cy="10" r="7" />
              <path d="m15 15 6 6" />
            </svg>
            <input
              aria-label="Buscar projetos"
              type="search"
              placeholder="Buscar projetos"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
          <select
            aria-label="Ordenar projetos"
            value={sort}
            onChange={(e) => order(e.target.value)}
          >
            <option value="featured">Destaques</option>
            <option value="latest">Mais recentes</option>
            <option value="az">Nome A–Z</option>
          </select>
        </div>
        <div className="lab-row lab-filters">
          {['Todos', ...new Set(items.map(category)), 'Favoritos'].map((f) => (
            <button suppressHydrationWarning type="button" key={f} aria-pressed={filter === f} onClick={() => select(f)}>
              {f === 'Favoritos' && <Bookmark />}
              {f}
            </button>
          ))}
          <output suppressHydrationWarning>{results.length + (results.length === 1 ? ' projeto' : ' projetos')}</output>
        </div>
        <div data-early-empty="" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: '' }} />
        {temporary && <p>Os favoritos só ficarão salvos nesta página.</p>}
        {!results.length && (
          <p>
            {filter === 'Favoritos' && !favorites.length
              ? 'Use o marcador para guardar seus projetos favoritos.'
              : 'Nenhum projeto encontrado.'}{' '}
            <button
              type="button"
              className="lab-btn"
              onClick={() => {
                search('')
                select('Todos')
              }}
            >
              Ver todos
            </button>
          </p>
        )}
        {featured && results.some((x) => x.featured) && (
          <>
            <div className="lab-grid">{results.filter((x) => x.featured).map(render)}</div>
            {results.some((x) => !x.featured) && (
              <h3 className="collection-heading">Mais ferramentas</h3>
            )}
          </>
        )}
        <div className={featured ? 'lab-grid lab-extra' : 'lab-grid'}>
          {results.filter((x) => !featured || !x.featured).map(render)}
        </div>
      </section>
      {!!latest.length && (
        <section className="lab-news lab-releases">
          <h2>Últimos lançamentos</h2>
          <div>
            {latest.slice(0, 3).map((item) => (
              <a href={projectPath(item)} key={item.id}>
                <Image src={mascot(item)} width={42} height={42} alt="" />
                <span>{item.title}</span>
                <time dateTime={item.launched}>
                  {item.launched?.slice(0, 10).split('-').reverse().join('/')}
                </time>
                <Arrow />
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
