import type { Metadata } from 'next'
import Link from 'next/link'
import { Footer, FollowCreator } from '@/components/Footer'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { SiteBuilderEmbed } from '@/components/SiteBuilderEmbed'
import { ThemeToggle } from '@/components/ThemeToggle'
import { VydoLogo } from '@/components/VydoLogo'
import { ArrowLeftIcon, LayersSystemIcon } from '@/components/icons/src'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  alternates: {canonical:'/criador-de-sites'},
  openGraph: {url:'/criador-de-sites',images:['/lab-social.png']},
  title: 'Criador de Sites Grátis — Vydo Code Lab',
  description:
    'Crie seu site ou página de vendas gratuitamente em 3 passos simples, sem precisar saber programar.',
}

export default async function CriadorDeSitesPage() {
  if (await isMaintenanceModeEnabled()) {
    return <MaintenancePage />
  }

  return (
    <main className="product-page">
      <MetricsTracker
        eventType="item_view"
        path="/criador-de-sites"
        itemId="criador-de-sites"
      />

      <header className="product-topbar">
        <VydoLogo />
        <div className="hero-header-actions">
          <ThemeToggle />
          <Link href="/#gratuitos" className="product-back-link">
            <ArrowLeftIcon size={16} />
            <span>Voltar para o Lab</span>
          </Link>
        </div>
      </header>

      <section
        className="product-shell"
        style={{ maxWidth: 1280, paddingTop: 12 }}
      >
        <div className="product-hero" style={{ marginBottom: 20 }}>
          <div className="course-badges">
            <span className="tier-badge tier-badge--free">Grátis</span>
            <span className="category-chip" style={{ gap: 6 }}>
              <LayersSystemIcon size={14} />
              Criador de Sites
            </span>
            <span className="course-level">Sem cadastro • Funciona no celular</span>
          </div>
          <h1 className="product-title" style={{ marginTop: 12 }}>
            Crie seu site grátis em minutos
          </h1>
          <p className="product-description">
            Escolha um modelo pronto, escreva sobre o seu negócio, troque cores
            e fotos e baixe tudo pronto para publicar — sem termos técnicos.
          </p>
        </div>

        <a href="/criador-de-sites/editor" className="lab-btn direct-editor">Abrir editor em tela cheia</a>
        <SiteBuilderEmbed />
      </section>

      <FollowCreator/>
      <Footer />
    </main>
  )
}
