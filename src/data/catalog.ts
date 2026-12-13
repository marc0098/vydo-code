export type ItemCategory = 'sistema' | 'skill' | 'prompt'

export interface LabItem {
  id: string
  tags?: string[]
  icon?: string
  status?: 'available' | 'development'
  launched?: string
  featured?: boolean
  seoTitle?: string
  tier: 'free' | 'pro'
  category: ItemCategory
  categoryLabel: string
  image: string
  title: string
  description: string
  meta: string
  priceLabel: string
  ctaLabel: string
  deliveryUrl?: string
  highlights: string[]
}

export const CATEGORY_FILTERS: Array<{ id: 'all' | ItemCategory; label: string }> = [
  { id: 'all', label: 'Todos' },
  { id: 'sistema', label: 'Sistemas' },
  { id: 'skill', label: 'Skills' },
  { id: 'prompt', label: 'Prompts' },
]

export const FREE_CONTENT: LabItem[] = [
  {
    id: 'criador-de-sites',
    tier: 'free',
    category: 'sistema',
    categoryLabel: 'Sistema',
    image: '/cards/sistema-starter.jpg',
    title: 'Criador de Sites & Landing Pages',
    description:
      'Escolha entre 5 modelos prontos, personalize textos, cores e fotos direto no navegador e baixe seu site completo em ZIP — grátis e sem cadastro.',
    meta: '5 modelos • Prévia desktop e celular • Exporta ZIP',
    priceLabel: 'Grátis',
    ctaLabel: 'Criar meu site grátis',
    deliveryUrl: '/criador-de-sites',
    highlights: [
      '5 templates prontos: loja WhatsApp, catálogo, portfólio, bio e institucional',
      'Prévia ao vivo em computador e celular antes de baixar',
      'Gera arquivo .zip completo direto no navegador, sem cadastro',
    ],
  },
  {
    id: '100-prompts-ugc-muse',
    tier: 'free',
    category: 'prompt',
    categoryLabel: 'Prompt',
    image: '/cards/muse-ugc.png',
    title: '100 Prompts UGC para o Muse',
    description:
      'Biblioteca interativa com 100 prompts UGC prontos em 10 nichos para criar vídeos naturais e envolventes no Muse — com gancho, prompt mestre, prompt da modelo e passo a passo.',
    meta: '100 prompts • 10 nichos',
    priceLabel: 'Grátis',
    ctaLabel: 'Acessar biblioteca',
    deliveryUrl: '/100-prompts-ugc-muse',
    highlights: [
      '100 prompts UGC organizados em 10 nichos com busca instantânea',
      'Prompt mestre, prompt da modelo e passo a passo prontos para copiar',
      'Acesso imediato direto no navegador (celular e desktop)',
    ],
  },
  {
    id: 'planilhas-google-sheets',
    tier: 'free',
    category: 'sistema',
    categoryLabel: 'Mini Sistemas',
    image: '/cards/sistema-saas.jpg',
    title: 'Mini Sistemas no Google Sheets',
    description:
      '6 sistemas administrativos prontos em Google Sheets + Apps Script com painel visual HTML (Financeiro, Pedidos, Estoque, Agenda, OS e Mensalidades). Baixe grátis e use sem mensalidade.',
    meta: '6 sistemas • Code.gs + HTML + Guia',
    priceLabel: 'Grátis',
    ctaLabel: 'Acessar mini sistemas',
    deliveryUrl: '/planilhas',
    highlights: [
      '6 sistemas completos: Financeiro, Pedidos, Estoque, Agenda, OS e Mensalidades',
      'Cada ZIP inclui Code.gs, painel HTML responsivo, planilha pronta e manual',
      'Roda 100% na sua própria conta Google — sem servidor e sem mensalidade',
    ],
  },
]

export const VYDOFLOW_ITEM: LabItem = {
  id: 'vydoflow',
  tier: 'pro',
  category: 'sistema',
  categoryLabel: 'Sistema',
  image: '/cards/vydoflow-real.jpg',
  title: 'VydoFlow — CRM com WhatsApp, IA e Pix',
  description:
    'Seu WhatsApp comercial com IA, funil Kanban, catálogo, cobrança Pix, agenda e rastreamento em um só lugar. Cada cliente recebe uma instância isolada, com subdomínio próprio, backups e atualizações.',
  meta: 'WhatsApp + IA • Kanban • Pix • Agenda',
  priceLabel: 'Sob consulta',
  ctaLabel: 'Conhecer o VydoFlow',
  deliveryUrl: '/vydoflow',
  highlights: [
    'Atendimento WhatsApp com API Oficial da Meta e QR Code',
    'Respostas automáticas com IA (BYOK) e funil comercial Kanban',
    'Catálogo, estoque, pedidos, cobrança Pix e Google Agenda/Meet',
    'Instância isolada em <empresa>.vydocode.com.br ou servidor próprio',
    'Bloqueio por suspensão/inadimplência sem apagar os dados do cliente',
  ],
}

export const PRO_CONTENT: LabItem[] = [VYDOFLOW_ITEM]

export const ALL_ITEMS: LabItem[] = [...FREE_CONTENT, ...PRO_CONTENT]

export function getLabItemById(id: string): LabItem | undefined {
  return ALL_ITEMS.find((item) => item.id === id)
}

export const brand = {
  anchors: {
    support: 'apoio',
    pro: 'pro',
    start: 'inicio',
    projects: 'gratuitos',
    creator: 'sobre',
    ideas: 'ideia',
  },
  name: 'Vydo Code Lab',
  creator: 'Marcelo',
  site: 'https://vydocode.com.br',
  instagram: 'https://www.instagram.com/marcelo.vydo',
  tiktok: 'https://www.tiktok.com/@vydocode',
  community: 'https://chat.whatsapp.com/LpQA0SJWp4jLPqcyFz1LoH',
  whatsapp: 'https://wa.me/5538998274483',
  prompts: '/100-prompts-ugc-muse',
}

export const tools = [
  [
    'bio-para-instagram',
    'Gerador de bio para Instagram',
    'Monte três versões de uma bio com seu diferencial e um convite para agir.',
    'skill',
    'Instagram',
    'Perfil',
  ],
  [
    'ganchos-para-reels',
    'Ganchos para Reels',
    'Experimente cinco aberturas para prender a atenção nos primeiros segundos do vídeo.',
    'muse-ugc',
    'Instagram',
    'Roteiros',
  ],
  [
    'planejador-de-conteudo',
    'Planejador de conteúdo para 30 dias',
    'Organize um mês de posts com formatos, temas e ações para o público.',
    'planilhas',
    'Planejamento',
    'Negócios',
  ],
  [
    'prompts-fotos-profissionais',
    'Prompts para fotos profissionais',
    'Descreva o retrato e receba instruções de luz, cenário e enquadramento para usar em uma IA.',
    'prompt',
    'Inteligência artificial',
    'Fotografia',
  ],
  [
    'criador-de-carrosseis',
    'Criador de carrosséis',
    'Transforme suas ideias em slides e baixe cada imagem pronta para publicar.',
    'criador-sites',
    'Instagram',
    'Design',
  ],
] as const

// Kept separate from ALL_ITEMS, which seeds the database.
export const browserTools: LabItem[] = tools.map(([id, title, description, icon, ...tags]) => ({
  id,
  title,
  description,
  icon,
  tags,
  category: icon === 'prompt' ? 'prompt' : 'sistema',
  categoryLabel: icon === 'prompt' ? 'Prompts' : 'Criadores de conteúdo',
  tier: 'free',
  priceLabel: 'Grátis',
  ctaLabel: 'Abrir ferramenta',
  deliveryUrl: '/ferramentas/' + id,
  image: '/mascots/' + icon + '.svg',
  highlights: [],
  meta: 'No navegador',
  launched: '2026-12-13',
  status: 'available',
  seoTitle: title + ' grátis | Vydo Code Lab',
}))

export function projectPath(item: LabItem) {
  return item.deliveryUrl && /^\/(?![\\/])/.test(item.deliveryUrl)
    ? item.deliveryUrl
    : '/lab/' + encodeURIComponent(item.id)
}
