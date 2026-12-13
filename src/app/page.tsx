import { CatalogSection } from '@/components/CatalogSection'
import { CoffeeSupportSection } from '@/components/CoffeeSupportSection'
import { AboutSection } from '@/components/AboutSection'
import { Footer } from '@/components/Footer'
import { HeroSection, LabHeader } from '@/components/HeroSection'
import { MaintenancePage } from '@/components/MaintenancePage'
import { MetricsTracker } from '@/components/MetricsTracker'
import { VydoBotLock } from '@/components/VydoBotLock'
import { VydoFlowSpotlight } from '@/components/VydoFlowSpotlight'
import { getPublishedCatalog } from '@/lib/catalog-queries'
import { isConstructionModeEnabled, isMaintenanceModeEnabled } from '@/lib/settings-queries'
import { brand, browserTools, VYDOFLOW_ITEM, projectPath } from '@/data/catalog'

export const dynamic = 'force-dynamic'
const title = 'Vydo Code Lab | Ferramentas gratuitas e prompts de IA'
const description =
  'Explore os projetos de Marcelo para criar conteúdo, montar sites e automatizar tarefas sem cadastro.'
export const metadata = {
  title,
  description,
  alternates: { canonical: '/' },
  openGraph: { title, description, url: '/', images: ['/lab-social.png'] },
}

export default async function HomePage() {
  if (await isMaintenanceModeEnabled()) return <MaintenancePage />
  const [construction, { freeItems, proItems }] = await Promise.all([
    isConstructionModeEnabled(),
    getPublishedCatalog(),
  ])
  const available = [...freeItems]
  const items = [...available, ...browserTools.filter((x) => !available.some((y) => y.id === x.id))]
  const flow = proItems.find((x) => x.id === 'vydoflow') ?? VYDOFLOW_ITEM
  return (
    <div className="lab">
      <MetricsTracker eventType="page_view" path="/" />
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: brand.name,
          url: brand.site,
          creator: {
            '@type': 'Person',
            name: brand.creator,
            sameAs: [brand.instagram, brand.tiktok],
          },
        }).replace(/</g, '\\u003c')}
      </script>
      <LabHeader />
      <main>
        <HeroSection />
        <CatalogSection
          pro={flow}
          items={items
            .filter((x) => x.status !== 'development')
            .map((x, i) => ({ ...x, featured: x.featured ?? i < 3 }))}
        />
        {(construction || items.some((x) => x.status === 'development')) && (
          <section>
            <h2>Em desenvolvimento</h2>
            {items
              .filter((x) => x.status === 'development')
              .map((x) => (
                <p key={x.id}>{x.title}</p>
              ))}
            {construction && (
              <div className="lab-work">
                <VydoBotLock />
              </div>
            )}
          </section>
        )}
        <AboutSection />
        <section id={brand.anchors.pro}>
          <h2>Área Pro</h2>
          <VydoFlowSpotlight item={flow} />
          {proItems
            .filter((x) => x.id !== flow.id)
            .map((x) => (
              <a key={x.id} className="lab-btn" href={projectPath(x)}>
                {x.title}
              </a>
            ))}
        </section>
        {!construction && <CoffeeSupportSection />}
      </main>
      <Footer />
    </div>
  )
}
