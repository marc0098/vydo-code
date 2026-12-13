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

export function generate(kind: Kind, values: string[]) {
  const [a, b, c] = values.map((x) => x.trim())
  switch (kind) {
    case 'bio-para-instagram':
      return [
        a + '\n' + b + '\n' + c,
        a + ' • ' + b + '\n→ ' + c,
        'Oi! ' + a + ' aqui.\n' + b + '\n' + c,
      ]
    case 'ganchos-para-reels':
      return [
        'Quer ' + c + '? Vamos testar um truque de ' + a + ' em tempo real.',
        'Se eu voltasse ao meu primeiro dia com ' + a + ', começaria por aqui.',
        'Um erro comum entre ' + b + ' pode estar te impedindo de ' + c + '.',
        'Antes de gastar dinheiro com ' + a + ', faça este teste.',
        'Qual destas duas opções funciona melhor para ' + c + '? Compare comigo até o final.',
      ]
    case 'prompts-fotos-profissionais':
      return [
        'Crie um retrato editorial para ' +
          c +
          '. Pessoa retratada: ' +
          a +
          '. Ambiente: ' +
          b +
          '. Enquadramento vertical 4:5, do peito para cima, câmera à altura dos olhos, lente de 85 mm, fundo levemente desfocado. Luz lateral difusa de janela com rebatedor branco. Preserve textura da pele e cores naturais, sem letras, marcas ou filtros de beleza.',
        'Fotografia documental para ' +
          c +
          ' com ' +
          a +
          ' em ' +
          b +
          '. Plano médio com lente de 35 mm, ambiente reconhecível, luz da manhã e sombras suaves. Capture um momento espontâneo de trabalho, sem pose rígida. Componha em 16:9, pessoa à direita, espaço livre à esquerda para diagramação. Sem texto ou logotipos.',
      ]
    case 'criador-de-carrosseis':
      return [
        a,
        ...b
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean),
        c,
      ]
    case 'planejador-de-conteudo': {
      const formats = ['Reel', 'Carrossel', 'Stories', 'Post', 'Reel', 'Stories']
      const topics = [
        'Apresente a maior dúvida de ' + b + ' sobre ' + a,
        'Liste os materiais essenciais para começar com ' + a,
        'Faça uma enquete sobre o que impede o público de ' + c,
        'Conte como entrou no universo de ' + a,
        'Mostre um erro de iniciante e a correção em tempo real',
        'Abra uma caixa de perguntas sobre ' + a,
        'Responda à pergunta mais recorrente com uma demonstração',
        'Monte um checklist para ' + c,
        'Mostre duas alternativas e peça um voto',
        'Explique um termo técnico de ' + a + ' em linguagem simples',
        'Compare dois métodos para ' + c + ' usando o mesmo exemplo',
        'Mostre a preparação de uma tarefa do dia',
        'Teste um mito de ' + a + ' diante da câmera',
        'Divida uma tarefa difícil em três etapas',
        'Pergunte qual etapa merece um tutorial detalhado',
        'Compartilhe um aprendizado de uma tentativa que deu errado',
        'Ensine um atalho de ' + a + ' sem gastar dinheiro',
        'Proponha um desafio de 24 horas para ' + c,
        'Faça o desafio e mostre seu processo',
        'Organize referências úteis para ' + b,
        'Responda a uma objeção comum sobre ' + a,
        'Explique como avaliar o progresso ao tentar ' + c,
        'Mostre como adaptar sua técnica para pouco tempo disponível',
        'Convide o público a compartilhar uma dificuldade prática',
        'Grave uma solução para uma dificuldade recebida',
        'Compare custos e benefícios de duas opções de ' + a,
        'Faça um quiz de três perguntas sobre ' + a,
        'Explique as respostas do quiz com um exemplo concreto',
        'Resuma as três melhores dicas do mês para ' + c,
        'Peça a ' + b + ' que escolha o tema do próximo mês',
      ]
      return topics.map(
        (topic, i) => 'Dia ' + (i + 1) + ' · ' + formats[i % 6] + ' — ' + topic + '.',
      )
    }
  }
}
