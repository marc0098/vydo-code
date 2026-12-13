import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Footer } from '@/components/Footer'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { VydoFlowRequestForm } from '@/components/VydoFlowRequestForm'
import { VydoLogo } from '@/components/VydoLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import {
  BotAiIcon,
  CalendarIcon,
  KanbanFunnelIcon,
  MessageBubbleIcon,
  PackageStockIcon,
  PixBoltIcon,
  RadarUtmIcon,
  UsersTeamIcon,
} from '@/components/icons/src'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'

export const dynamic = 'force-dynamic'

const WHATSAPP_NUMBER = '5538998274483'
const WHATSAPP_DISPLAY = '(38) 99827-4483'
const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Olá! Quero saber mais sobre o VydoFlow (CRM com WhatsApp, IA, Pix e Agenda).',
)}`

export const metadata: Metadata = {
  alternates: {canonical:'/vydoflow'},
  openGraph: {url:'/vydoflow',images:['/lab-social.png']},
  title: 'VydoFlow — CRM com WhatsApp, IA, Pix e Agenda | Vydo Code',
  description:
    'Seu WhatsApp comercial com IA, funil Kanban, catálogo, cobrança Pix e agenda em um só lugar. Instância isolada, subdomínio próprio, backups e atualizações.',
}

const MODULES = [
  {
    title: 'Atendimento WhatsApp',
    Icon: MessageBubbleIcon,
    description:
      'API Oficial da Meta e conexão por QR Code. Conversas, filas e histórico em um painel único.',
  },
  {
    title: 'Respostas automáticas + IA',
    Icon: BotAiIcon,
    description:
      'Boas-vindas, palavras-chave, fora do horário e IA com a sua própria chave (BYOK).',
  },
  {
    title: 'Funil & Pedidos',
    Icon: KanbanFunnelIcon,
    description:
      'Kanban comercial e operacional, follow-ups, propostas e pedidos sem planilha paralela.',
  },
  {
    title: 'Catálogo + Estoque',
    Icon: PackageStockIcon,
    description:
      'Produtos, fotos, preços, estoque mínimo e link de catálogo para enviar no WhatsApp.',
  },
  {
    title: 'Cobrança Pix',
    Icon: PixBoltIcon,
    description:
      'Gere a cobrança Pix dentro da conversa e confirme o pagamento sem sair do CRM.',
  },
  {
    title: 'Google Agenda / Meet',
    Icon: CalendarIcon,
    description:
      'Disponibilidade, agendamento e link de reunião conectados ao atendimento.',
  },
  {
    title: 'Rastreamento',
    Icon: RadarUtmIcon,
    description:
      'Origem dos leads, UTM, pixels e relatórios para saber o que traz cliente de verdade.',
  },
  {
    title: 'Equipe & Rede',
    Icon: UsersTeamIcon,
    description:
      'Cargos, permissões, múltiplas unidades e isolamento de dados entre empresas.',
  },
]

const PLANS = [
  {
    name: 'SaaS Gerenciado',
    tag: 'Pronto para usar',
    description:
      'A gente hospeda, atualiza e faz backup. Você recebe uma instância isolada no seu subdomínio.',
    features: [
      'Instância exclusiva em <empresa>.vydocode.com.br',
      'HTTPS, backups e atualizações incluídos',
      'WhatsApp, IA, Pix e Agenda configurados',
      'Suporte direto no WhatsApp',
    ],
  },
  {
    name: 'Licença Dedicada',
    tag: 'Servidor próprio',
    description:
      'Para quem quer rodar no próprio servidor ou infraestrutura dedicada, com a mesma base do VydoFlow.',
    features: [
      'Instalação guiada no seu servidor Docker',
      'Chave de licença VYDO_LICENSE_KEY',
      'Atualizações versionadas',
      'Suporte de implantação',
    ],
  },
]

const STEPS = [
  {
    number: '01',
    title: 'Você envia a solicitação',
    text: 'Preencha o formulário com empresa, WhatsApp e o subdomínio desejado.',
  },
  {
    number: '02',
    title: 'A gente confirma o escopo',
    text: 'Alinhamos plano, valores, número de WhatsApp e o que precisa ser importado.',
  },
  {
    number: '03',
    title: 'Sua instância sobe isolada',
    text: 'Criamos o container, o subdomínio e a chave de licença. Seus dados ficam só na sua instância.',
  },
  {
    number: '04',
    title: 'Você opera com acompanhamento',
    text: 'Treinamento rápido, ajustes de IA e suporte para a equipe começar a vender.',
  },
]

export default async function VydoFlowPage() {
  if (await isMaintenanceModeEnabled()) {
    return <MaintenancePage />
  }

  return (
    <main className="product-page vf-page">
      <MetricsTracker eventType="item_view" path="/vydoflow" itemId="vydoflow" />

      <header className="product-topbar">
        <VydoLogo />
        <div className="hero-header-actions">
          <ThemeToggle />
          <Link href="/#pro" className="product-back-link">
            ← Voltar para o Lab
          </Link>
        </div>
      </header>

      <section className="product-shell vf-shell">
        <div className="vf-hero">
          <div className="vf-hero-copy">
            <div className="course-badges">
              <span className="tier-badge tier-badge--pro">Sistema Pro</span>
              <span className="category-chip">VydoFlow</span>
              <span className="course-level">Instância isolada</span>
            </div>

            <h1 className="product-title vf-title">
              Seu WhatsApp comercial, com IA e operação em um só lugar.
            </h1>

            <p className="product-description vf-lead">
              O VydoFlow junta atendimento no WhatsApp, funil Kanban, catálogo,
              cobrança Pix e agenda. Cada cliente recebe uma instância isolada —
              com o seu subdomínio, backups e atualizações.
            </p>

            <div className="vf-hero-actions">
              <a href="#solicitar" className="vf-submit">
                Solicitar proposta
              </a>
              <a
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="vf-wa-btn vf-wa-btn--ghost"
              >
                WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </div>

            <ul className="vf-hero-points">
              <li>Sem expor o servidor: licença validada pela rede interna</li>
              <li>Suspensão e reativação em 1 clique, sem apagar dados</li>
              <li>Preço sob consulta, conforme equipe e volume</li>
            </ul>
          </div>

          <div className="vf-hero-media">
            <Image
              src="/cards/vydoflow-real.jpg"
              alt="Painel do VydoFlow com WhatsApp, funil Kanban e indicadores"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 560px"
              className="card-media-img"
            />
          </div>
        </div>
      </section>

      <section className="vf-section" aria-labelledby="vf-modulos">
        <div className="vf-section-head">
          <h2 className="section-title" id="vf-modulos">
            Uma operação inteira, sem colar ferramentas
          </h2>
          <p className="section-subtitle">
            O VydoFlow nasceu de operações reais de atendimento. Os módulos já
            conversam entre si: o lead do WhatsApp vira pedido, o pedido vira Pix
            e o pagamento aparece no financeiro.
          </p>
        </div>

        <div className="vf-module-grid">
          {MODULES.map((module, index) => {
            const ModuleIcon = module.Icon
            return (
              <article className="vf-module-card" key={module.title}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className="vf-module-index">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <ModuleIcon size={24} />
                </div>
                <h3>{module.title}</h3>
                <p>{module.description}</p>
              </article>
            )
          })}
        </div>
      </section>

      <section className="vf-section" aria-labelledby="vf-planos">
        <div className="vf-section-head">
          <h2 className="section-title" id="vf-planos">
            Dois jeitos de ter o VydoFlow
          </h2>
          <p className="section-subtitle">
            O valor é sob consulta porque depende do tamanho da equipe, volume de
            atendimento e se você quer hospedado ou no seu servidor.
          </p>
        </div>

        <div className="vf-plan-grid">
          {PLANS.map((plan) => (
            <article className="vf-plan-card" key={plan.name}>
              <span className="vf-plan-tag">{plan.tag}</span>
              <h3>{plan.name}</h3>
              <p className="vf-plan-description">{plan.description}</p>
              <div className="vf-plan-price">Sob consulta</div>
              <ul className="vf-plan-features">
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <a href="#solicitar" className="vf-plan-cta">
                Pedir proposta →
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="vf-section" aria-labelledby="vf-etapas">
        <div className="vf-section-head">
          <h2 className="section-title" id="vf-etapas">
            Da solicitação ao primeiro atendimento
          </h2>
        </div>

        <ol className="vf-steps">
          {STEPS.map((step) => (
            <li className="vf-step" key={step.number}>
              <span className="vf-step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="vf-section vf-section--form" id="solicitar">
        <div className="vf-request-grid">
          <div className="vf-request-copy">
            <h2 className="section-title">
              Conte o básico. A gente volta com o escopo.
            </h2>
            <p className="section-subtitle">
              Preencha os dados da empresa. Você recebe um protocolo na hora e pode
              enviar o mesmo resumo direto no WhatsApp.
            </p>

            <div className="vf-request-card">
              <span className="vf-request-label">Prefere conversar?</span>
              <p>
                Chame no WhatsApp e fale direto com a Vydo Code. Respondemos no
                horário comercial.
              </p>
              <a
                className="vf-wa-btn"
                href={WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
              >
                Abrir WhatsApp {WHATSAPP_DISPLAY}
              </a>
            </div>

            <ul className="vf-request-points">
              <li>Seus dados não são usados para spam.</li>
              <li>O subdomínio só é reservado após a confirmação.</li>
              <li>Você pode pedir uma demonstração antes de fechar.</li>
            </ul>
          </div>

          <div className="vf-request-box">
            <VydoFlowRequestForm />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}
