import { startup } from './startup'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import '@/components/icons/icons.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://vydocode.com.br'),
  title: 'Vydo Code Lab — Sistemas, Skills e Prompts (Grátis e Pro)',
  description:
    'Conheça os projetos gratuitos de Marcelo: crie sites profissionais, personalize figurinhas para Stories e explore ferramentas, prompts e recursos para criadores.',
  applicationName: 'Vydo Code Lab',
  creator: 'Marcelo | Vydo Code Lab',
  publisher: 'Vydo Code Lab',
  category: 'technology',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Vydo Code Lab',
    title: 'Vydo Code Lab | Ferramentas gratuitas para criar na internet',
    description: 'Crie sites, personalize Stories e explore projetos digitais gratuitos feitos por Marcelo.',
    url: '/',
    images: [{ url: '/lab-social.png', width: 1200, height: 630, alt: 'Vydo Code Lab, laboratório de projetos digitais' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vydo Code Lab | Projetos digitais gratuitos',
    description: 'Crie sites, personalize Stories e explore ferramentas para criadores.',
    images: ['/lab-social.png'],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  icons: {
    icon: '/mark.svg',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#f6f7f9',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: startup }} />
        {children}
      </body>
    </html>
  )
}
