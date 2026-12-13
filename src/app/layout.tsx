import type { Metadata, Viewport } from 'next'
import './globals.css'
import '@/components/icons/icons.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://vydocode.com.br'),
  title: 'Vydo Code Lab — Sistemas, Skills e Prompts (Grátis e Pro)',
  description:
    'Laboratório da Vydo Code com sistemas, skills, prompts e projetos práticos — versões gratuitas e conteúdos Pro.',
  icons: {
    icon: '/mark.svg',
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
        <script>
          {
            "try{if(localStorage.getItem('vydo-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}"
          }
        </script>
        {children}
      </body>
    </html>
  )
}
