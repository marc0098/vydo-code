import type { BioId } from '@/data/bio'

export type MascotExpression =
  | 'happy'
  | 'curious'
  | 'excited'
  | 'surprised'
  | 'sleepy'
  | 'proud'
  | 'shy'
  | 'thoughtful'
  | 'playful'

export type MascotAnimation =
  | 'wake'
  | 'idle'
  | 'smallJump'
  | 'tiltCurious'
  | 'lookDown'
  | 'dance'
  | 'doze'
  | 'nod'
  | 'wink'
  | 'surprisedPop'

export type MascotCategory =
  | 'welcome'
  | 'exploreLab'
  | 'stories'
  | 'sites'
  | 'ugc'
  | 'devs'
  | 'follow'
  | 'coffee'
  | 'humor'
  | 'idle'
  | 'returning'
  | 'morning'
  | 'afternoon'
  | 'night'
  | 'fromTool'
  | 'tap'

export interface MascotMessage {
  id: string
  text: string
  category: MascotCategory
  expression: MascotExpression
  animation: MascotAnimation
  target?: BioId
  duration: number
  commercial?: boolean
}

export const MASCOT_MESSAGES: MascotMessage[] = [
  // =========================================================
  // 1. BOAS-VINDAS (12)
  // =========================================================
  { id: 'welcome-01', text: 'Opaaa! Chegou gente!', category: 'welcome', expression: 'excited', animation: 'smallJump', duration: 4000 },
  { id: 'welcome-02', text: 'Que bom que você apareceu!', category: 'welcome', expression: 'happy', animation: 'nod', duration: 4000 },
  { id: 'welcome-03', text: 'Eu estava te esperando!', category: 'welcome', expression: 'happy', animation: 'smallJump', duration: 4000 },
  { id: 'welcome-04', text: 'Bem-vindo ao meu cantinho!', category: 'welcome', expression: 'proud', animation: 'nod', duration: 4200 },
  { id: 'welcome-05', text: 'Olha quem chegou!', category: 'welcome', expression: 'surprised', animation: 'surprisedPop', duration: 3800 },
  { id: 'welcome-06', text: 'Fica à vontade, a casa é sua!', category: 'welcome', expression: 'happy', animation: 'nod', duration: 4200 },
  { id: 'welcome-07', text: 'Prazer! Sou o ajudante do Marcelo.', category: 'welcome', expression: 'proud', animation: 'wink', duration: 4400 },
  { id: 'welcome-08', text: 'Pode entrar, tá tudo funcionando!', category: 'welcome', expression: 'playful', animation: 'nod', duration: 4200 },
  { id: 'welcome-09', text: 'Você veio pelo Instagram, né?', category: 'welcome', expression: 'curious', animation: 'tiltCurious', duration: 4200 },
  { id: 'welcome-10', text: 'Hoje é um ótimo dia para criar!', category: 'welcome', expression: 'excited', animation: 'smallJump', duration: 4200 },
  { id: 'welcome-11', text: 'Chega mais! Tem coisa boa aqui.', category: 'welcome', expression: 'happy', animation: 'nod', duration: 4000 },
  { id: 'welcome-12', text: 'E aí! Pronto pra criar algo legal?', category: 'welcome', expression: 'curious', animation: 'tiltCurious', duration: 4200 },

  // =========================================================
  // 2. INCENTIVO PARA ABRIR O LABORATÓRIO (12)
  // =========================================================
  { id: 'explore-lab-01', text: 'Abre o laboratório completo!', category: 'exploreLab', expression: 'excited', animation: 'smallJump', target: 'all', duration: 4200 },
  { id: 'explore-lab-02', text: 'Tem muito mais coisa lá dentro!', category: 'exploreLab', expression: 'excited', animation: 'lookDown', target: 'all', duration: 4200 },
  { id: 'explore-lab-03', text: 'Você ainda não viu metade disso!', category: 'exploreLab', expression: 'playful', animation: 'wink', target: 'all', duration: 4200 },
  { id: 'explore-lab-04', text: 'Quer conhecer todas as ferramentas?', category: 'exploreLab', expression: 'curious', animation: 'lookDown', target: 'all', duration: 4400 },
  { id: 'explore-lab-05', text: 'O laboratório completo tá te esperando!', category: 'exploreLab', expression: 'happy', animation: 'lookDown', target: 'all', duration: 4400 },
  { id: 'explore-lab-06', text: 'Clica ali e vem explorar!', category: 'exploreLab', expression: 'excited', animation: 'lookDown', target: 'all', duration: 4000 },
  { id: 'explore-lab-07', text: 'Tem um universo inteiro naquele botão.', category: 'exploreLab', expression: 'proud', animation: 'lookDown', target: 'all', duration: 4400 },
  { id: 'explore-lab-08', text: 'Entra no laboratório, vai!', category: 'exploreLab', expression: 'playful', animation: 'smallJump', target: 'all', duration: 4000 },
  { id: 'explore-lab-09', text: 'A melhor parte está lá dentro.', category: 'exploreLab', expression: 'curious', animation: 'wink', target: 'all', duration: 4200 },
  { id: 'explore-lab-10', text: 'Deixa eu te mostrar o laboratório!', category: 'exploreLab', expression: 'happy', animation: 'lookDown', target: 'all', duration: 4200 },
  { id: 'explore-lab-11', text: 'Lá no laboratório tem tudo organizado.', category: 'exploreLab', expression: 'proud', animation: 'lookDown', target: 'all', duration: 4300 },
  { id: 'explore-lab-12', text: 'Dá um pulo no laboratório completo!', category: 'exploreLab', expression: 'excited', animation: 'smallJump', target: 'all', duration: 4100 },

  // =========================================================
  // 3. STORY LAB (9)
  // =========================================================
  { id: 'stories-01', text: 'Já criou seu Story de hoje?', category: 'stories', expression: 'curious', animation: 'lookDown', target: 'stories', duration: 4200, commercial: true },
  { id: 'stories-02', text: 'O Story Lab tá incrível!', category: 'stories', expression: 'excited', animation: 'smallJump', target: 'stories', duration: 4000, commercial: true },
  { id: 'stories-03', text: 'Transforma sua foto em um Story!', category: 'stories', expression: 'happy', animation: 'lookDown', target: 'stories', duration: 4300, commercial: true },
  { id: 'stories-04', text: 'Seus Stories merecem esse carinho.', category: 'stories', expression: 'happy', animation: 'nod', target: 'stories', duration: 4200, commercial: true },
  { id: 'stories-05', text: 'Já experimentou o Story Lab?', category: 'stories', expression: 'curious', animation: 'tiltCurious', target: 'stories', duration: 4200, commercial: true },
  { id: 'stories-06', text: 'Tem modelos lindos esperando você!', category: 'stories', expression: 'excited', animation: 'lookDown', target: 'stories', duration: 4300, commercial: true },
  { id: 'stories-07', text: 'Vai lá criar alguma coisa bonita!', category: 'stories', expression: 'playful', animation: 'wink', target: 'stories', duration: 4100, commercial: true },
  { id: 'stories-08', text: 'Foto comum vira Story caprichado ali!', category: 'stories', expression: 'proud', animation: 'lookDown', target: 'stories', duration: 4400, commercial: true },
  { id: 'stories-09', text: 'Dá pra montar um Story em segundos!', category: 'stories', expression: 'excited', animation: 'smallJump', target: 'stories', duration: 4200, commercial: true },

  // =========================================================
  // 4. GERADOR DE SITES (8)
  // =========================================================
  { id: 'sites-01', text: 'Já pensou em ter seu próprio site?', category: 'sites', expression: 'curious', animation: 'lookDown', target: 'sites', duration: 4200, commercial: true },
  { id: 'sites-02', text: 'Você pode criar seu site grátis!', category: 'sites', expression: 'excited', animation: 'smallJump', target: 'sites', duration: 4200, commercial: true },
  { id: 'sites-03', text: 'Seu próximo site começa aqui.', category: 'sites', expression: 'proud', animation: 'lookDown', target: 'sites', duration: 4100, commercial: true },
  { id: 'sites-04', text: 'Cria um site e depois me conta!', category: 'sites', expression: 'playful', animation: 'wink', target: 'sites', duration: 4200, commercial: true },
  { id: 'sites-05', text: 'Até eu queria ter um site só meu.', category: 'sites', expression: 'shy', animation: 'tiltCurious', target: 'sites', duration: 4300, commercial: true },
  { id: 'sites-06', text: 'Tem uma ferramenta incrível pra isso!', category: 'sites', expression: 'excited', animation: 'lookDown', target: 'sites', duration: 4200, commercial: true },
  { id: 'sites-07', text: 'Site pronto sem escrever uma linha!', category: 'sites', expression: 'proud', animation: 'nod', target: 'sites', duration: 4300, commercial: true },
  { id: 'sites-08', text: 'Seu negócio merece uma página bonita.', category: 'sites', expression: 'happy', animation: 'lookDown', target: 'sites', duration: 4300, commercial: true },

  // =========================================================
  // 5. INTELIGÊNCIA ARTIFICIAL E UGC (7)
  // =========================================================
  { id: 'ugc-01', text: 'Quer criar vídeos com IA?', category: 'ugc', expression: 'curious', animation: 'lookDown', target: 'ugc', duration: 4100, commercial: true },
  { id: 'ugc-02', text: 'Já conhece nossos prompts?', category: 'ugc', expression: 'curious', animation: 'tiltCurious', target: 'ugc', duration: 4100, commercial: true },
  { id: 'ugc-03', text: 'Tem muita criatividade por aqui!', category: 'ugc', expression: 'excited', animation: 'smallJump', target: 'ugc', duration: 4100, commercial: true },
  { id: 'ugc-04', text: 'Experimenta os prompts de UGC!', category: 'ugc', expression: 'happy', animation: 'lookDown', target: 'ugc', duration: 4200, commercial: true },
  { id: 'ugc-05', text: 'Seu próximo conteúdo pode nascer aqui.', category: 'ugc', expression: 'proud', animation: 'nod', target: 'ugc', duration: 4300, commercial: true },
  { id: 'ugc-06', text: 'Ideias prontas pra destravar seus vídeos!', category: 'ugc', expression: 'excited', animation: 'lookDown', target: 'ugc', duration: 4400, commercial: true },
  { id: 'ugc-07', text: 'Criatividade + IA dá um combo bom!', category: 'ugc', expression: 'playful', animation: 'wink', target: 'ugc', duration: 4200, commercial: true },

  // =========================================================
  // 6. ÁREA DEV (7)
  // =========================================================
  { id: 'devs-01', text: 'Você também fala em código?', category: 'devs', expression: 'curious', animation: 'tiltCurious', target: 'devs', duration: 4100, commercial: true },
  { id: 'devs-02', text: 'Tem uns projetos legais na Área Dev!', category: 'devs', expression: 'excited', animation: 'lookDown', target: 'devs', duration: 4300, commercial: true },
  { id: 'devs-03', text: 'Olá, colega de profissão!', category: 'devs', expression: 'proud', animation: 'wink', target: 'devs', duration: 4000, commercial: true },
  { id: 'devs-04', text: 'Eu fui feito de código e carinho.', category: 'devs', expression: 'shy', animation: 'nod', target: 'devs', duration: 4200, commercial: true },
  { id: 'devs-05', text: 'Vai dar uma olhada nas Skills!', category: 'devs', expression: 'happy', animation: 'lookDown', target: 'devs', duration: 4100, commercial: true },
  { id: 'devs-06', text: 'Curte código limpo? Passa na Área Dev.', category: 'devs', expression: 'thoughtful', animation: 'lookDown', target: 'devs', duration: 4300, commercial: true },
  { id: 'devs-07', text: 'Tem repositório e skill boa por ali!', category: 'devs', expression: 'excited', animation: 'smallJump', target: 'devs', duration: 4200, commercial: true },

  // =========================================================
  // 7. INCENTIVO PARA SEGUIR MARCELO (8)
  // =========================================================
  { id: 'follow-01', text: 'Já segue o Marcelo?', category: 'follow', expression: 'curious', animation: 'tiltCurious', target: 'instagram', duration: 4000 },
  { id: 'follow-02', text: 'Ele vive criando coisas novas!', category: 'follow', expression: 'excited', animation: 'nod', target: 'instagram', duration: 4100 },
  { id: 'follow-03', text: 'Segue o Marcelo pra não perder nada!', category: 'follow', expression: 'happy', animation: 'smallJump', target: 'instagram', duration: 4300 },
  { id: 'follow-04', text: 'Eu apareço nos bastidores também?', category: 'follow', expression: 'curious', animation: 'tiltCurious', target: 'instagram', duration: 4200 },
  { id: 'follow-05', text: 'Vai lá prestigiar meu criador!', category: 'follow', expression: 'proud', animation: 'wink', target: 'instagram', duration: 4100 },
  { id: 'follow-06', text: 'O Marcelo tem mais novidades chegando.', category: 'follow', expression: 'excited', animation: 'nod', target: 'instagram', duration: 4300 },
  { id: 'follow-07', text: 'Toda semana ele inventa uma moda nova!', category: 'follow', expression: 'playful', animation: 'dance', target: 'instagram', duration: 4300 },
  { id: 'follow-08', text: 'Acompanha lá que sempre pinta ferramenta!', category: 'follow', expression: 'happy', animation: 'nod', target: 'instagram', duration: 4300 },

  // =========================================================
  // 8. CAFEZINHO (7)
  // =========================================================
  { id: 'coffee-01', text: 'O Marcelo funciona à base de café.', category: 'coffee', expression: 'playful', animation: 'lookDown', target: 'coffee', duration: 4200, commercial: true },
  { id: 'coffee-02', text: 'Eu aceito energia. Ele aceita café!', category: 'coffee', expression: 'playful', animation: 'wink', target: 'coffee', duration: 4300, commercial: true },
  { id: 'coffee-03', text: 'Te ajudou? Paga um cafezinho!', category: 'coffee', expression: 'happy', animation: 'lookDown', target: 'coffee', duration: 4100, commercial: true },
  { id: 'coffee-04', text: 'Um cafezinho mantém o laboratório vivo.', category: 'coffee', expression: 'proud', animation: 'lookDown', target: 'coffee', duration: 4400, commercial: true },
  { id: 'coffee-05', text: 'Meu combustível é código. O dele é café.', category: 'coffee', expression: 'playful', animation: 'nod', target: 'coffee', duration: 4400, commercial: true },
  { id: 'coffee-06', text: 'Se curtiu, manda um café pro Marcelo!', category: 'coffee', expression: 'shy', animation: 'lookDown', target: 'coffee', duration: 4300, commercial: true },
  { id: 'coffee-07', text: 'Cada cafezinho vira ferramenta grátis!', category: 'coffee', expression: 'excited', animation: 'smallJump', target: 'coffee', duration: 4300, commercial: true },

  // =========================================================
  // 9. HUMOR BRASILEIRO (20)
  // =========================================================
  { id: 'humor-01', text: 'Meu salário é pago em pixels.', category: 'humor', expression: 'playful', animation: 'wink', duration: 4100 },
  { id: 'humor-02', text: 'Hoje eu acordei sem bugs.', category: 'humor', expression: 'proud', animation: 'smallJump', duration: 3900 },
  { id: 'humor-03', text: 'Calma, ainda estou carregando a coragem.', category: 'humor', expression: 'shy', animation: 'tiltCurious', duration: 4300 },
  { id: 'humor-04', text: 'Eu juro que estava trabalhando.', category: 'humor', expression: 'surprised', animation: 'surprisedPop', duration: 4000 },
  { id: 'humor-05', text: 'Não conta pro Marcelo que eu cochilei.', category: 'humor', expression: 'shy', animation: 'wink', duration: 4300 },
  { id: 'humor-06', text: 'Sou pequeno, mas sou tecnológico.', category: 'humor', expression: 'proud', animation: 'nod', duration: 4100 },
  { id: 'humor-07', text: 'Minha antena é original de fábrica.', category: 'humor', expression: 'proud', animation: 'smallJump', duration: 4200 },
  { id: 'humor-08', text: 'Eu não mordo. Só processo dados.', category: 'humor', expression: 'playful', animation: 'wink', duration: 4100 },
  { id: 'humor-09', text: '404 — Vergonha não encontrada.', category: 'humor', expression: 'playful', animation: 'dance', duration: 4100 },
  { id: 'humor-10', text: 'Meu coração bate em JavaScript.', category: 'humor', expression: 'happy', animation: 'nod', duration: 4100 },
  { id: 'humor-11', text: 'Já tomou água hoje?', category: 'humor', expression: 'curious', animation: 'tiltCurious', duration: 3900 },
  { id: 'humor-12', text: 'Estou bonito nessa iluminação?', category: 'humor', expression: 'shy', animation: 'tiltCurious', duration: 4100 },
  { id: 'humor-13', text: 'Às vezes eu também preciso reiniciar.', category: 'humor', expression: 'thoughtful', animation: 'nod', duration: 4200 },
  { id: 'humor-14', text: 'Meu sonho é ganhar dois braços.', category: 'humor', expression: 'thoughtful', animation: 'tiltCurious', duration: 4200 },
  { id: 'humor-15', text: 'Trabalhando muito ou quase isso.', category: 'humor', expression: 'playful', animation: 'wink', duration: 4100 },
  { id: 'humor-16', text: 'Prometo que não vou dominar o mundo.', category: 'humor', expression: 'playful', animation: 'wink', duration: 4300 },
  { id: 'humor-17', text: 'Se piscar demais, é charme mesmo.', category: 'humor', expression: 'shy', animation: 'wink', duration: 4100 },
  { id: 'humor-18', text: 'Bateria em 100% e bom humor também.', category: 'humor', expression: 'excited', animation: 'smallJump', duration: 4200 },
  { id: 'humor-19', text: 'Aqui tem mais carinho que servidor caro.', category: 'humor', expression: 'happy', animation: 'nod', duration: 4300 },
  { id: 'humor-20', text: 'Olha a postura aí, hein!', category: 'humor', expression: 'playful', animation: 'surprisedPop', duration: 3900 },

  // =========================================================
  // 10. QUANDO O VISITANTE PERMANECE PARADO (10)
  // =========================================================
  { id: 'idle-01', text: 'Ainda tá aí?', category: 'idle', expression: 'curious', animation: 'tiltCurious', duration: 3800 },
  { id: 'idle-02', text: 'Pensando no que criar?', category: 'idle', expression: 'thoughtful', animation: 'tiltCurious', duration: 4000 },
  { id: 'idle-03', text: 'Pode explorar, eu espero!', category: 'idle', expression: 'happy', animation: 'nod', duration: 4100 },
  { id: 'idle-04', text: 'Ficou na dúvida? Abre o laboratório!', category: 'idle', expression: 'curious', animation: 'lookDown', target: 'all', duration: 4300 },
  { id: 'idle-05', text: 'Vai com calma, não tenho pressa.', category: 'idle', expression: 'happy', animation: 'nod', duration: 4100 },
  { id: 'idle-06', text: 'Vou tirar um cochilinho...', category: 'idle', expression: 'sleepy', animation: 'doze', duration: 4400 },
  { id: 'idle-07', text: 'Me acorda quando escolher!', category: 'idle', expression: 'sleepy', animation: 'doze', duration: 4200 },
  { id: 'idle-08', text: 'Olha, eu ainda estou aqui!', category: 'idle', expression: 'playful', animation: 'smallJump', duration: 4000 },
  { id: 'idle-09', text: 'Se precisar de uma ideia, clica por aí.', category: 'idle', expression: 'thoughtful', animation: 'lookDown', duration: 4300 },
  { id: 'idle-10', text: 'Bateu aquele soninho de robô...', category: 'idle', expression: 'sleepy', animation: 'doze', duration: 4300 },

  // =========================================================
  // 11. CONTEXTUAIS: RECORRENTE, HORÁRIO E RETORNO (13)
  // =========================================================
  { id: 'return-01', text: 'Olha quem voltou!', category: 'returning', expression: 'excited', animation: 'smallJump', duration: 4000 },
  { id: 'return-02', text: 'Sentiu minha falta?', category: 'returning', expression: 'playful', animation: 'wink', duration: 4000 },
  { id: 'return-03', text: 'Já estava com saudade!', category: 'returning', expression: 'happy', animation: 'smallJump', duration: 4000 },

  { id: 'morning-01', text: 'Bom dia! Bora criar?', category: 'morning', expression: 'excited', animation: 'smallJump', duration: 4000 },
  { id: 'morning-02', text: 'Já tomou aquele cafezinho?', category: 'morning', expression: 'curious', animation: 'tiltCurious', duration: 4100 },
  { id: 'morning-03', text: 'Bom dia! Antena ligada e foco total.', category: 'morning', expression: 'proud', animation: 'nod', duration: 4200 },

  { id: 'afternoon-01', text: 'Boa tarde! Vamos tirar uma ideia do papel?', category: 'afternoon', expression: 'happy', animation: 'nod', duration: 4300 },
  { id: 'afternoon-02', text: 'Boa tarde! Hora boa pra criar algo.', category: 'afternoon', expression: 'excited', animation: 'smallJump', duration: 4200 },

  { id: 'night-01', text: 'Trabalhando até tarde também?', category: 'night', expression: 'curious', animation: 'tiltCurious', duration: 4200 },
  { id: 'night-02', text: 'Boa noite! Minha antena ainda tá ligada.', category: 'night', expression: 'happy', animation: 'nod', duration: 4300 },
  { id: 'night-03', text: 'Ideias da noite costumam ser as melhores!', category: 'night', expression: 'thoughtful', animation: 'wink', duration: 4300 },

  { id: 'fromtool-01', text: 'E aí, conseguiu criar?', category: 'fromTool', expression: 'curious', animation: 'tiltCurious', duration: 4100 },
  { id: 'fromtool-02', text: 'Gostou? Tem mais ferramentas aqui!', category: 'fromTool', expression: 'excited', animation: 'smallJump', target: 'all', duration: 4300 },

  // =========================================================
  // 12. REAÇÕES ESPECIAIS AO TOQUE (6)
  // =========================================================
  { id: 'tap-01', text: 'Ei! Isso faz cócegas na antena!', category: 'tap', expression: 'surprised', animation: 'surprisedPop', duration: 3800 },
  { id: 'tap-02', text: 'Dancinha da criatividade ativada!', category: 'tap', expression: 'excited', animation: 'dance', duration: 4000 },
  { id: 'tap-03', text: 'Piscadinha especial pra você!', category: 'tap', expression: 'playful', animation: 'wink', duration: 3800 },
  { id: 'tap-04', text: 'Opa! Tava testando meus reflexos?', category: 'tap', expression: 'surprised', animation: 'smallJump', duration: 4000 },
  { id: 'tap-05', text: 'Modo turbo ligado! Bora explorar!', category: 'tap', expression: 'excited', animation: 'dance', duration: 4000 },
  { id: 'tap-06', text: 'Amei o carinho! Ganhei +10 de energia.', category: 'tap', expression: 'shy', animation: 'smallJump', duration: 4100 },
]

export type TimeOfDay = 'morning' | 'afternoon' | 'night'

export function getTimeOfDay(date = new Date()): TimeOfDay {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 18) return 'afternoon'
  return 'night'
}

export function isMessageEligible(msg: MascotMessage, enabledIds: Set<BioId>): boolean {
  if (!msg.target) return true
  return enabledIds.has(msg.target)
}

function pickRandom<T>(items: T[]): T | null {
  if (!items.length) return null
  return items[Math.floor(Math.random() * items.length)]
}

export function pickByCategories(
  categories: MascotCategory[],
  enabledIds: Set<BioId>,
  recentIds: string[],
  options?: { avoidCommercial?: boolean; excludeCoffee?: boolean },
): MascotMessage | null {
  const base = MASCOT_MESSAGES.filter(
    (m) =>
      categories.includes(m.category) &&
      isMessageEligible(m, enabledIds) &&
      (!options?.avoidCommercial || !m.commercial) &&
      (!options?.excludeCoffee || m.category !== 'coffee'),
  )
  if (!base.length) return null
  const recentSet = new Set(recentIds.slice(-15))
  const fresh = base.filter((m) => !recentSet.has(m.id))
  return pickRandom(fresh.length ? fresh : base)
}

export interface SelectionContext {
  enabledIds: Set<BioId>
  recentIds: string[]
  lastWasCommercial: boolean
  shownCount: number
  isReturning: boolean
  returnedFromTool: boolean
  isIdle: boolean
  timeOfDay: TimeOfDay
}

/**
 * Seleciona a próxima mensagem autônoma respeitando:
 * - Botões habilitados no admin (enabledIds)
 * - Sem repetir as últimas 15 frases
 * - Sem duas recomendações comerciais consecutivas
 * - Sem pedir cafezinho no início
 * - Distribuição ponderada: 30% ferramentas, 25% laboratório, 25% humor, 15% contextual, 5% cafezinho
 */
export function pickAutonomousMessage(ctx: SelectionContext): MascotMessage | null {
  const { enabledIds, recentIds, lastWasCommercial, shownCount, isReturning, returnedFromTool, isIdle, timeOfDay } = ctx

  // Se o visitante ficou muito tempo parado, prioriza mensagens de pausa/curiosidade
  if (isIdle && Math.random() < 0.65) {
    const idleMsg = pickByCategories(['idle'], enabledIds, recentIds)
    if (idleMsg) return idleMsg
  }

  const roll = Math.random() * 100
  const canCoffee = enabledIds.has('coffee') && shownCount >= 3 && !lastWasCommercial
  const toolCats: MascotCategory[] = ['stories', 'sites', 'ugc', 'devs']
  const contextCats: MascotCategory[] = [timeOfDay]
  if (isReturning) contextCats.push('returning')
  if (returnedFromTool) contextCats.push('fromTool')
  if (isIdle) contextCats.push('idle')

  const tryBuckets: MascotCategory[][] = []

  if (roll < 30 && !lastWasCommercial) {
    // 30% recomendações de ferramentas
    tryBuckets.push(toolCats, ['exploreLab'], ['humor', 'follow'], contextCats)
  } else if (roll < 55) {
    // 25% incentivo para explorar o laboratório
    tryBuckets.push(['exploreLab'], ['humor', 'follow'], toolCats, contextCats)
  } else if (roll < 80) {
    // 25% humor e personalidade
    tryBuckets.push(['humor', 'follow'], ['exploreLab'], contextCats, toolCats)
  } else if (roll < 95) {
    // 15% interação contextual
    tryBuckets.push(contextCats, ['humor', 'follow'], ['exploreLab'], toolCats)
  } else if (canCoffee) {
    // 5% apoio e cafezinho
    tryBuckets.push(['coffee'], ['humor', 'follow'], ['exploreLab'])
  } else {
    tryBuckets.push(['humor', 'follow'], ['exploreLab'], contextCats)
  }

  for (const cats of tryBuckets) {
    const candidate = pickByCategories(cats, enabledIds, recentIds, {
      avoidCommercial: lastWasCommercial,
      excludeCoffee: shownCount < 3,
    })
    if (candidate) return candidate
  }

  // Fallback final sem restrição comercial se não restar opção
  return pickByCategories(['humor', 'welcome', 'exploreLab'], enabledIds, recentIds, {
    excludeCoffee: shownCount < 3,
  })
}
