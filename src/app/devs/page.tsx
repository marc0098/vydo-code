import { LabScene } from '@/components/LabScene'
import { LabHeader } from '@/components/HeroSection'
import { Footer } from '@/components/Footer'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'
import { brand } from '@/data/catalog'

const skills = [
  ['Prompt engineering', 'Estruturas, testes e padrões para transformar uma ideia em instrução reutilizável.'],
  ['Automação prática', 'Integrações pequenas que economizam trabalho sem depender de uma operação complexa.'],
  ['Produto digital', 'Decisões de interface, validação e entrega para criar ferramentas que as pessoas realmente usam.'],
]

const repos = [
  ['shadcn/ui', 'Componentes acessíveis e composáveis para interfaces React.', 'https://github.com/shadcn-ui/ui'],
  ['Tauri', 'Aplicações desktop leves usando tecnologias web.', 'https://github.com/tauri-apps/tauri'],
  ['Drizzle ORM', 'Tipagem e controle para aplicações TypeScript com banco de dados.', 'https://github.com/drizzle-team/drizzle-orm'],
]

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Área Devs | Vydo Code Lab',
  description: 'Skills, referências e repositórios escolhidos por Marcelo para construir produtos melhores.',
  alternates: { canonical: '/devs' },
}

export default async function DevsPage() {
  if (await isMaintenanceModeEnabled()) {
    return <MaintenancePage />
  }

  return (
    <div className="lab devs-page">
      <LabHeader />
      <MetricsTracker eventType="page_view" path="/devs" />
      <main className="devs-main">
        <section className="devs-hero lab-mast">
          <LabScene scene="code" />
          <p className="devs-kicker">Área Devs</p>
          <h1>Do código ao ar.</h1>
          <p>Skills, repositórios e referências selecionadas para sair do tutorial e colocar uma ideia no ar.</p>
          <div className="lab-row">
            <a className="lab-btn primary" href="#skills">Explorar skills</a>
            <a className="lab-btn" href={brand.instagram} target="_blank" rel="noreferrer">Acompanhar bastidores</a>
          </div>
        </section>
        <section id="skills" className="devs-section">
          <div className="devs-section-heading"><span>01</span><div><h2>Skills que viram prática</h2><p>Guias curtos, exemplos reais e uma opinião clara sobre quando usar cada técnica.</p></div></div>
          <div className="devs-grid">{skills.map(([title, text]) => <article className="dev-card" key={title}><span className="dev-card-index">{title.slice(0, 2).toUpperCase()}</span><h3>{title}</h3><p>{text}</p><button type="button" disabled>Em preparação</button></article>)}</div>
        </section>
        <section className="devs-section" id="repositorios">
          <div className="devs-section-heading"><span>02</span><div><h2>Repositórios que merecem uma estrela</h2><p>Uma curadoria enxuta para você estudar o código certo no momento certo.</p></div></div>
          <div className="devs-repos">{repos.map(([name, text, url]) => <a className="dev-repo" href={url} target="_blank" rel="noreferrer" key={name}><div><span className="repo-dot" /><h3>{name}</h3></div><p>{text}</p><span className="repo-link">Abrir no GitHub ↗</span></a>)}</div>
        </section>
        <section className="devs-note"><strong>Quer ver um projeto por dentro?</strong><span>Eu mostro decisões, bugs e atalhos no Instagram.</span><a href={brand.instagram} target="_blank" rel="noreferrer">Seguir @marcelo.vydo</a></section>
      </main>
      <Footer />
    </div>
  )
}
