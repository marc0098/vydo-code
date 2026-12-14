import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { notFound } from 'next/navigation'
import { browserTools, projectPath, brand } from '@/data/catalog'
import { LabHeader } from '@/components/HeroSection'
import { Footer } from '@/components/Footer'
import { ToolStudio } from '@/components/ToolStudio'
import { MaintenancePage } from '@/components/MaintenancePage'
import { isMaintenanceModeEnabled } from '@/lib/settings-queries'
import { MetricsTracker } from '@/components/MetricsTracker'
import { examples, type Kind } from '@/lib/generators'

export const dynamic = 'force-dynamic'
type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const item = browserTools.find((x) => x.id === slug)
  if (!item) return {}
  const title = item.seoTitle,
    description = item.description,
    url = projectPath(item)
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, images: ['/lab-social.png'] },
  }
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const item = browserTools.find((x) => x.id === slug)
  if (!item || !(slug in examples)) notFound()
  if (await isMaintenanceModeEnabled()) return <MaintenancePage />
  const path = projectPath(item)
  return (
    <div className="lab">
      <LabHeader />
      <MetricsTracker eventType="page_view" path={path} />
      <script type="application/ld+json">
        {JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: item.title,
          url: brand.site + path,
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Web',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
        }).replace(/</g, '\\u003c')}
      </script>
      <main>
        <h1 className="lab-tool-title">{item.title}</h1>
        <p>{item.description} Usa modelos locais, sem enviar seus textos para uma IA.</p>
        <script type="module" dangerouslySetInnerHTML={{
          __html: (await readFile(join(process.cwd(), 'public/lab-generate.js'), 'utf8')) +
            '\nwindow.vydoTools = { generate, drawPoster }'
        }} />
        <ToolStudio key={slug} kind={slug as Kind} path={path} title={item.title} />
        <section className="lab-news">
          <h2>Experimente também</h2>
          {browserTools
            .filter((x) => x.id !== slug)
            .map((x) => (
              <a key={x.id} href={projectPath(x)}>
                {x.title} ↗
              </a>
            ))}
          <a href="/#gratuitos">← Voltar ao catálogo</a>
        </section>
      </main>
      <Footer />
    </div>
  )
}
