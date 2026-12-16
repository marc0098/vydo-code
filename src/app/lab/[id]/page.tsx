import { projectPath } from '@/data/catalog'
import type { Metadata } from 'next'
import Image from 'next/image'
import { ThemeToggle } from '@/components/ThemeToggle'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Footer } from '@/components/Footer'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { ProductActionCta } from '@/components/ProductActionCta'
import { VydoLogo } from '@/components/VydoLogo'
import { getPublishedItemBySlug } from '@/lib/catalog-queries'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'

export const dynamic = 'force-dynamic'

interface ProductPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params
  const item = await getPublishedItemBySlug(id)

  if (!item) {
    return {
      title: 'Produto não encontrado — Vydo Code Lab',
    }
  }

  return {
    title: `${item.title} — Vydo Code Lab`,
    description: item.description,
    alternates: {canonical:projectPath(item)},
    openGraph: {title:item.title,description:item.description,url:projectPath(item),images:[item.image]},
  }
}

export default async function LabProductPage({ params }: ProductPageProps) {
  if (await isMaintenanceModeEnabled()) {
    return <MaintenancePage />
  }

  const { id } = await params
  const item = await getPublishedItemBySlug(id)

  if (!item) {
    notFound()
  }

  const isPro = item.tier === 'pro'
  const backHref = isPro ? '/#pro' : '/#gratuitos'

  return (
    <main className="product-page">
      <MetricsTracker
        eventType="item_view"
        path={`/lab/${item.id}`}
        itemId={item.id}
      />

      <header className="product-topbar">
        <VydoLogo />
        <div className="hero-header-actions">
          <ThemeToggle />
          <Link href={backHref} className="product-back-link">← Voltar</Link>
        </div>
      </header>

      <section className="product-shell">
        <div className="product-hero">
          <div className="course-badges">
            <span
              className={`tier-badge ${
                isPro ? 'tier-badge--pro' : 'tier-badge--free'
              }`}
            >
              {item.priceLabel}
            </span>
            <span className="category-chip">{item.categoryLabel}</span>
            <span className="course-level">{item.meta}</span>
          </div>

          <h1 className="product-title">{item.title}</h1>
          <p className="product-description">{item.description}</p>
        </div>

        <div className="product-media">
          <Image
            src={item.image}
            alt={item.title}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 960px"
            className="card-media-img"
          />
        </div>

        <div className="product-grid">
          <div className="product-card-box">
            <span className="lab-modal-list-title">O que está incluído</span>
            <ul className="lab-modal-list">
              {item.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </div>

          <aside className="product-card-box product-checkout-box">
            <span className="lab-modal-list-title">
              {isPro ? 'Acesso Pro' : 'Acesso Gratuito'}
            </span>
            <div className="product-price">{item.priceLabel}</div>
            <p className="product-note">
              {isPro
                ? 'Pagamento único com acesso completo ao código-fonte e atualizações.'
                : 'Disponível gratuitamente para estudar, adaptar e usar em seus projetos.'}
            </p>
            <ProductActionCta
              slug={item.id}
              isPro={isPro}
              priceLabel={item.priceLabel}
              deliveryUrl={item.deliveryUrl}
              fallbackHref={backHref}
            />
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  )
}
