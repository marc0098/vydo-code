import { brand } from '@/data/catalog'
import { VydoLogo } from './VydoLogo'
import { Instagram } from './HeroSection'

export function Footer() {
  return (
    <footer className="lab-footer">
      <VydoLogo />
      <nav className="lab-row" aria-label="Rodapé">
        <a href="/#gratuitos">Projetos</a>
        <a href={brand.prompts}>Prompts</a>
        <a href="/#pro">Área Pro</a>
        <a href={brand.tiktok}>TikTok</a>
        <a href={brand.whatsapp}>WhatsApp</a>
        <a href={brand.community}>Comunidade</a>
        <a href="/#ideia">Contato</a>
        <Instagram />
      </nav>
      <small>
        © {new Date().getFullYear()} Vydo Code Lab · CNPJ {brand.cnpj} · Desenvolvido por Marcelo ·{' '}
        <a href={brand.instagram}>@marcelo.vydo</a>
      </small>
    </footer>
  )
}

export function FollowCreator() {
  return (
    <aside className="lab-follow">
      <strong>Gostou da ferramenta?</strong>
      <Instagram>Acompanhar os próximos projetos</Instagram>
      <a href="/#gratuitos">Voltar ao catálogo</a>
    </aside>
  )
}
