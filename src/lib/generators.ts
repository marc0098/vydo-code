export const examples = {
  'bio-para-instagram': [
    'Fotógrafa de famílias',
    'ensaios ao ar livre em Recife',
    'Agende pelo direct',
  ],
  'ganchos-para-reels': [
    'iluminação com celular',
    'criadores iniciantes',
    'gravar sem sombras no rosto',
  ],
  'planejador-de-conteudo': [
    'confeitaria artesanal',
    'quem vende doces',
    'montar um cardápio lucrativo',
  ],
  'prompts-fotos-profissionais': [
    'arquiteta de óculos e blazer verde',
    'estúdio com maquetes',
    'perfil profissional',
  ],
  'criador-de-carrosseis': [
    'Luz natural para seus Reels',
    'Fique de frente para a janela\nApague a luz do teto\nAjuste a exposição no rosto',
    'Salve para a próxima gravação',
  ],
}
export type Kind = keyof typeof examples

export const fields: Record<Kind, string[]> = {
  'bio-para-instagram': ['Quem é você?', 'O que oferece e onde?', 'Convite para o visitante'],
  'ganchos-para-reels': ['Tema', 'Público', 'Objetivo (comece com um verbo)'],
  'planejador-de-conteudo': ['Tema central', 'Público', 'Objetivo (comece com um verbo)'],
  'prompts-fotos-profissionais': ['Pessoa, roupa e expressão', 'Cenário', 'Uso da foto'],
  'criador-de-carrosseis': [
    'Título da capa',
    'Uma ideia por linha (até 8)',
    'Convite do último slide',
  ],
}

export { generate } from '../../public/lab-generate.js'
