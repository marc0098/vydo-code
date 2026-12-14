export function generate(kind, values) {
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
  throw new Error('Ferramenta desconhecida')
}

export function drawPoster(ctx, slides, slide, story, style) {
  const height = story ? 1920 : 1350
  const light = style === 'Limão'
  ctx.fillStyle = light ? '#d4fc45' : style === 'Grafite' ? '#111318' : '#5343db'
  ctx.fillRect(0, 0, 1080, height)
  ctx.fillStyle = light ? '#111318' : '#d4fc45'
  const top = story ? 280 : 95
  ctx.font = 'bold 44px monospace'
  ctx.fillText('</>  ' + (slide + 1) + ' / ' + slides.length, 80, top + 50)
  ctx.fillRect(80, top + 95, 920, 5)
  ctx.fillRect(80, height - top - 100, 920, 5)
  ctx.font = 'bold 36px Arial'
  ctx.fillText('Vydo Code Lab   ·   @marcelo.vydo', 80, height - top - 20)
  ctx.fillStyle = light ? '#111318' : 'white'
  let lines = [],
    size = 108
  for (; size >= 20; size -= 2) {
    ctx.font = 'bold ' + size + 'px Arial'
    lines = []
    for (const para of slides[slide].split('\n')) {
      let current = ''
      for (const word of para.split(/\s+/)) {
        if (ctx.measureText(current + ' ' + word).width > 910 && current) {
          lines.push(current)
          current = ''
        }
        current += (current ? ' ' : '') + word
      }
      lines.push(current)
    }
    if (
      lines.length * size * 1.18 < height - 2 * top - 290 &&
      lines.every((x) => ctx.measureText(x).width <= 910)
    )
      break
  }
  ctx.textBaseline = 'middle'
  lines.forEach((line, i) => {
    ctx.fillText(line, 80, height / 2 + (i - (lines.length - 1) / 2) * size * 1.18, 920)
  })
  ctx.textBaseline = 'alphabetic'
}
