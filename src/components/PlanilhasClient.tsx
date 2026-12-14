'use client'

import { FollowCreator } from './Footer'

import { useState } from 'react'
import Link from 'next/link'
import { ThemeToggle } from '@/components/ThemeToggle'
import { VydoLogo } from '@/components/VydoLogo'
import { sendMetricEvent } from '@/components/MetricsTracker'
import { ArrowLeftIcon, CheckCircleIcon, CloseIcon } from '@/components/icons/src'

function DownloadIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

const WHATSAPP_COMMUNITY_URL =
  'https://chat.whatsapp.com/LpQA0SJWp4jLPqcyFz1LoH'

interface SheetSystem {
  slug: string
  name: string
  symbol: string
  accent: string
  tagline: string
  audience: string
  features: string[]
}

const SISTEMAS: SheetSystem[] = [
  {
    slug: '01-controle-financeiro',
    name: 'Controle Financeiro',
    symbol: '◈',
    accent: '#16a34a',
    tagline: 'Receitas, despesas, saldo e contas pendentes em um painel só.',
    audience: 'Autônomos, MEIs e pequenos negócios',
    features: [
      'Saldo automático (receitas pagas − despesas pagas)',
      'Total pendente separado',
      'Busca e filtro por status',
      'Cadastro pelo painel, sem mexer na planilha',
    ],
  },
  {
    slug: '02-clientes-e-pedidos',
    name: 'Clientes e Pedidos',
    symbol: '◎',
    accent: '#4f6bff',
    tagline: 'Quem pediu, quanto vale, se pagou e se já foi entregue.',
    audience: 'Lojas, papelarias, delivery e prestadores de serviço',
    features: [
      'Total de vendas e valor a receber',
      'Pedidos organizados por status',
      'WhatsApp do cliente com botão direto no painel',
      'Busca rápida por cliente ou produto',
    ],
  },
  {
    slug: '03-controle-de-estoque',
    name: 'Controle de Estoque',
    symbol: '▦',
    accent: '#ea580c',
    tagline: 'Quantidade, custo, preço de venda e alerta de estoque baixo.',
    audience: 'Lojas, papelarias, mercados e revendedores',
    features: [
      'Valor total parado em estoque',
      'Alerta automático de itens abaixo do mínimo',
      'Custo e preço de venda lado a lado',
      'Busca por produto ou código SKU',
    ],
  },
  {
    slug: '04-agenda-e-agendamentos',
    name: 'Agenda e Agendamentos',
    symbol: '◷',
    accent: '#0284c7',
    tagline: 'Horários do dia, confirmações, faltas e receita dos atendimentos.',
    audience: 'Clínicas, salões, barbearias e consultórios',
    features: [
      'Atendimentos de hoje em destaque',
      'Receita dos concluídos calculada na hora',
      'Controle de faltas e cancelamentos',
      'Busca por cliente ou serviço + WhatsApp',
    ],
  },
  {
    slug: '05-ordens-de-servico',
    name: 'Ordens de Serviço',
    symbol: '⚙',
    accent: '#7c3aed',
    tagline: 'Do orçamento à entrega: prioridade, prazo, equipamento e valor.',
    audience: 'Assistências técnicas, oficinas e prestadores',
    features: [
      'OS abertas e prontas para retirada',
      'Prioridade e prazo sempre visíveis',
      'Valor total em serviço',
      'Busca por cliente, número da OS ou item',
    ],
  },
  {
    slug: '06-mensalidades-e-assinaturas',
    name: 'Mensalidades e Assinaturas',
    symbol: '↻',
    accent: '#0f766e',
    tagline: 'Quem paga todo mês, quem atrasou e quanto entra por mês (MRR).',
    audience: 'Academias, escolas, clubes e serviços recorrentes',
    features: [
      'Receita mensal recorrente (MRR) dos ativos',
      'Lista de inadimplentes com valor em atraso',
      'Dia de vencimento de cada cliente',
      'Busca por cliente ou plano + WhatsApp',
    ],
  },
]

const STEPS = [
  {
    num: '01',
    title: 'Baixe e suba a planilha',
    desc: 'Baixe o ZIP do sistema e abra sheets.new (ou importe a planilha-pronta.csv) na sua conta Google.',
  },
  {
    num: '02',
    title: 'Cole os dois arquivos',
    desc: 'Em Extensões → Apps Script, cole o Code.gs e crie o arquivo HTML chamado Index com o painel.',
  },
  {
    num: '03',
    title: 'Execute o setup uma vez',
    desc: 'Rode a função setup no Apps Script. As abas, cabeçalhos e exemplos são criados automaticamente.',
  },
  {
    num: '04',
    title: 'Abra o painel e use',
    desc: 'Use pelo menu "Sistema VydoCode" na planilha — ou implante como App da Web para abrir no celular.',
  },
]

const FAQS = [
  {
    q: 'Preciso saber programar?',
    a: 'Não. É copiar e colar dois arquivos seguindo o guia passo a passo que acompanha cada pacote ZIP. Tudo está explicado clique a clique.',
  },
  {
    q: 'Tem mensalidade ou limite de uso?',
    a: 'Não. O sistema roda na sua própria conta Google usando Google Sheets e Apps Script, que são gratuitos. Você não paga servidor nem assinatura.',
  },
  {
    q: 'Onde ficam os meus dados?',
    a: '100% na sua planilha, dentro da sua conta Google. A Vydo Code não tem acesso a nenhum dado seu. Você pode fazer backup a qualquer momento em Arquivo → Fazer uma cópia.',
  },
  {
    q: 'Dá para usar no celular?',
    a: 'Sim! Ao implantar como App da Web no Apps Script, você recebe um link exclusivo que funciona no celular e pode ser salvo na tela inicial como um aplicativo.',
  },
  {
    q: 'Posso editar ou adicionar novos campos?',
    a: 'Pode sim. Todos os campos ficam organizados em uma lista simples chamada CONFIG logo no topo do Code.gs — fácil de adaptar para o seu negócio.',
  },
]

export function PlanilhasClient() {
  const [previewSys, setPreviewSys] = useState<SheetSystem | null>(null)

  const trackDownload = (slug: string) => {
    sendMetricEvent({
      eventType: 'download',
      itemId: `planilhas:${slug}`,
      path: `/planilhas/downloads/${slug}`,
    })
  }

  return (
    <div className="vydo-sheets-page">
      <header className="vydo-sheets-nav">
        <div className="vydo-sheets-nav-inner">
          <div className="vydo-sheets-nav-left">
            <Link href="/" className="vydo-sheets-back">
              <ArrowLeftIcon size={15} />
              <span>Voltar</span>
            </Link>
            <div className="vydo-sheets-logo-wrap">
              <VydoLogo />
            </div>
          </div>

          <div className="vydo-sheets-nav-right">
            <ThemeToggle />
            <a
              href={WHATSAPP_COMMUNITY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="header-cta header-cta--community"
              title="Vamos aprender juntos? Entre para a nossa comunidade!!"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span>Comunidade</span>
            </a>
          </div>
        </div>
      </header>

      <section className="vydo-sheets-hero">
        <div className="vydo-sheets-wrap vydo-sheets-hero-inner">
          <div className="vydo-sheets-badge-row">
            <img
              src="/mascots/planilhas.svg"
              alt=""
              width={42}
              height={42}
              className="vydo-sheets-mascot"
            />
            <span className="vydo-sheets-eyebrow">
              grátis pra sempre · google sheets + apps script
            </span>
          </div>

          <h1>
            Mini sistemas prontos,
            <br />
            rodando no <em>Google Sheets</em>
          </h1>

          <p className="vydo-sheets-lead">
            Baixe o sistema completo, instale na sua própria conta Google em 5 minutos e use.
            Painel visual em HTML para cadastrar, buscar e acompanhar seus números — sem servidor,
            sem mensalidade e sem programar.
          </p>

          <div className="vydo-sheets-hero-actions">
            <a
              href="/planilhas/downloads/pacote-completo-sistemas-vydocode.zip"
              download
              onClick={() => trackDownload('pacote-completo')}
              className="vydo-sheets-btn-primary"
            >
              <DownloadIcon size={16} />
              <span>Baixar pacote completo (6 sistemas .zip)</span>
            </a>
            <a href="#como-instalar" className="vydo-sheets-btn-secondary">
              Como instalar (5 min)
            </a>
          </div>

          <p className="vydo-sheets-note">
            Grátis para baixar · Funciona com conta Google comum · Seus dados ficam só na sua conta
          </p>
        </div>
      </section>

      <main className="vydo-sheets-wrap vydo-sheets-main">
        <section aria-label="Acervo de 6 mini sistemas">
          <div className="vydo-sheets-grid">
            {SISTEMAS.map((sys) => (
              <article
                key={sys.slug}
                className="vydo-sheets-card"
                style={{ '--sheet-accent': sys.accent } as React.CSSProperties}
              >
                <div className="vydo-sheets-card-top">
                  <div className="vydo-sheets-icon" aria-hidden="true">
                    {sys.symbol}
                  </div>
                  <span className="vydo-sheets-pill">Code.gs + HTML + Guia</span>
                </div>

                <h2>{sys.name}</h2>
                <p className="vydo-sheets-tag">{sys.tagline}</p>
                <p className="vydo-sheets-who">Para: {sys.audience}</p>

                <ul className="vydo-sheets-list">
                  {sys.features.map((feat) => (
                    <li key={feat}>
                      <CheckCircleIcon size={15} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <div className="vydo-sheets-card-foot">
                  <div className="vydo-sheets-foot-btns">
                    <a
                      href={`/planilhas/downloads/${sys.slug}.zip`}
                      download
                      onClick={() => trackDownload(sys.slug)}
                      className="vydo-sheets-dl"
                    >
                      <DownloadIcon size={15} />
                      <span>Baixar (.zip)</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setPreviewSys(sys)}
                      data-preview={`/planilhas/preview/${sys.slug}.html`}
                      ref={button => { if (button) button.dataset.active = "true" }}
                      className="vydo-sheets-preview-btn"
                    >
                      Testar painel
                    </button>
                  </div>
                  <span className="vydo-sheets-includes">
                    Planilha pronta + Code.gs + painel HTML + manual
                  </span>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="como-instalar" className="vydo-sheets-section">
          <div className="vydo-sheets-section-head">
            <span className="vydo-sheets-kicker">passo a passo</span>
            <h2>Como instalar em 5 minutos</h2>
            <p>Cada pacote ZIP já vem com um guia detalhado. O resumo é simples:</p>
          </div>

          <div className="vydo-sheets-steps">
            {STEPS.map((step) => (
              <div key={step.num} className="vydo-sheets-step">
                <span className="vydo-sheets-step-num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="vydo-sheets-section">
          <div className="vydo-sheets-section-head">
            <span className="vydo-sheets-kicker">dúvidas comuns</span>
            <h2>Perguntas frequentes</h2>
          </div>

          <div className="vydo-sheets-faq">
            {FAQS.map((item) => (
              <details key={item.q} className="vydo-sheets-details">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <FollowCreator/>
        <footer className="vydo-sheets-footer">
          <Link href="/">Vydo Code Lab</Link> · Mini Sistemas em Google Sheets + Apps Script + Painel HTML
        </footer>
      </main>

      {previewSys && (
        <div
          className="vydo-sheets-modal-bg"
          role="dialog"
          aria-modal="true"
          aria-label={`Prévia do painel ${previewSys.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewSys(null)
          }}
        >
          <div className="vydo-sheets-modal">
            <div className="vydo-sheets-modal-bar">
              <div className="vydo-sheets-modal-title">
                <strong>{previewSys.name}</strong>
                <span>Prévia interativa do painel HTML</span>
              </div>
              <div className="vydo-sheets-modal-actions">
                <a
                  href={`/planilhas/downloads/${previewSys.slug}.zip`}
                  download
                  onClick={() => trackDownload(previewSys.slug)}
                  className="vydo-sheets-dl vydo-sheets-dl--sm"
                >
                  <DownloadIcon size={14} />
                  <span>Baixar (.zip)</span>
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewSys(null)}
                  className="vydo-sheets-close-btn"
                  aria-label="Fechar prévia"
                >
                  <CloseIcon size={16} />
                </button>
              </div>
            </div>
            <iframe
              src={`/planilhas/preview/${previewSys.slug}.html`}
              title={`Prévia interativa — ${previewSys.name}`}
              className="vydo-sheets-iframe"
            />
          </div>
        </div>
      )}
    </div>
  )
}
