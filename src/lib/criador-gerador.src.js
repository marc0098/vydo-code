(() => {
  const raiz = new URL(document.currentScript?.dataset.raiz || '../', document.currentScript.src);
  const form = document.getElementById('form-editor');
  const frame = document.getElementById('site-preview');
  const estado = document.getElementById('estado');
  if (window.parent !== window) {
    const interno = window.frameElement && location.href === 'about:srcdoc' && !document.currentScript.dataset.raiz;
    const notificarAltura = () => {
      if (interno) {
        window.frameElement.style.height = Math.min(50000, Math.ceil(document.body.offsetHeight)) + 'px';
        return;
      }
      window.parent.postMessage({
      tipo: 'rito-gerador-altura',
      altura: document.documentElement.scrollHeight,
    }, '*');
    };
    if ('ResizeObserver' in window) new ResizeObserver(notificarAltura).observe(interno ? document.body : document.documentElement);
    addEventListener('load', notificarAltura, { once: true });
    document.addEventListener('input', notificarAltura);
    document.addEventListener('change', notificarAltura);
  }
  const customFotos = new Map();
  const destaquesIniciais = [
    { titulo: '', descricao: '', itens: [], preco: null },
    { titulo: '', descricao: '', itens: [], preco: null },
    { titulo: '', descricao: '', itens: [], preco: null },
    { titulo: '', descricao: '', itens: [], preco: null },
  ];
  const duvidasIniciais = [
    { pergunta: '', resposta: '' },
    { pergunta: '', resposta: '' },
    { pergunta: '', resposta: '' },
  ];
  const etapasIniciais = [
    { titulo: '', descricao: '', itens: [] },
    { titulo: '', descricao: '', itens: [] },
    { titulo: '', descricao: '', itens: [] },
  ];
  const fotos = [
    { slot: 'foto-1', nome: 'Foto principal do site', file: 'capa.svg', dica: 'Uma foto horizontal do seu produto, trabalho ou espaço.' },
    { slot: 'foto-1-celular', nome: 'Outra foto para celular', file: 'capa.svg', dica: 'Opcional: escolha uma foto vertical para celulares.' },
    { slot: 'foto-2', nome: 'Foto do primeiro item', file: 'forma-a.svg', dica: 'Mostra seu produto ou trabalho mais importante.' },
    { slot: 'foto-3', nome: 'Foto de outro item', file: 'forma-b.svg', dica: 'Mostra outro produto, serviço ou trabalho.' },
    { slot: 'foto-4', nome: 'Mais uma foto de item', file: 'forma-c.svg', dica: 'Mostra mais um produto, serviço ou trabalho.' },
    { slot: 'foto-5', nome: 'Foto sua ou da equipe', file: 'sobre.svg', dica: 'Pode ser você, sua equipe, seu espaço ou um produto.' },
    { slot: 'foto-6', nome: 'Foto de como funciona', file: 'etapa.svg', dica: 'Uma imagem do atendimento, produção ou entrega.' },
    { slot: 'foto-7', nome: 'Foto para outras partes do site', file: 'detalhe.svg', dica: 'Pode ser um detalhe do espaço ou do seu trabalho.' },
    { slot: 'foto-8', nome: 'Outra foto de item', file: 'forma-c.svg', dica: 'Mostra outro produto, serviço ou trabalho.' },
  ];
  const fotoBanco = (id) => `fotos/modelos/${id}.webp`;
  const modelos = {
    loja: {
      tipo: 'produto',
      objetivo: 'compra',
      capa: fotoBanco('photo-1627308594190-a057cd4bfac8'),
      dados: {
        escritorio: 'Fruta Roxa',
        categoria: 'Açaí e frutas',
        cidade: 'Belém',
        topoTitulo: 'Uma pausa\nbem roxa,\nbem gostosa',
        topoFrase: 'Açaí cremoso, fruta fresca e combinações feitas na hora para refrescar o seu dia.',
        ctaTexto: 'Montar meu pedido',
        ctaUrl: '#destaques',
        fato1Rotulo: 'Açaí batido',
        fato1Valor: 'Todos os dias',
        fato2Rotulo: 'Fruta fresca',
        fato2Valor: 'Escolhida na hora',
        fato3Rotulo: 'Entrega e retirada',
        fato3Valor: 'Peça pelo WhatsApp',
        destaquesTitulo: 'Escolha sua combinação',
        destaquesFrase: 'Açaí, cupuaçu e acompanhamentos do seu jeito. Monte o pedido e envie pelo WhatsApp.',
        sobreTitulo: 'Da floresta para a sua tigela',
        apresentacao: 'A Fruta Roxa celebra o açaí com a cremosidade certa e ingredientes frescos. Cada tigela é montada na hora, do jeito que você gosta — com fruta, crocância e um toque bem paraense.',
        responsavel: 'Equipe Fruta Roxa',
        etapasTitulo: 'Sua tigela, do seu jeito',
        etapasFrase: 'Escolha o tamanho, combine os acompanhamentos e receba tudo fresquinho.',
        contatoTitulo: 'Bateu vontade de açaí?',
        contatoFrase: 'Monte seu pedido e mande pelo WhatsApp. A gente combina entrega ou retirada.',
        cores: { papel: '#fff3f8', tinta: '#421540', cobre: '#c52d70' },
        visual: { hero: 'foto', destaques: 'foto' },
        destaques: [
          { titulo: 'Açaí da Casa', descricao: 'Açaí cremoso com banana, granola crocante e um fio de mel.', itens: ['300 ml', 'Açaí tradicional'], preco: 18 },
          { titulo: 'Roxo com Cupuaçu', descricao: 'Açaí e creme de cupuaçu juntos, com morango e granola.', itens: ['500 ml', 'Dois cremes'], preco: 27 },
          { titulo: 'Tigela Maré Alta', descricao: 'Açaí, banana, morango, kiwi, granola e leite em pó.', itens: ['700 ml', 'Frutas frescas'], preco: 34 },
          { titulo: 'Copo Refresco', descricao: 'Açaí batido com banana para levar e tomar bem gelado.', itens: ['400 ml', 'Pronto para levar'], preco: 22 },
        ],
        etapas: [
          { titulo: 'Escolha o tamanho e o sabor', descricao: 'Adicione suas tigelas e confira os acompanhamentos de cada uma.', itens: ['Açaí', 'Cupuaçu'] },
          { titulo: 'Mande o pedido', descricao: 'Confira os itens e envie a mensagem pronta pelo WhatsApp.', itens: ['Sem cadastro'] },
          { titulo: 'Receba bem geladinho', descricao: 'A gente confirma o pedido e combina entrega ou retirada.', itens: ['Feito na hora'] },
        ],
        duvidas: [
          { pergunta: 'Como faço meu pedido?', resposta: 'Escolha os sabores, confira as quantidades e envie pelo WhatsApp. A gente confirma tudo por lá.' },
          { pergunta: 'Posso trocar os acompanhamentos?', resposta: 'Pode! Escreva sua preferência no campo de observação antes de enviar o pedido.' },
          { pergunta: 'Vocês entregam?', resposta: 'Combinamos entrega ou retirada pelo WhatsApp. Consulte a disponibilidade para sua região.' },
        ],
        imagens: {
          'foto-1': fotoBanco('photo-1627308594190-a057cd4bfac8'),
          'foto-1-celular': fotoBanco('photo-1627308594190-a057cd4bfac8'),
          'foto-2': fotoBanco('photo-1654923064926-be7e64267a31'),
          'foto-3': fotoBanco('photo-1684403620650-81dc661a69db'),
          'foto-4': fotoBanco('photo-1627308594190-a057cd4bfac8'),
          'foto-5': fotoBanco('photo-1684403620650-81dc661a69db'),
          'foto-6': fotoBanco('photo-1654923064926-be7e64267a31'),
          'foto-7': fotoBanco('photo-1684403620650-81dc661a69db'),
          'foto-8': fotoBanco('photo-1654923064926-be7e64267a31'),
        },
      },
    },
    catalogo: {
      tipo: 'produto',
      objetivo: 'compra',
      capa: fotoBanco('photo-1568901346375-23c9450c58cd'),
      dados: {
        escritorio: 'Brasa de Rua',
        categoria: 'Hambúrgueria',
        cidade: 'São Paulo',
        topoTitulo: 'Fogo alto.\nPão macio.\nSem frescura.',
        topoFrase: 'Hambúrguer artesanal, queijo derretido e molho da casa. Escolha o seu e peça pelo WhatsApp.',
        ctaTexto: 'Ver o cardápio',
        ctaUrl: '#destaques',
        fato1Rotulo: 'Na chapa',
        fato1Valor: 'Feito na hora',
        fato2Rotulo: 'Carne',
        fato2Valor: '100% artesanal',
        fato3Rotulo: 'Peça e retire',
        fato3Valor: 'Pelo WhatsApp',
        destaquesTitulo: 'Cardápio da casa',
        destaquesFrase: 'Escolha seu lanche, ajuste a quantidade e mande o pedido direto para a chapa.',
        sobreTitulo: 'A chapa acesa é o nosso lugar',
        apresentacao: 'A Brasa de Rua começou com uma chapa, pão fresquinho e vontade de fazer um hambúrguer sem atalhos. A carne é preparada na casa, o molho é nosso e cada pedido sai quentinho.',
        responsavel: 'Equipe Brasa de Rua',
        etapasTitulo: 'Da chapa até você',
        etapasFrase: 'Escolha seu lanche e combine o melhor jeito de receber.',
        contatoTitulo: 'Partiu matar a fome?',
        contatoFrase: 'Mande seu pedido pelo WhatsApp. A gente confirma o preparo e combina a entrega.',
        cores: { papel: '#211812', tinta: '#fff1d5', cobre: '#e5a331' },
        visual: { hero: 'foto', destaques: 'foto' },
        destaques: [
          { titulo: 'Brasa Clássico', descricao: 'Carne na chapa, queijo derretido, picles e molho da casa.', itens: ['Pão brioche', '150 g'], preco: 32 },
          { titulo: 'Duplo Cheddar', descricao: 'Dois discos de carne, cheddar cremoso e cebola tostada.', itens: ['Pão brioche', '2 carnes'], preco: 42 },
          { titulo: 'Crocante da Rua', descricao: 'Frango crocante, salada fresca e maionese de páprica.', itens: ['Frango empanado', 'Molho da casa'], preco: 36 },
          { titulo: 'Batata com páprica', descricao: 'Batatas douradas, tempero da casa e maionese para acompanhar.', itens: ['Porção individual', 'Feita na hora'], preco: 18 },
        ],
        etapas: [
          { titulo: 'Escolha no cardápio', descricao: 'Adicione seus lanches e quantidades ao pedido.', itens: ['Hambúrgueres', 'Acompanhamentos'] },
          { titulo: 'Confirme pelo WhatsApp', descricao: 'Confira o pedido e mande a mensagem pronta para a equipe.', itens: ['Sem cadastro'] },
          { titulo: 'Receba quentinho', descricao: 'A gente confirma o tempo de preparo e combina entrega ou retirada.', itens: ['Feito na hora'] },
        ],
        duvidas: [
          { pergunta: 'Como faço o pedido?', resposta: 'Escolha os lanches, ajuste as quantidades e envie o pedido pelo WhatsApp. A equipe confirma por lá.' },
          { pergunta: 'Dá para pedir sem algum ingrediente?', resposta: 'Escreva sua observação no pedido. A equipe confirma o que é possível preparar.' },
          { pergunta: 'Posso retirar no local?', resposta: 'Sim. Combine a retirada ou consulte a entrega pelo WhatsApp.' },
        ],
        imagens: {
          'foto-1': fotoBanco('photo-1568901346375-23c9450c58cd'),
          'foto-1-celular': fotoBanco('photo-1568901346375-23c9450c58cd'),
          'foto-2': fotoBanco('photo-1571091718767-18b5b1457add'),
          'foto-3': fotoBanco('photo-1550547660-d9450f859349'),
          'foto-4': fotoBanco('photo-1603064752734-4c48eff53d05'),
          'foto-5': fotoBanco('photo-1550547660-d9450f859349'),
          'foto-6': fotoBanco('photo-1571091718767-18b5b1457add'),
          'foto-7': fotoBanco('photo-1603064752734-4c48eff53d05'),
          'foto-8': fotoBanco('photo-1550547660-d9450f859349'),
        },
      },
    },
    portfolio: {
      tipo: 'portfolio',
      objetivo: 'conhecer',
      capa: fotoBanco('photo-1626785774573-4b799315345d'),
      dados: {
        escritorio: 'Estúdio Aurora',
        categoria: 'Design e fotografia',
        cidade: 'Florianópolis',
        topoTitulo: 'Ideias que encontram\nsua forma',
        topoFrase: 'Um estúdio independente de design e imagem. Projetos construídos com curiosidade, intenção e atenção a cada detalhe.',
        ctaTexto: 'Vamos conversar',
        ctaUrl: '#contato',
        fato1Rotulo: 'Atuação',
        fato1Valor: 'Design independente',
        fato2Rotulo: 'Projetos',
        fato2Valor: 'Marcas e editoriais',
        fato3Rotulo: 'Atendimento',
        fato3Valor: 'Online e presencial',
        destaquesTitulo: 'Projetos selecionados',
        destaquesFrase: 'Uma seleção de ideias, imagens e identidades visuais feitas em parceria.',
        sobreTitulo: 'Criar junto muda tudo',
        apresentacao: 'O Estúdio Aurora trabalha com pessoas e marcas que valorizam ideias bem pensadas. Cada projeto começa com uma boa conversa e ganha forma em conjunto.',
        responsavel: 'Marina Costa, designer',
        etapasTitulo: 'Uma parceria do começo ao fim',
        etapasFrase: 'Cada projeto respeita seu ritmo e o que torna sua ideia especial.',
        contatoTitulo: 'Tem uma ideia em mente?',
        contatoFrase: 'Conte um pouco sobre o que você quer criar e vamos conversar.',
        cores: { papel: '#f0f4ff', tinta: '#192d5a', cobre: '#2459cc' },
        visual: { hero: 'foto', destaques: 'foto' },
        destaques: [
          { titulo: 'Identidade Raiz', descricao: 'Uma marca acolhedora para um pequeno café de bairro.', itens: ['Identidade visual', '2025'] },
          { titulo: 'Casa de Dentro', descricao: 'Fotografia e direção de arte para um espaço de arquitetura.', itens: ['Fotografia', '2024'] },
          { titulo: 'Caderno de Marés', descricao: 'Projeto editorial inspirado nas paisagens do litoral.', itens: ['Editorial', '2024'] },
          { titulo: 'Feira Feita à Mão', descricao: 'Sistema visual para celebrar quem cria com as próprias mãos.', itens: ['Campanha', '2023'] },
        ],
        etapas: [
          { titulo: 'A gente se conhece', descricao: 'Uma conversa para entender sua ideia, seu momento e seus objetivos.', itens: ['Sem compromisso'] },
          { titulo: 'Desenhamos o caminho', descricao: 'Organizamos referências e apresentamos uma proposta clara.', itens: ['Etapas combinadas'] },
          { titulo: 'Criamos em parceria', descricao: 'Você acompanha o processo e participa das decisões importantes.', itens: ['Troca próxima'] },
        ],
        duvidas: [
          { pergunta: 'Que tipo de projeto você aceita?', resposta: 'Identidade visual, fotografia, direção de arte e projetos editoriais. Conte sua ideia pelo WhatsApp.' },
          { pergunta: 'Você atende fora da cidade?', resposta: 'Sim. O estúdio atende online em todo o Brasil e presencialmente em Florianópolis.' },
          { pergunta: 'Como começo um projeto?', resposta: 'Mande uma mensagem com um resumo da ideia e a gente combina uma conversa.' },
        ],
        imagens: {
          'foto-1': fotoBanco('photo-1626785774573-4b799315345d'),
          'foto-1-celular': fotoBanco('photo-1626785774573-4b799315345d'),
          'foto-2': fotoBanco('photo-1497366216548-37526070297c'),
          'foto-3': fotoBanco('photo-1513364776144-60967b0f800f'),
          'foto-4': fotoBanco('photo-1531058020387-3be344556be6'),
          'foto-5': fotoBanco('photo-1497366811353-6870744d04b2'),
          'foto-6': fotoBanco('photo-1455390582262-044cdead277a'),
          'foto-7': fotoBanco('photo-1541961017774-22349e4a1262'),
          'foto-8': fotoBanco('photo-1513364776144-60967b0f800f'),
        },
      },
    },
    bio: {
      tipo: 'outro',
      objetivo: 'contato',
      capa: fotoBanco('photo-1534528741775-53994a69daeb'),
      dados: {
        escritorio: 'Lia Martins',
        categoria: 'Criadora de conteúdo',
        cidade: 'São Paulo',
        topoTitulo: 'Oi, eu sou a Lia',
        topoFrase: 'Compartilho ideias sobre criatividade, rotina e os projetos que me inspiram.',
        ctaTexto: '',
        ctaUrl: '',
        destaquesTitulo: '',
        destaquesFrase: '',
        sobreTitulo: '',
        apresentacao: '',
        contatoTitulo: '',
        contatoFrase: '',
        cores: { papel: '#fff0d5', tinta: '#2a1c17', cobre: '#bf3d29' },
        visual: { hero: 'foto', destaques: 'foto' },
        destaques: destaquesIniciais.map((item) => ({ ...item })),
        etapas: etapasIniciais.map((item) => ({ ...item })),
        duvidas: duvidasIniciais.map((item) => ({ ...item })),
        linksBio: [
          { titulo: 'Instagram', url: 'https://instagram.com/' },
          { titulo: 'Meus projetos', url: 'https://behance.net/' },
          { titulo: 'Vídeos', url: 'https://youtube.com/' },
          { titulo: 'Fale comigo', url: 'https://linkedin.com/' },
        ],
        imagens: {
          'foto-1': fotoBanco('photo-1534528741775-53994a69daeb'),
          'foto-1-celular': fotoBanco('photo-1534528741775-53994a69daeb'),
          'foto-5': fotoBanco('photo-1534528741775-53994a69daeb'),
        },
      },
    },
    institucional: {
      tipo: 'servico',
      objetivo: 'contato',
      capa: fotoBanco('photo-1765371513276-a74f1ecbcf7d'),
      dados: {
        escritorio: 'Viva Arquitetura',
        categoria: 'Arquitetura e interiores',
        cidade: 'Curitiba',
        topoTitulo: 'Espaços pensados\npara a vida real',
        topoFrase: 'Projetos de arquitetura e interiores que equilibram beleza, conforto e o jeito de viver de cada pessoa.',
        ctaTexto: 'Agendar uma conversa',
        ctaUrl: '#contato',
        fato1Rotulo: 'Projetos',
        fato1Valor: 'Residenciais e comerciais',
        fato2Rotulo: 'Atendimento',
        fato2Valor: 'Curitiba e região',
        fato3Rotulo: 'Primeiro passo',
        fato3Valor: 'Uma boa conversa',
        destaquesTitulo: 'Como podemos ajudar',
        destaquesFrase: 'Acompanhamento próximo, da primeira ideia até os últimos detalhes.',
        sobreTitulo: 'Um projeto com a sua história',
        apresentacao: 'A Viva Arquitetura acredita que bons espaços começam ouvindo quem vai viver neles. Cada escolha considera rotina, conforto e personalidade, com cuidado do primeiro desenho à entrega.',
        responsavel: 'Equipe Viva Arquitetura',
        etapasTitulo: 'Do primeiro encontro à entrega',
        etapasFrase: 'Você acompanha cada escolha com clareza e sabe o que acontece em cada etapa.',
        contatoTitulo: 'Vamos conversar sobre seu espaço?',
        contatoFrase: 'Conte o que você tem em mente. A primeira conversa é para entender suas necessidades.',
        cores: { papel: '#eff1eb', tinta: '#26332d', cobre: '#637b69' },
        visual: { hero: 'foto', destaques: 'foto' },
        destaques: [
          { titulo: 'Projeto residencial', descricao: 'Ambientes pensados para acompanhar seu dia a dia.', itens: ['Casas', 'Apartamentos'] },
          { titulo: 'Interiores', descricao: 'Cores, materiais e móveis que fazem o espaço parecer seu.', itens: ['Reforma', 'Decoração'] },
          { titulo: 'Espaços comerciais', descricao: 'Lugares que acolhem pessoas e mostram o valor do seu negócio.', itens: ['Lojas', 'Escritórios'] },
          { titulo: 'Acompanhamento de obra', descricao: 'Orientação em cada fase para manter o projeto no caminho certo.', itens: ['Planejamento', 'Visitas'] },
        ],
        etapas: [
          { titulo: 'Conte sua ideia', descricao: 'Entendemos como você usa o espaço, o que precisa e o que imagina.', itens: ['Primeira conversa'] },
          { titulo: 'Veja a proposta', descricao: 'Apresentamos o projeto, as etapas e os detalhes de investimento.', itens: ['Tudo explicado'] },
          { titulo: 'Acompanhe a mudança', descricao: 'Seguimos ao seu lado durante as escolhas e a execução.', itens: ['Próximos passos claros'] },
        ],
        duvidas: [
          { pergunta: 'Vocês atendem em outras cidades?', resposta: 'Atendemos Curitiba e região. Para outros locais, fale com a equipe e avaliamos juntos.' },
          { pergunta: 'Como funciona a primeira conversa?', resposta: 'É um momento para entender o espaço, suas prioridades e tirar dúvidas, sem compromisso.' },
          { pergunta: 'Vocês acompanham a obra?', resposta: 'O acompanhamento pode ser combinado de acordo com o projeto e suas necessidades.' },
        ],
        imagens: {
          'foto-1': fotoBanco('photo-1765371513276-a74f1ecbcf7d'),
          'foto-1-celular': fotoBanco('photo-1765371513276-a74f1ecbcf7d'),
          'foto-2': fotoBanco('photo-1724582586495-d050726cf354'),
          'foto-3': fotoBanco('photo-1497366216548-37526070297c'),
          'foto-4': fotoBanco('photo-1600210492486-724fe5c67fb0'),
          'foto-5': fotoBanco('photo-1497366811353-6870744d04b2'),
          'foto-6': fotoBanco('photo-1497366754035-f200968a6e72'),
          'foto-7': fotoBanco('photo-1600607687939-ce8a6c25118c'),
          'foto-8': fotoBanco('photo-1600210492486-724fe5c67fb0'),
        },
      },
    },
  };
  const valoresTexto = [
    'escritorio', 'categoria', 'cidade', 'whatsapp', 'telefoneExibicao', 'email',
    'enderecoLinha1', 'enderecoLinha2', 'horarioLinha1', 'horarioLinha2',
    'topoTitulo', 'topoFrase', 'ctaTexto', 'ctaUrl',
    'fato1Rotulo', 'fato1Valor', 'fato2Rotulo', 'fato2Valor', 'fato3Rotulo', 'fato3Valor',
    'destaquesTitulo', 'destaquesFrase', 'sobreTitulo', 'apresentacao', 'responsavel', 'sobreImagemAlt', 'destaqueSobre',
    'etapasTitulo', 'etapasFrase', 'contatoTitulo', 'contatoFrase',
  ];
  const padrao = {
    ...(window.RITO_LANDING || {}),
    ...Object.fromEntries(valoresTexto.map((campo) => [
      campo,
      window.RITO_LANDING?.[campo] || '',
    ])),
    telefoneLink: window.RITO_LANDING?.telefoneLink || '',
    cores: { papel: '#f2f1e9', tinta: '#172f30', cobre: '#356b5b' },
    visual: { hero: 'foto', destaques: 'foto' },
    destaques: destaquesIniciais,
    etapas: etapasIniciais,
    duvidas: duvidasIniciais,
  };
  let modeloAtual = 'loja';
  let houveEdicao = false;
  let inicializando = true;
  let objetivoEscolhido = false;
  let timerPreview;
  let templateHtml;
  let templateCss;

  function criarCampo(rotulo, nome, valor, opcoes = {}) {
    const tag = opcoes.longo ? 'textarea' : 'input';
    const controle = document.createElement(tag);
    controle.name = nome;
    if (tag === 'input') controle.type = opcoes.tipo || 'text';
    if (tag !== 'input' || controle.type === 'text') controle.maxLength = opcoes.max || 300;
    if (opcoes.min !== undefined) controle.min = String(opcoes.min);
    if (opcoes.step !== undefined) controle.step = String(opcoes.step);
    if (opcoes.longo) controle.rows = opcoes.linhas || 2;
    controle.value = valor || '';
    const label = document.createElement('label');
    label.className = 'campo';
    const texto = document.createElement('span');
    texto.textContent = rotulo;
    label.append(texto, controle);
    return label;
  }

  function preencherSubeditores(config) {
    const destaques = document.getElementById('campos-destaques');
    destaques.textContent = '';
    config.destaques.forEach((item, i) => {
      const bloco = document.createElement('div');
      bloco.className = 'area-editor';
      const titulo = document.createElement('span');
      titulo.className = 'subtitulo-campo';
      titulo.textContent = `ITEM ${i + 1}`;
      bloco.append(titulo, criarCampo('Nome do item', `destaque-titulo-${i}`, item.titulo, { max: 80 }));
      bloco.append(criarCampo('O que as pessoas precisam saber?', `destaque-descricao-${i}`, item.descricao, { longo: true, linhas: 2, max: 300 }));
      bloco.append(criarCampo('Quais detalhes vale destacar? Separe por vírgulas.', `destaque-itens-${i}`, item.itens.join(', '), { max: 180 }));
      const preco = criarCampo('Preço do produto', `destaque-preco-${i}`, item.preco, { tipo: 'number', min: 0.01, step: 0.01 });
      preco.dataset.catalogoPreco = '';
      preco.querySelector('input').placeholder = 'Ex.: 39,90';
      bloco.append(preco);
      destaques.append(bloco);
    });
    const blocosDestaque = [...destaques.querySelectorAll('.area-editor')];
    const outrosDestaques = document.createElement('details');
    outrosDestaques.className = 'itens-adicionais';
    outrosDestaques.dataset.itensAdicionais = '';
    const resumoDestaques = document.createElement('summary');
    resumoDestaques.textContent = 'Adicionar mais itens (opcional)';
    outrosDestaques.append(resumoDestaques, ...blocosDestaque.slice(1));
    outrosDestaques.open = config.destaques.slice(1).some((item) => item.titulo || item.descricao || item.preco);
    destaques.append(outrosDestaques);

    const etapas = document.getElementById('campos-etapas');
    etapas.textContent = '';
    config.etapas.forEach((etapa, i) => {
      const bloco = document.createElement('div');
      bloco.className = 'area-editor';
      const subtitulo = document.createElement('span');
      subtitulo.className = 'subtitulo-campo';
      subtitulo.textContent = `PASSO ${String(i + 1).padStart(2, '0')}`;
      bloco.append(subtitulo, criarCampo('O que acontece neste passo?', `etapa-titulo-${i}`, etapa.titulo, { max: 80 }));
      bloco.append(criarCampo('Como você explicaria este passo?', `etapa-descricao-${i}`, etapa.descricao, { longo: true, linhas: 2, max: 300 }));
      bloco.append(criarCampo('Há algum detalhe importante? Separe por vírgulas.', `etapa-itens-${i}`, etapa.itens.join(', '), { max: 180 }));
      etapas.append(bloco);
    });

    const duvidas = document.getElementById('campos-duvidas');
    duvidas.textContent = '';
    config.duvidas.slice(0, 3).forEach((duvida, i) => {
      const bloco = document.createElement('div');
      bloco.className = 'duvida-editor';
      const subtitulo = document.createElement('span');
      subtitulo.className = 'subtitulo-campo';
      subtitulo.textContent = `DÚVIDA ${String(i + 1).padStart(2, '0')}`;
      bloco.append(subtitulo, criarCampo('O que as pessoas costumam perguntar?', `duvida-pergunta-${i}`, duvida.pergunta, { max: 160 }));
      bloco.append(criarCampo('Como você responderia de forma simples?', `duvida-resposta-${i}`, duvida.resposta, { longo: true, linhas: 2, max: 800 }));
      duvidas.append(bloco);
    });

    const linksBio = document.getElementById('campos-links-bio');
    linksBio.textContent = '';
    (config.linksBio || []).forEach((link, i) => {
      const bloco = document.createElement('div');
      bloco.className = 'area-editor';
      const subtitulo = document.createElement('span');
      subtitulo.className = 'subtitulo-campo';
      subtitulo.textContent = `LINK ${i + 1}`;
      const titulo = criarCampo('Nome do link', `bio-link-titulo-${i}`, link.titulo, { max: 60 });
      const endereco = criarCampo('Endereço do link', `bio-link-url-${i}`, link.url, { max: 2048 });
      endereco.querySelector('input').type = 'url';
      endereco.querySelector('input').placeholder = 'https://';
      bloco.append(subtitulo, titulo, endereco);
      linksBio.append(bloco);
    });

    const depoimentosBox = document.getElementById('campos-depoimentos');
    if (depoimentosBox) {
      depoimentosBox.textContent = '';
      const listaDep = Array.isArray(config.depoimentos) ? config.depoimentos : [];
      Array.from({ length: 3 }, (_, i) => listaDep[i] || { texto: '', autor: '', detalhe: '' }).forEach((dep, i) => {
        const bloco = document.createElement('div');
        bloco.className = 'duvida-editor';
        const subtitulo = document.createElement('span');
        subtitulo.className = 'subtitulo-campo';
        subtitulo.textContent = `DEPOIMENTO ${i + 1}`;
        const texto = criarCampo('O que o cliente disse', `dep-texto-${i}`, dep.texto, { area: true, rows: 2, max: 260 });
        const autor = criarCampo('Nome do cliente', `dep-autor-${i}`, dep.autor, { max: 80 });
        const detalhe = criarCampo('Cidade ou detalhe (opcional)', `dep-detalhe-${i}`, dep.detalhe, { max: 80 });
        bloco.append(subtitulo, texto, autor, detalhe);
        depoimentosBox.append(bloco);
      });
    }

    const painelFotos = document.getElementById('campos-fotos');
    painelFotos.textContent = '';
    const outrasFotos = document.createElement('details');
    outrasFotos.className = 'fotos-adicionais';
    const resumoFotos = document.createElement('summary');
    resumoFotos.textContent = 'Adicionar ou trocar outras fotos (opcional)';
    outrasFotos.append(resumoFotos);
    fotos.forEach((foto) => {
      const linha = document.createElement('div');
      linha.className = 'foto-editor';
      const thumb = document.createElement('img');
      thumb.className = 'foto-thumb';
      thumb.alt = '';
      thumb.src = new URL(`fotos/${foto.file}`, raiz);
      thumb.dataset.thumb = foto.slot;
      const info = document.createElement('div');
      info.className = 'foto-info';
      const nome = document.createElement('b');
      nome.textContent = foto.nome;
      const dica = document.createElement('small');
      dica.textContent = foto.dica;
      const label = document.createElement('label');
      label.className = 'upload';
      label.textContent = 'Escolher imagem';
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/jpeg,image/png,image/webp';
      input.dataset.foto = foto.slot;
      label.append(input);
      const urlLabel = document.createElement('label');
      urlLabel.className = 'foto-link-campo';
      const urlTitle = document.createElement('span');
      urlTitle.textContent = 'Ou cole um link público da imagem';
      const urlInput = document.createElement('input');
      urlInput.type = 'url';
      urlInput.maxLength = 2048;
      urlInput.placeholder = 'https://exemplo.com/foto.jpg';
      urlInput.autocomplete = 'url';
      urlInput.dataset.urlFoto = foto.slot;
      urlLabel.append(urlTitle, urlInput);
      const acoes = document.createElement('div');
      acoes.className = 'foto-acoes';
      const usarLink = document.createElement('button');
      usarLink.className = 'foto-link-botao';
      usarLink.type = 'button';
      usarLink.dataset.usarLinkFoto = foto.slot;
      usarLink.textContent = 'Usar link';
      const restaurar = document.createElement('button');
      restaurar.className = 'foto-restaurar';
      restaurar.type = 'button';
      restaurar.dataset.restaurarFoto = foto.slot;
      restaurar.textContent = 'Original';
      acoes.append(usarLink, restaurar);
      info.append(nome, dica, label, urlLabel, acoes);
      linha.append(thumb, info);
      if (foto.slot === 'foto-1') painelFotos.append(linha);
      else outrasFotos.append(linha);
    });
    painelFotos.append(outrasFotos);
    document.querySelectorAll('[data-modelo-preview]').forEach((imagem) => {
      imagem.src = new URL(modelos[imagem.dataset.modeloPreview].capa, raiz);
    });
  }

  const DRAFT_KEY = 'vydo_site_builder_draft_v3';
  const direcoesArte = {
    editorial: { papel: '#f2f1e9', tinta: '#172f30', cobre: '#356b5b', fonte: 'editorial' },
    luxo: { papel: '#0f1014', tinta: '#f4efe6', cobre: '#c9a24b', fonte: 'classico' },
    neon: { papel: '#0c0e14', tinta: '#f8fafc', cobre: '#d8f852', fonte: 'impacto' },
    organico: { papel: '#f7f3eb', tinta: '#1c2b24', cobre: '#b56547', fonte: 'moderno' },
    tech: { papel: '#f8fafc', tinta: '#0f172a', cobre: '#4f6bff', fonte: 'moderno' },
    comercial: { papel: '#ffffff', tinta: '#18181b', cobre: '#0f766e', fonte: 'moderno' },
  };
  const paletasCores = {
    'cor-papel': ['#ffffff', '#f8fafc', '#f2f1e9', '#f7f3eb', '#fdf2f8', '#f0fdf4', '#eff6ff', '#fefce8', '#18181b', '#0f1014', '#0c0e14', '#141e1a'],
    'cor-tinta': ['#111318', '#172f30', '#0f172a', '#1c2b24', '#27272a', '#3b0764', '#451a03', '#1e3a8a', '#ffffff', '#f8fafc', '#f4efe6', '#e2e8f0'],
    'cor-cobre': ['#4f6bff', '#d8f852', '#356b5b', '#0f766e', '#c9a24b', '#b56547', '#e11d48', '#f97316', '#7c3aed', '#0284c7', '#16a34a', '#ec4899'],
  };
  const nichosProntos = {
    acai: {
      modelo: 'loja', tipo: 'produto', objetivo: 'compra',
      escritorio: 'Açaí da Praça', categoria: 'Açaí & Delivery', cidade: 'Entrega rápida',
      topoTitulo: 'Açaí cremoso\nfeito na hora\n*do seu jeito*',
      topoFrase: 'Monte seu copo ou barca com frutas frescas e acompanhamentos selecionados. Peça direto no WhatsApp.',
      ctaTexto: 'Montar pedido',
      fato1Rotulo: 'Entrega', fato1Valor: 'Em até 35 min',
      fato2Rotulo: 'Pagamento', fato2Valor: 'Pix e cartão',
      fato3Rotulo: 'Funcionamento', fato3Valor: 'Todos os dias · 14h às 23h',
      destaquesTitulo: 'Mais pedidos hoje', destaquesFrase: 'Escolha o tamanho ideal e finalize seu pedido em segundos.',
      destaques: [
        { titulo: 'Copo 500ml Tradicional', descricao: 'Açaí puro batido na hora com leite condensado, granola e banana.', itens: ['500ml', '3 adicionais grátis'], preco: 22 },
        { titulo: 'Copo 700ml Turbo', descricao: 'Camadas generosas de açaí com creme de Ninho, Nutella e morango.', itens: ['700ml', 'Mais vendido'], preco: 32 },
        { titulo: 'Barca 1 Litro Família', descricao: 'Perfeita para dividir, com 6 acompanhamentos separados.', itens: ['1 Litro', '6 adicionais'], preco: 54 },
        { titulo: 'Combo 2 Copos 500ml', descricao: 'Dois copos completos com desconto especial para pedir em dupla.', itens: ['Combo', 'Economia'], preco: 39 },
      ],
      sobreTitulo: 'Açaí de verdade, sem gelo e sem economia',
      apresentacao: 'Trabalhamos com polpa selecionada direto do Pará, frutas cortadas no dia e entrega cuidadosa para chegar geladinho na sua casa.',
      responsavel: 'Equipe Açaí da Praça', destaqueSobre: 'Cada copo sai montado na hora, do jeitinho que você pediu.',
      depoimentos: [
        { texto: 'Chegou super gelado e bem servido! O creme de Ninho com morango é absurdo de bom.', autor: 'Juliana M.', detalhe: 'Pediu pelo WhatsApp' },
        { texto: 'Melhor açaí da região. A barca de 1 litro serve muito bem e vem tudo separadinho.', autor: 'Rafael S.', detalhe: 'Cliente recorrente' },
        { texto: 'Atendimento rápido e entrega antes do prazo. Já virou pedido fixo de domingo.', autor: 'Beatriz L.', detalhe: 'Avaliação 5★' },
      ],
      cores: { papel: '#f7f3eb', tinta: '#1c2b24', cobre: '#7c3aed' },
      visual: { hero: 'foto', destaques: 'foto', arte: 'organico', fonte: 'moderno', movimento: 'dinamico' },
      imagens: {
        'foto-1': 'fotos/modelos/photo-1550547660-d9450f859349.webp',
        'foto-2': 'fotos/modelos/photo-1578985545062-69928b1d9587.webp',
        'foto-3': 'fotos/modelos/photo-1587241321921-91a834d6d191.webp',
        'foto-4': 'fotos/modelos/photo-1627308594190-a057cd4bfac8.webp',
        'foto-5': 'fotos/modelos/photo-1554118811-1e0d58224f24.webp',
        'foto-6': 'fotos/modelos/photo-1495474472287-4d71bcdd2085.webp',
        'foto-8': 'fotos/modelos/photo-1555507036-ab1f4038808a.webp',
      },
    },
    salao: {
      modelo: 'catalogo', tipo: 'servico', objetivo: 'contato',
      escritorio: 'Atelier Lumière', categoria: 'Salão & Estética', cidade: 'Atendimento com hora marcada',
      topoTitulo: 'Beleza com\nassinatura e\n*tempo só seu*',
      topoFrase: 'Cortes autorais, coloração personalizada e tratamentos capilares em um ambiente calmo e exclusivo.',
      ctaTexto: 'Agendar horário',
      fato1Rotulo: 'Agenda', fato1Valor: 'Terça a sábado · 9h às 19h',
      fato2Rotulo: 'Especialidade', fato2Valor: 'Mechas e visagismo',
      fato3Rotulo: 'Local', fato3Valor: 'Estacionamento próprio',
      destaquesTitulo: 'Serviços em destaque', destaquesFrase: 'Cada atendimento começa com diagnóstico personalizado.',
      destaques: [
        { titulo: 'Mechas & Iluminação', descricao: 'Técnica personalizada respeitando a saúde e o movimento natural do fio.', itens: ['Diagnóstico incluso', 'Tratamento pós-cor'], preco: null },
        { titulo: 'Corte & Visagismo', descricao: 'Corte pensado para o seu formato de rosto e rotina diária.', itens: ['Lavagem relaxante', 'Finalização'], preco: null },
        { titulo: 'Terapia Capilar', descricao: 'Reconstrução profunda com ativos nobres para brilho e maciez.', itens: ['Nutrição', 'Escova modelada'], preco: null },
        { titulo: 'Design & Maquiagem Social', descricao: 'Produção completa para eventos com acabamento leve e duradouro.', itens: ['Alta fixação', 'Prova sob consulta'], preco: null },
      ],
      sobreTitulo: 'Um espaço pensado para desacelerar',
      apresentacao: 'Acreditamos em beleza leve, natural e fácil de manter no dia a dia. Atendemos com horário reservado para dedicar 100% de atenção a você.',
      responsavel: 'Camila & Equipe Lumière', destaqueSobre: 'Você sai se reconhecendo ainda mais no espelho.',
      depoimentos: [
        { texto: 'Primeira vez que faço mechas e meu cabelo sai mais macio do que entrou. Experiência impecável.', autor: 'Fernanda R.', detalhe: 'Mechas & Iluminação' },
        { texto: 'Ambiente calmo, pontualidade e um corte que realmente funciona no meu dia a dia.', autor: 'Mariana C.', detalhe: 'Corte & Visagismo' },
        { texto: 'Equipe atenciosa do começo ao fim. Recomendo de olhos fechados!', autor: 'Larissa P.', detalhe: 'Cliente há 2 anos' },
      ],
      cores: { papel: '#0f1014', tinta: '#f4efe6', cobre: '#c9a24b' },
      visual: { hero: 'foto', destaques: 'foto', arte: 'luxo', fonte: 'classico', movimento: 'editorial' },
      imagens: {
        'foto-1': 'fotos/modelos/photo-1534528741775-53994a69daeb.webp',
        'foto-2': 'fotos/modelos/photo-1603006905003-be475563bc59.webp',
        'foto-3': 'fotos/modelos/photo-1597696929736-6d13bed8e6a8.webp',
        'foto-4': 'fotos/modelos/photo-1600210492486-724fe5c67fb0.webp',
        'foto-5': 'fotos/modelos/photo-1534528741775-53994a69daeb.webp',
        'foto-6': 'fotos/modelos/photo-1600607687939-ce8a6c25118c.webp',
        'foto-8': 'fotos/modelos/photo-1578500494198-246f612d3b3d.webp',
      },
    },
    clinica: {
      modelo: 'institucional', tipo: 'servico', objetivo: 'contato',
      escritorio: 'Clínica Vida Plena', categoria: 'Saúde & Bem-estar', cidade: 'Presencial e Online',
      topoTitulo: 'Cuidado humano,\nclaro e *sem\npressa*',
      topoFrase: 'Consultas acolhedoras com acompanhamento contínuo para você entender cada etapa da sua saúde.',
      ctaTexto: 'Agendar consulta',
      fato1Rotulo: 'Atendimento', fato1Valor: 'Seg a Sex · 8h às 19h',
      fato2Rotulo: 'Modalidade', fato2Valor: 'Presencial e Telemedicina',
      fato3Rotulo: 'Retorno', fato3Valor: 'Acompanhamento dedicado',
      destaquesTitulo: 'Especialidades', destaquesFrase: 'Atendimento integrado com foco em prevenção e qualidade de vida.',
      destaques: [
        { titulo: 'Consulta Clínica Completa', descricao: 'Avaliação detalhada, histórico de saúde e plano preventivo personalizado.', itens: ['Sem pressa', 'Plano claro'], preco: null },
        { titulo: 'Nutrição & Hábitos', descricao: 'Orientação alimentar realista, adaptada à sua rotina e objetivos.', itens: ['Cardápio flexível', 'Acompanhamento'], preco: null },
        { titulo: 'Saúde Emocional', descricao: 'Escuta qualificada e acolhedora em sessões presenciais ou por vídeo.', itens: ['Sigilo total', 'Online ou presencial'], preco: null },
        { titulo: 'Check-up Preventivo', descricao: 'Solicitação e interpretação clara de exames para cuidar antes de tratar.', itens: ['Exames', 'Prevenção'], preco: null },
      ],
      sobreTitulo: 'Medicina e cuidado centrados na pessoa',
      apresentacao: 'Nascemos com a proposta de oferecer um atendimento próximo, pontual e transparente — onde todas as suas dúvidas são ouvidas com calma.',
      responsavel: 'Direção Clínica Vida Plena', destaqueSobre: 'Cuidar bem começa por ouvir com atenção.',
      depoimentos: [
        { texto: 'Consulta sem pressa, explicação clara e acompanhamento real depois do atendimento.', autor: 'Eduardo T.', detalhe: 'Consulta Clínica' },
        { texto: 'Agendei pelo WhatsApp em 2 minutos e fui atendida no horário exato.', autor: 'Patrícia A.', detalhe: 'Nutrição' },
        { texto: 'A equipe passa muita segurança e acolhimento. Fez toda a diferença.', autor: 'Renata G.', detalhe: 'Telemedicina' },
      ],
      cores: { papel: '#f2f1e9', tinta: '#172f30', cobre: '#356b5b' },
      visual: { hero: 'foto', destaques: 'foto', arte: 'editorial', fonte: 'editorial', movimento: 'suave' },
      imagens: {
        'foto-1': 'fotos/modelos/photo-1497366216548-37526070297c.webp',
        'foto-2': 'fotos/modelos/photo-1600607687939-ce8a6c25118c.webp',
        'foto-3': 'fotos/modelos/photo-1497366754035-f200968a6e72.webp',
        'foto-4': 'fotos/modelos/photo-1600210492486-724fe5c67fb0.webp',
        'foto-5': 'fotos/modelos/photo-1497366811353-6870744d04b2.webp',
        'foto-6': 'fotos/modelos/photo-1497366216548-37526070297c.webp',
        'foto-8': 'fotos/modelos/photo-1578500494198-246f612d3b3d.webp',
      },
    },
    moda: {
      modelo: 'loja', tipo: 'produto', objetivo: 'compra',
      escritorio: 'Casa Nômade', categoria: 'Moda Feminina', cidade: 'Envio para todo Brasil',
      topoTitulo: 'Peças essenciais\ncom caimento\n*impecável*',
      topoFrase: 'Tecidos naturais, modelagem confortável e coleções em pequenas tiragens. Escolha suas peças e finalize no WhatsApp.',
      ctaTexto: 'Ver coleção',
      fato1Rotulo: 'Envio', fato1Valor: 'Para todo o Brasil',
      fato2Rotulo: 'Troca', fato2Valor: 'Primeira troca grátis',
      fato3Rotulo: 'Pagamento', fato3Valor: 'Pix 5% OFF ou 4x',
      destaquesTitulo: 'Coleção atual', destaquesFrase: 'Peças versáteis para usar do trabalho ao fim de semana.',
      destaques: [
        { titulo: 'Vestido Linho Areia', descricao: 'Corte midi fluido em linho misto com alças reguláveis.', itens: ['P · M · G', 'Linho natural'], preco: 249 },
        { titulo: 'Conjunto Alfaiataria', descricao: 'Colete estruturado + calça pantalona de caimento leve.', itens: ['P · M · G', 'Mais vendido'], preco: 319 },
        { titulo: 'Camisa Oversized Branca', descricao: 'Algodão 100% toque macio, peça-chave atemporal.', itens: ['P · M · G · GG', '100% Algodão'], preco: 169 },
        { titulo: 'Bolsa Tote Couro Soft', descricao: 'Espaçosa, leve e estruturada para acompanhar sua rotina.', itens: ['Cor caramelo', 'Edição limitada'], preco: 289 },
      ],
      sobreTitulo: 'Menos pressa, mais peças que duram',
      apresentacao: 'Desenhamos roupas pensadas para acompanhar mulheres reais com conforto, elegância discreta e acabamento cuidadoso.',
      responsavel: 'Curadoria Casa Nômade', destaqueSobre: 'Elegância simples para vestir todos os dias.',
      depoimentos: [
        { texto: 'O caimento do vestido de linho é perfeito e o tecido tem um toque incrível.', autor: 'Amanda F.', detalhe: 'São Paulo · SP' },
        { texto: 'Atendimento super atencioso no WhatsApp para ajudar a escolher o tamanho certo.', autor: 'Cláudia B.', detalhe: 'Belo Horizonte · MG' },
        { texto: 'Chegou bem embalado e perfumado. Já quero o conjunto em outra cor!', autor: 'Sofia V.', detalhe: 'Curitiba · PR' },
      ],
      cores: { papel: '#ffffff', tinta: '#18181b', cobre: '#0f766e' },
      visual: { hero: 'foto', destaques: 'foto', arte: 'comercial', fonte: 'classico', movimento: 'suave' },
      imagens: {
        'foto-1': 'fotos/modelos/photo-1490312278390-ab64016e0aa9.webp',
        'foto-2': 'fotos/modelos/photo-1534528741775-53994a69daeb.webp',
        'foto-3': 'fotos/modelos/photo-1610701596007-11502861dcfa.webp',
        'foto-4': 'fotos/modelos/photo-1565193566173-7a0ee3dbe261.webp',
        'foto-5': 'fotos/modelos/photo-1490312278390-ab64016e0aa9.webp',
        'foto-6': 'fotos/modelos/photo-1578749556568-bc2c40e68b61.webp',
        'foto-8': 'fotos/modelos/photo-1597696929736-6d13bed8e6a8.webp',
      },
    },
    servicos: {
      modelo: 'institucional', tipo: 'servico', objetivo: 'contato',
      escritorio: 'Nogueira & Associados', categoria: 'Consultoria & Serviços', cidade: 'Atendimento Nacional',
      topoTitulo: 'Estratégia clara\npara decisões\n*seguras*',
      topoFrase: 'Assessoria técnica objetiva para empresas e profissionais que precisam de previsibilidade e agilidade.',
      ctaTexto: 'Solicitar diagnóstico',
      fato1Rotulo: 'Atendimento', fato1Valor: 'Online e presencial',
      fato2Rotulo: 'Resposta', fato2Valor: 'Em até 1 dia útil',
      fato3Rotulo: 'Foco', fato3Valor: 'Empresas e autônomos',
      destaquesTitulo: 'Áreas de atuação', destaquesFrase: 'Soluções diretas, sem burocracia e com acompanhamento próximo.',
      destaques: [
        { titulo: 'Consultoria Preventiva', descricao: 'Análise de contratos, riscos e processos antes que virem problemas.', itens: ['Revisão completa', 'Parecer objetivo'], preco: null },
        { titulo: 'Estruturação Empresarial', descricao: 'Apoio completo para abrir, organizar e escalar sua operação.', itens: ['Planejamento', 'Regularização'], preco: null },
        { titulo: 'Atendimento Recorrente', descricao: 'Suporte mensal contínuo pelo WhatsApp e reuniões de alinhamento.', itens: ['Plano mensal', 'Prioridade'], preco: null },
        { titulo: 'Auditoria & Diagnóstico', descricao: 'Mapeamento rápido de gargalos com plano de ação em 7 dias.', itens: ['Relatório prático', 'Reunião inclusa'], preco: null },
      ],
      sobreTitulo: 'Compromisso com clareza e resultado',
      apresentacao: 'Traduzimos questões técnicas complexas em orientações simples para que você tome decisões com segurança e tranquilidade.',
      responsavel: 'Equipe Nogueira & Associados', destaqueSobre: 'Transparência do primeiro contato até a entrega final.',
      depoimentos: [
        { texto: 'Resolveram nossa revisão contratual em tempo recorde e com linguagem super objetiva.', autor: 'Henrique D.', detalhe: 'Diretor Comercial' },
        { texto: 'Ter acompanhamento mensal nos deu tranquilidade para crescer sem surpresas.', autor: 'Luciana M.', detalhe: 'Empresária' },
        { texto: 'Atendimento direto ao ponto e muito profissional.', autor: 'Carlos E.', detalhe: 'Consultoria Preventiva' },
      ],
      cores: { papel: '#f8fafc', tinta: '#0f172a', cobre: '#4f6bff' },
      visual: { hero: 'foto', destaques: 'foto', arte: 'tech', fonte: 'moderno', movimento: 'editorial' },
      imagens: {
        'foto-1': 'fotos/modelos/photo-1497366811353-6870744d04b2.webp',
        'foto-2': 'fotos/modelos/photo-1497366216548-37526070297c.webp',
        'foto-3': 'fotos/modelos/photo-1497366754035-f200968a6e72.webp',
        'foto-4': 'fotos/modelos/photo-1455390582262-044cdead277a.webp',
        'foto-5': 'fotos/modelos/photo-1497366811353-6870744d04b2.webp',
        'foto-6': 'fotos/modelos/photo-1626785774573-4b799315345d.webp',
        'foto-8': 'fotos/modelos/photo-1600607687939-ce8a6c25118c.webp',
      },
    },
    criador: {
      modelo: 'bio', tipo: 'portfolio', objetivo: 'conhecer',
      escritorio: '@seu.perfil', categoria: 'Criador de Conteúdo & UGC', cidade: 'Parcerias abertas',
      topoTitulo: 'Conteúdo real\nque gera\n*conexão*',
      topoFrase: 'Vídeos curtos, reviews autênticos e campanhas para marcas que querem atenção de verdade.',
      ctaTexto: 'Falar sobre publis',
      fato1Rotulo: 'Formato', fato1Valor: 'Reels · TikTok · UGC',
      fato2Rotulo: 'Entrega', fato2Valor: 'Roteiro + edição',
      fato3Rotulo: 'Contato', fato3Valor: 'Resposta rápida',
      destaquesTitulo: 'Trabalhos recentes', destaquesFrase: 'Formatos que combinam naturalidade com alta retenção.',
      destaques: [
        { titulo: 'Vídeos UGC para Anúncios', descricao: 'Criativos autênticos com gancho forte e chamada clara para conversão.', itens: ['9:16 vertical', 'Com legenda'], preco: null },
        { titulo: 'Publis & Reviews', descricao: 'Apresentação natural do produto no dia a dia com storytelling.', itens: ['Reels', 'Stories'], preco: null },
      ],
      linksBio: [
        { titulo: 'Mídia Kit & Portfólio', url: 'https://vydocode.com.br' },
        { titulo: 'Orçamento de Publi (WhatsApp)', url: 'https://wa.me/5511999999999' },
        { titulo: 'Último vídeo no YouTube', url: 'https://youtube.com' },
        { titulo: 'Meus links favoritos', url: 'https://instagram.com' },
      ],
      sobreTitulo: 'Criatividade com foco em retenção',
      apresentacao: 'Ajudo marcas a se comunicarem de forma humana e direta nas redes sociais, sem cara de comercial engessado.',
      responsavel: 'Criador Independente', destaqueSobre: 'Atenção se conquista nos primeiros 3 segundos.',
      cores: { papel: '#0c0e14', tinta: '#f8fafc', cobre: '#d8f852' },
      visual: { hero: 'cor', destaques: 'foto', arte: 'neon', fonte: 'impacto', movimento: 'dinamico' },
      imagens: {
        'foto-1': 'fotos/modelos/photo-1531058020387-3be344556be6.webp',
        'foto-2': 'fotos/modelos/photo-1626785774573-4b799315345d.webp',
        'foto-3': 'fotos/modelos/photo-1541961017774-22349e4a1262.webp',
        'foto-4': 'fotos/modelos/photo-1513364776144-60967b0f800f.webp',
        'foto-5': 'fotos/modelos/photo-1534528741775-53994a69daeb.webp',
        'foto-6': 'fotos/modelos/photo-1531058020387-3be344556be6.webp',
        'foto-8': 'fotos/modelos/photo-1541961017774-22349e4a1262.webp',
      },
    },
  };
  const galeriaCurada = {
    gastronomia: [
      'fotos/modelos/photo-1550547660-d9450f859349.webp',
      'fotos/modelos/photo-1568901346375-23c9450c58cd.webp',
      'fotos/modelos/photo-1571091718767-18b5b1457add.webp',
      'fotos/modelos/photo-1578985545062-69928b1d9587.webp',
      'fotos/modelos/photo-1587241321921-91a834d6d191.webp',
      'fotos/modelos/photo-1627308594190-a057cd4bfac8.webp',
      'fotos/modelos/photo-1509440159596-0249088772ff.webp',
      'fotos/modelos/photo-1549931319-a545dcf3bc73.webp',
      'fotos/modelos/photo-1555507036-ab1f4038808a.webp',
      'fotos/modelos/photo-1495474472287-4d71bcdd2085.webp',
      'fotos/modelos/photo-1554118811-1e0d58224f24.webp',
    ],
    beleza: [
      'fotos/modelos/photo-1534528741775-53994a69daeb.webp',
      'fotos/modelos/photo-1490312278390-ab64016e0aa9.webp',
      'fotos/modelos/photo-1603006905003-be475563bc59.webp',
      'fotos/modelos/photo-1597696929736-6d13bed8e6a8.webp',
      'fotos/modelos/photo-1610701596007-11502861dcfa.webp',
      'fotos/modelos/photo-1565193566173-7a0ee3dbe261.webp',
      'fotos/modelos/photo-1578749556568-bc2c40e68b61.webp',
      'fotos/modelos/photo-1578500494198-246f612d3b3d.webp',
    ],
    negocios: [
      'fotos/modelos/photo-1497366216548-37526070297c.webp',
      'fotos/modelos/photo-1497366754035-f200968a6e72.webp',
      'fotos/modelos/photo-1497366811353-6870744d04b2.webp',
      'fotos/modelos/photo-1600210492486-724fe5c67fb0.webp',
      'fotos/modelos/photo-1600607687939-ce8a6c25118c.webp',
      'fotos/modelos/photo-1455390582262-044cdead277a.webp',
    ],
    criativo: [
      'fotos/modelos/photo-1531058020387-3be344556be6.webp',
      'fotos/modelos/photo-1626785774573-4b799315345d.webp',
      'fotos/modelos/photo-1541961017774-22349e4a1262.webp',
      'fotos/modelos/photo-1513364776144-60967b0f800f.webp',
      'fotos/modelos/photo-1603064752734-4c48eff53d05.webp',
      'fotos/modelos/photo-1654923064926-be7e64267a31.webp',
      'fotos/modelos/photo-1684403620650-81dc661a69db.webp',
      'fotos/modelos/photo-1724582586495-d050726cf354.webp',
    ],
  };
  let categoriaGaleriaAtual = 'gastronomia';
  let timerRascunho = null;
  let selecionarEtapaGlobal = null;
  let imagensBaseAtuais = null;

  function configDoModelo(id) {
    const modelo = modelos[id] || modelos.loja;
    return {
      ...padrao,
      ...modelo.dados,
      modelo: id in modelos ? id : 'loja',
      cores: { ...modelo.dados.cores },
      visual: { arte: 'editorial', fonte: 'editorial', movimento: 'suave', ...modelo.dados.visual },
      destaques: modelo.dados.destaques.map((item) => ({ ...item, itens: [...item.itens] })),
      etapas: modelo.dados.etapas.map((item) => ({ ...item, itens: [...item.itens] })),
      duvidas: modelo.dados.duvidas.map((item) => ({ ...item })),
      linksBio: (modelo.dados.linksBio || []).map((item) => ({ ...item })),
      imagens: { ...modelo.dados.imagens },
    };
  }

  function imagemInicial(slot) {
    const modelo = modelos[modeloAtual];
    return new URL(
      modelo.dados.imagens[slot] || `fotos/${fotos.find((foto) => foto.slot === slot).file}`,
      raiz
    ).href;
  }

  function lerConfig() {
    const dados = Object.fromEntries(new FormData(form).entries());
    const config = {};
    valoresTexto.forEach((campo) => { config[campo] = String(dados[campo] || '').trim(); });
    config.modelo = modeloAtual;
    config.linksBio = Array.from({ length: 4 }, (_, i) => ({
      titulo: String(dados[`bio-link-titulo-${i}`] || '').trim(),
      url: String(dados[`bio-link-url-${i}`] || '').trim(),
    })).filter((link) => link.titulo || link.url);
    config.telefoneLink = config.telefoneExibicao ? `+${config.telefoneExibicao.replace(/\D/g, '')}` : '';
    if (/^\d{10,11}$/.test(config.telefoneLink.replace(/\D/g, ''))) config.telefoneLink = `+55${config.telefoneLink.replace(/\D/g, '')}`;
    config.cores = {
      papel: dados['cor-papel'] || '#f2f1e9',
      tinta: dados['cor-tinta'] || '#172f30',
      cobre: dados['cor-cobre'] || '#356b5b',
    };
    config.visual = {
      hero: dados['visual-hero'] === 'cor' ? 'cor' : 'foto',
      destaques: dados['visual-destaques'] === 'cor' ? 'cor' : 'foto',
      arte: dados['visual-arte'] || 'editorial',
      fonte: dados['visual-fonte'] || 'editorial',
      movimento: dados['visual-movimento'] || 'suave',
    };
    config.destaques = destaquesIniciais.map((_, i) => ({
      titulo: String(dados[`destaque-titulo-${i}`] || '').trim(),
      descricao: String(dados[`destaque-descricao-${i}`] || '').trim(),
      itens: String(dados[`destaque-itens-${i}`] || '').split(',').map((item) => item.trim()).filter(Boolean).slice(0, 4),
      preco: Number(dados[`destaque-preco-${i}`]) || null,
    }));
    config.etapas = etapasIniciais.map((_, i) => ({
      titulo: String(dados[`etapa-titulo-${i}`] || '').trim(),
      descricao: String(dados[`etapa-descricao-${i}`] || '').trim(),
      itens: String(dados[`etapa-itens-${i}`] || '').split(',').map((item) => item.trim()).filter(Boolean).slice(0, 4),
    }));
    config.duvidas = duvidasIniciais.map((_, i) => ({
      pergunta: String(dados[`duvida-pergunta-${i}`] || '').trim(),
      resposta: String(dados[`duvida-resposta-${i}`] || '').trim(),
    })).filter((d) => d.pergunta && d.resposta);
    config.depoimentos = Array.from({ length: 3 }, (_, i) => ({
      texto: String(dados[`dep-texto-${i}`] || '').trim(),
      autor: String(dados[`dep-autor-${i}`] || '').trim(),
      detalhe: String(dados[`dep-detalhe-${i}`] || '').trim(),
    })).filter((d) => d.texto && d.autor);
    config.extras = {
      whatsappFlutuante: form.elements.namedItem('extras-wa-flutuante')?.checked !== false,
      whatsappMensagem: String(dados['extras-wa-mensagem'] || '').trim(),
      seloVydo: form.elements.namedItem('extras-selo-vydo')?.checked !== false,
    };
    config.catalogo = {
      ativo: document.querySelector('[data-cerebro="tipo"]').value === 'produto'
        && document.querySelector('[data-cerebro="objetivo"]').value === 'compra',
    };
    config.imagens = { ...modelos[modeloAtual].dados.imagens, ...(imagensBaseAtuais || {}) };
    Object.assign(config.imagens, Object.fromEntries([...customFotos.entries()]
      .filter(([, imagem]) => imagem.tipo === 'url')
      .map(([slot, imagem]) => [slot, imagem.url])));
    const logoUpload = customFotos.get('logo');
    if (logoUpload && logoUpload.tipo === 'upload' && logoUpload.dataUrl) {
      config.imagens.logo = logoUpload.dataUrl;
    }
    config.apiUrl = '';
    config.contaId = null;
    return config;
  }

  function linkAcaoValido(valor) {
    if (!valor) return true;
    if (/^#[a-zA-Z0-9_-]+$/.test(valor)) return true;
    try {
      const url = new URL(valor);
      if (url.protocol === 'https:') return !!url.hostname && !url.username && !url.password;
      if (url.protocol === 'mailto:') return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(url.pathname);
      if (url.protocol === 'tel:') return /^\+?[\d(). -]+$/.test(url.pathname) && /^\d{7,15}$/.test(url.pathname.replace(/\D/g, ''));
      return false;
    } catch {
      return false;
    }
  }

  function aplicarForm(config) {
    modeloAtual = modelos[config.modelo] ? config.modelo : 'loja';
    imagensBaseAtuais = config.imagens ? { ...config.imagens } : null;
    if (imagensBaseAtuais) delete imagensBaseAtuais.logo;
    const modeloSelecionado = document.querySelector(`input[name="modelo"][value="${modeloAtual}"]`);
    if (modeloSelecionado) modeloSelecionado.checked = true;
    valoresTexto.forEach((campo) => {
      const input = form.elements.namedItem(campo);
      if (input) input.value = config[campo] || '';
    });
    ['papel', 'tinta', 'cobre'].forEach((cor) => {
      const campo = form.elements.namedItem(`cor-${cor}`);
      if (campo && config.cores?.[cor]) campo.value = config.cores[cor];
    });
    const visual = config.visual || {};
    form.elements.namedItem('visual-hero').value = visual.hero || 'foto';
    form.elements.namedItem('visual-destaques').value = visual.destaques || 'foto';
    const arteVal = visual.arte || 'editorial';
    const fonteVal = visual.fonte || 'editorial';
    const movVal = visual.movimento || 'suave';
    if (form.elements.namedItem('visual-arte')) form.elements.namedItem('visual-arte').value = arteVal;
    if (form.elements.namedItem('visual-fonte')) form.elements.namedItem('visual-fonte').value = fonteVal;
    if (form.elements.namedItem('visual-movimento')) form.elements.namedItem('visual-movimento').value = movVal;
    atualizarControlesVisuais();
    document.querySelector('[data-cerebro="tipo"]').value = config._guiaTipo || modelos[modeloAtual].tipo;
    document.querySelector('[data-cerebro="objetivo"]').value = config._guiaObjetivo || modelos[modeloAtual].objetivo;
    if (config._guiaFotos) document.querySelector('[data-cerebro="fotos"]').value = config._guiaFotos;
    const edicaoLinksBio = document.querySelector('[data-links-bio]');
    edicaoLinksBio.hidden = modeloAtual !== 'bio';
    edicaoLinksBio.open = modeloAtual === 'bio';
    document.querySelectorAll('[data-thumb]').forEach((thumb) => {
      const endereco = config.imagens?.[thumb.dataset.thumb];
      thumb.src = typeof endereco === 'string'
        ? (endereco.startsWith('data:') ? endereco : new URL(endereco, raiz))
        : imagemInicial(thumb.dataset.thumb);
    });
    const waFlutCheck = form.elements.namedItem('extras-wa-flutuante');
    if (waFlutCheck) waFlutCheck.checked = config.extras?.whatsappFlutuante !== false;
    const waMsgInput = form.elements.namedItem('extras-wa-mensagem');
    if (waMsgInput) waMsgInput.value = config.extras?.whatsappMensagem || '';
    const seloCheck = form.elements.namedItem('extras-selo-vydo');
    if (seloCheck) seloCheck.checked = config.extras?.seloVydo !== false;
    atualizarLogoUi();
    preencherSubeditores(config);
  }

  function renderizarGaleriaCurada() {
    const grade = document.getElementById('galeria-pronta');
    const slotSelect = document.getElementById('galeria-slot');
    if (!grade) return;
    const lista = galeriaCurada[categoriaGaleriaAtual] || [];
    const slotAtual = slotSelect?.value || 'foto-1';
    const fotoAtualNoSlot = imagensBaseAtuais?.[slotAtual] || modelos[modeloAtual]?.dados?.imagens?.[slotAtual];
    grade.textContent = '';
    lista.forEach((caminho) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'galeria-item' + (fotoAtualNoSlot === caminho ? ' aplicada' : '');
      btn.title = 'Toque para aplicar esta foto';
      const img = document.createElement('img');
      img.src = new URL(caminho, raiz).href;
      img.alt = '';
      img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        const slot = slotSelect?.value || 'foto-1';
        customFotos.delete(slot);
        imagensBaseAtuais = { ...(imagensBaseAtuais || modelos[modeloAtual].dados.imagens), [slot]: caminho };
        const thumb = document.querySelector(`[data-thumb="${slot}"]`);
        if (thumb) thumb.src = new URL(caminho, raiz).href;
        const urlCampo = document.querySelector(`[data-url-foto="${slot}"]`);
        if (urlCampo) urlCampo.value = '';
        houveEdicao = true;
        renderizarGaleriaCurada();
        atualizarPreview();
        estado.textContent = 'Foto pronta aplicada!';
      });
      grade.appendChild(btn);
    });
  }

  function atualizarChecklistESocial(config) {
    const lista = document.getElementById('pub-checklist');
    if (lista) {
      const temNome = Boolean(config.escritorio);
      const temContato = Boolean(config.whatsapp || config.email || config.ctaUrl);
      const temConteudo = config.modelo === 'bio'
        ? (config.linksBio || []).some((l) => l.titulo && l.url)
        : (config.destaques || []).some((d) => d.titulo);
      const itens = [
        { ok: temNome, texto: temNome ? `Nome definido: ${config.escritorio}` : 'Preencha o nome do seu negócio na aba Textos' },
        { ok: temContato, texto: temContato ? 'Canal de contato (WhatsApp / e-mail) configurado' : 'Adicione seu WhatsApp ou e-mail para receber contatos' },
        { ok: temConteudo, texto: temConteudo ? 'Produtos, serviços ou links preenchidos' : 'Adicione pelo menos 1 item ou link principal' },
      ];
      lista.textContent = '';
      itens.forEach((item) => {
        const li = document.createElement('li');
        if (item.ok) li.className = 'ok';
        const ic = document.createElement('i');
        ic.textContent = item.ok ? '✓' : '○';
        li.append(ic, document.createTextNode(item.texto));
        lista.appendChild(li);
      });
    }
    const slug = (config.escritorio || 'meu-negocio').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 36) || 'meu-negocio';
    const tituloEl = document.getElementById('social-preview-titulo');
    const descEl = document.getElementById('social-preview-desc');
    const urlEl = document.getElementById('social-preview-url');
    if (tituloEl) tituloEl.textContent = [config.escritorio || 'Sua marca', config.categoria].filter(Boolean).join(' · ');
    if (descEl) descEl.textContent = config.topoFrase || 'Conheça os produtos, serviços e contatos da marca.';
    if (urlEl) urlEl.textContent = `sites.vydocode.com.br/${slug}`;
  }

  function atualizarLogoUi() {
    const img = document.getElementById('logo-thumb');
    const ph = document.getElementById('logo-placeholder');
    const rem = document.getElementById('logo-remover');
    if (!img || !ph || !rem) return;
    const logo = customFotos.get('logo');
    if (logo && logo.dataUrl) {
      img.src = logo.dataUrl;
      img.hidden = false;
      ph.hidden = true;
      rem.hidden = false;
    } else {
      img.removeAttribute('src');
      img.hidden = true;
      ph.hidden = false;
      rem.hidden = true;
    }
  }

  function atualizarControlesVisuais() {
    const arte = form.elements.namedItem('visual-arte')?.value || 'editorial';
    const fonte = form.elements.namedItem('visual-fonte')?.value || 'editorial';
    const mov = form.elements.namedItem('visual-movimento')?.value || 'suave';
    document.querySelectorAll('[data-arte-opt]').forEach((b) => {
      b.classList.toggle('ativa', b.dataset.arteOpt === arte);
    });
    document.querySelectorAll('[data-fonte-opt]').forEach((b) => {
      b.classList.toggle('ativa', b.dataset.fonteOpt === fonte);
    });
    document.querySelectorAll('[data-mov-opt]').forEach((b) => {
      b.classList.toggle('ativa', b.dataset.movOpt === mov);
    });
    ['cor-papel', 'cor-tinta', 'cor-cobre'].forEach((nome) => {
      const val = String(form.elements.namedItem(nome)?.value || '').toLowerCase();
      const hexEl = document.querySelector(`[data-cor-hex="${nome}"]`);
      if (hexEl) hexEl.textContent = val;
      document.querySelectorAll(`[data-swatches="${nome}"] .cor-dot`).forEach((dot) => {
        dot.classList.toggle('ativo', dot.dataset.corVal === val);
      });
    });
  }

  function montarPaletasCores() {
    Object.entries(paletasCores).forEach(([nome, cores]) => {
      const box = document.querySelector(`[data-swatches="${nome}"]`);
      const input = form.elements.namedItem(nome);
      if (!box || !input) return;
      box.textContent = '';
      cores.forEach((hex) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cor-dot';
        btn.dataset.corVal = hex.toLowerCase();
        btn.style.background = hex;
        btn.setAttribute('aria-label', `Escolher cor ${hex}`);
        btn.addEventListener('click', () => {
          input.value = hex;
          houveEdicao = true;
          atualizarControlesVisuais();
          agendarPreview();
        });
        box.appendChild(btn);
      });
      const mais = document.createElement('button');
      mais.type = 'button';
      mais.className = 'cor-mais';
      mais.textContent = '+ Cor';
      mais.addEventListener('click', () => input.click());
      box.appendChild(mais);
      input.addEventListener('input', () => {
        atualizarControlesVisuais();
      });
    });
  }

  function salvarRascunhoLocal() {
    if (inicializando) return;
    try {
      const config = lerConfig();
      const payload = {
        ...config,
        _guiaTipo: document.querySelector('[data-cerebro="tipo"]')?.value,
        _guiaObjetivo: document.querySelector('[data-cerebro="objetivo"]')?.value,
        _guiaFotos: document.querySelector('[data-cerebro="fotos"]')?.value,
      };
      if (payload.imagens?.logo && payload.imagens.logo.length > 260000) {
        delete payload.imagens.logo;
      }
      localStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
    } catch {}
  }

  function agendarSalvarRascunho() {
    clearTimeout(timerRascunho);
    timerRascunho = setTimeout(salvarRascunhoLocal, 450);
  }

  function carregarRascunhoLocal() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.modelo) return null;
      if (parsed.imagens?.logo && /^data:image\//i.test(parsed.imagens.logo)) {
        customFotos.set('logo', { tipo: 'upload', dataUrl: parsed.imagens.logo, blob: null });
      }
      return parsed;
    } catch {
      return null;
    }
  }

  function atualizarGuia() {
    const tipo = document.querySelector('[data-cerebro="tipo"]').value;
    const objetivo = document.querySelector('[data-cerebro="objetivo"]').value;
    const fotosDisponiveis = document.querySelector('[data-cerebro="fotos"]').value;
    const conselhoTipo = {
      produto: 'Mostre o que você vende e explique como a pessoa pode pedir.',
      servico: 'Conte como você ajuda, onde atende e como a pessoa pode falar com você.',
      portfolio: 'Escolha alguns trabalhos de que você se orgulha.',
      local: 'Conte o que oferece, onde fica e em quais horários atende.',
      outro: 'Explique sua ideia como se estivesse contando para um cliente.',
    }[tipo];
    const catalogoAtivo = tipo === 'produto' && objetivo === 'compra';
    const conselhoObjetivo = {
      contato: 'Convide a pessoa a mandar uma mensagem ou pedir informações.',
      compra: catalogoAtivo
        ? 'A pessoa poderá escolher os produtos e enviar o pedido pelo WhatsApp. O pagamento é combinado por lá.'
        : 'Pedidos pelo WhatsApp são para produtos. Para serviços ou trabalhos, escolha “Entre em contato comigo”.',
      conhecer: 'Mostre seus trabalhos e deixe uma forma simples para a pessoa falar com você.',
      visita: 'Destaque o endereço, a região e o horário, se tiver.',
    }[objetivo];
    const conselhoFotos = {
      produtos: 'Use fotos claras do que você oferece, deixando o produto ou trabalho fácil de ver.',
      equipe: 'Mostre você, sua equipe ou o lugar onde atende.',
      ambas: 'Use fotos do que você oferece e também uma foto sua, da equipe ou do lugar.',
      nenhuma: 'Tudo bem começar sem fotos. Você pode usar uma cor e adicionar imagens depois.',
    }[fotosDisponiveis];
    document.getElementById('guia-resposta').textContent = `${conselhoTipo} ${conselhoObjetivo} ${conselhoFotos}`;
    document.getElementById('whatsapp-ajuda').textContent = catalogoAtivo
      ? 'Esse número vai receber os pedidos. Inclua 55, o DDD e o número.'
      : 'Se quiser receber mensagens por WhatsApp, inclua 55, o DDD e o número.';
    document.getElementById('ajuda-catalogo').textContent = catalogoAtivo
      ? 'Adicione o nome e o preço de cada produto. Você pode incluir mais de um.'
      : 'Comece pelo item mais importante. Você pode adicionar mais itens se quiser.';
    const nomeItem = {
      produto: 'Nome do produto',
      servico: 'Nome do serviço',
      portfolio: 'Nome do trabalho',
      local: 'Nome do produto ou serviço',
      outro: 'Nome do item',
    }[tipo];
    document.querySelectorAll('[name^="destaque-titulo-"]').forEach((campo) => {
      campo.closest('.campo').querySelector('span').textContent = nomeItem;
    });
    const resumoMaisItens = document.querySelector('[data-itens-adicionais] summary');
    resumoMaisItens.textContent = tipo === 'produto'
      ? 'Adicionar mais produtos (opcional)'
      : 'Adicionar mais itens (opcional)';
    document.querySelectorAll('[data-catalogo-preco]').forEach((campo) => {
      campo.hidden = !catalogoAtivo;
    });

    const dicasPorTipo = {
      produto: {
        abertura: 'Uma foto horizontal do produto mais conhecido ou de uma composição de itens.',
        destaque: 'Escolha uma foto de cada produto que quer apresentar.',
        sobre: 'Mostre quem prepara os produtos ou onde são feitos.',
        etapa: 'Uma foto da produção, embalagem ou entrega ajuda a explicar o processo.',
      },
      servico: {
        abertura: 'Mostre o resultado do serviço ou o espaço onde você atende.',
        destaque: 'Use fotos que mostrem os resultados de serviços diferentes.',
        sobre: 'Apresente você, sua equipe ou o local de atendimento.',
        etapa: 'Mostre uma parte do atendimento, sem expor clientes sem autorização.',
      },
      portfolio: {
        abertura: 'Escolha uma imagem que represente bem seu trabalho.',
        destaque: 'Mostre projetos diferentes e conte o que foi feito em cada um.',
        sobre: 'Uma foto sua ou do seu espaço ajuda as pessoas a conhecer você.',
        etapa: 'Mostre seu processo de trabalho ou uma etapa de um projeto.',
      },
      local: {
        abertura: 'Uma foto do espaço, da fachada ou do que você oferece no local.',
        destaque: 'Mostre produtos ou serviços disponíveis no seu negócio.',
        sobre: 'Apresente a equipe ou o espaço onde as pessoas serão recebidas.',
        etapa: 'Mostre como é o atendimento, a retirada ou a entrega.',
      },
      outro: {
        abertura: 'Escolha uma foto que ajude a pessoa a entender sua ideia.',
        destaque: 'Mostre exemplos concretos do que você oferece.',
        sobre: 'Uma foto sua, da equipe ou do espaço pode aproximar as pessoas.',
        etapa: 'Mostre uma parte do processo ou da experiência.',
      },
    }[tipo];
    const dicaSemFoto = 'Ainda não tem foto? Tudo bem: mantenha a imagem original ou escolha uma cor na etapa Visual.';
    const nomePorTipo = {
      produto: { destaque: 'Foto do produto', sobre: 'Foto de quem prepara ou vende', etapa: 'Foto da produção ou entrega' },
      servico: { destaque: 'Foto do serviço', sobre: 'Foto de quem atende', etapa: 'Foto do atendimento' },
      portfolio: { destaque: 'Foto de um projeto', sobre: 'Foto de quem realiza o trabalho', etapa: 'Foto do processo' },
      local: { destaque: 'Foto do negócio', sobre: 'Foto da equipe ou do espaço', etapa: 'Foto do atendimento' },
      outro: { destaque: 'Foto de um exemplo', sobre: 'Foto de quem está por trás', etapa: 'Foto de como funciona' },
    }[tipo];
    const preencherDica = (slot, nome, dica, reuso = '') => {
      const linha = document.querySelector(`[data-thumb="${slot}"]`).closest('.foto-editor');
      linha.querySelector('.foto-info b').textContent = nome;
      const explicacao = fotosDisponiveis === 'nenhuma' ? dicaSemFoto : dica;
      linha.querySelector('.foto-info small').textContent = [explicacao, reuso].filter(Boolean).join(' ');
    };
    preencherDica('foto-1', 'Foto principal do site', dicasPorTipo.abertura);
    preencherDica('foto-1-celular', 'Outra foto para celular (opcional)', 'Pode usar outra foto vertical para quem abre o site pelo celular.');
    preencherDica('foto-2', `${nomePorTipo.destaque} principal`, dicasPorTipo.destaque, 'Também aparece no passo 2 e como detalhe na apresentação.');
    preencherDica('foto-3', `Outra ${nomePorTipo.destaque.toLowerCase()}`, dicasPorTipo.destaque, 'Também aparece no passo 3.');
    preencherDica('foto-4', `Mais uma ${nomePorTipo.destaque.toLowerCase()}`, dicasPorTipo.destaque, 'Também aparece como detalhe na apresentação.');
    preencherDica('foto-5', nomePorTipo.sobre, dicasPorTipo.sobre);
    preencherDica('foto-6', nomePorTipo.etapa, dicasPorTipo.etapa);
    preencherDica('foto-8', `Outra ${nomePorTipo.destaque.toLowerCase()}`, dicasPorTipo.destaque);
  }

  function atualizarPreview() {
    const config = lerConfig();
    const doc = new DOMParser().parseFromString(templateHtml, 'text/html');
    const tituloSite = [config.escritorio || 'Sua marca', [config.categoria, config.cidade].filter(Boolean).join(' · ')].filter(Boolean).join(' — ');
    doc.title = tituloSite;
    const descSite = config.topoFrase || 'Conheça os produtos, serviços e informações desta marca.';
    const metaDesc = doc.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', descSite);
    [['og:type', 'website'], ['og:title', tituloSite], ['og:description', descSite]].forEach(([prop, val]) => {
      let m = doc.querySelector(`meta[property="${prop}"]`);
      if (!m) {
        m = doc.createElement('meta');
        m.setAttribute('property', prop);
        doc.head.appendChild(m);
      }
      m.setAttribute('content', val);
    });
    const base = doc.createElement('base');
    base.href = raiz.href;
    doc.head.prepend(base);
    const folha = doc.createElement('style');
    folha.textContent = templateCss;
    doc.querySelector('link[rel="stylesheet"][href="estilo.css"]')?.replaceWith(folha);
    doc.querySelector('link[rel="preload"][href^="fotos/"]')?.remove();
    const scriptPagina = doc.querySelector('script[src="pagina.js"]');
    if (scriptPagina) scriptPagina.src = new URL('pagina.js?v=lab4', raiz).href;

    const scriptConfig = doc.createElement('script');
    const configSegura = JSON.stringify(config).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
    scriptConfig.textContent = `window.RITO_LANDING = ${configSegura};`;
    doc.querySelector('script[src="config.js"]')?.replaceWith(scriptConfig);

    customFotos.forEach((imagem, slot) => {
      if (imagem.tipo !== 'upload') return;
      doc.querySelectorAll(`[data-foto="${slot}"]`).forEach((el) => {
        if (el.tagName === 'SOURCE') el.setAttribute('srcset', imagem.dataUrl);
        else el.setAttribute('src', imagem.dataUrl);
      });
    });
    frame.srcdoc = `<!doctype html>${doc.documentElement.outerHTML}`;
    estado.textContent = 'Prévia atualizada';
    atualizarChecklistESocial(config);
    agendarSalvarRascunho();
  }

  function agendarPreview() {
    if (inicializando) return;
    estado.textContent = 'Atualizando prévia…';
    clearTimeout(timerPreview);
    timerPreview = setTimeout(atualizarPreview, 180);
  }

  function normalizarImagem(arquivo, slot) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(arquivo);
      const imagem = new Image();
      imagem.onload = () => {
        const max = slot === 'logo' ? 600 : (slot === 'foto-1' || slot === 'foto-1-celular' ? 2400 : 1800);
        const escala = Math.min(1, max / Math.max(imagem.naturalWidth, imagem.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(imagem.naturalWidth * escala));
        canvas.height = Math.max(1, Math.round(imagem.naturalHeight * escala));
        const contexto = canvas.getContext('2d');
        if (!contexto) {
          URL.revokeObjectURL(url);
          reject(new Error('Não foi possível processar essa imagem.'));
          return;
        }
        contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (!blob) {
            reject(new Error('Não foi possível converter essa imagem.'));
            return;
          }
          const leitor = new FileReader();
          leitor.onload = () => resolve({ tipo: 'upload', blob, dataUrl: leitor.result });
          leitor.onerror = () => reject(new Error('Não foi possível ler a imagem convertida.'));
          leitor.readAsDataURL(blob);
        }, 'image/webp', 0.88);
      };
      imagem.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('O arquivo não pôde ser aberto como imagem.'));
      };
      imagem.src = url;
    });
  }

  function carregarImagem(url) {
    return new Promise((resolve, reject) => {
      const imagem = new Image();
      const temporizador = setTimeout(() => reject(new Error('A foto demorou para abrir. Confira o link e tente de novo.')), 12000);
      imagem.onload = () => {
        clearTimeout(temporizador);
        if (!imagem.naturalWidth || !imagem.naturalHeight) {
          reject(new Error('Esse endereço não parece levar a uma foto. Use um link direto para a imagem.'));
          return;
        }
        resolve();
      };
      imagem.onerror = () => {
        clearTimeout(temporizador);
        reject(new Error('Não foi possível abrir a foto. Confira se o link funciona e está público.'));
      };
      imagem.src = url;
    });
  }

  async function usarLinkFoto(slot) {
    const campo = document.querySelector(`[data-url-foto="${slot}"]`);
    const valor = campo.value.trim();
    let url;
    try {
      url = new URL(valor);
    } catch {
      estado.textContent = 'Cole um link de imagem válido.';
      return;
    }
    if (url.protocol !== 'https:' || url.username || url.password) {
      estado.textContent = 'Use um link público que comece com https://.';
      return;
    }
    if (url.href.length > 2048) {
      estado.textContent = 'Esse link está muito comprido. Use um link menor.';
      return;
    }
    estado.textContent = 'Abrindo a foto…';
    try {
      await carregarImagem(url.href);
      customFotos.set(slot, { tipo: 'url', url: url.href });
      document.querySelector(`[data-thumb="${slot}"]`).src = url.href;
      const arquivo = document.querySelector(`input[data-foto="${slot}"]`);
      if (arquivo) arquivo.value = '';
      atualizarPreview();
      estado.textContent = 'Foto adicionada. O link precisa continuar público.';
    } catch (erro) {
      estado.textContent = erro instanceof Error ? erro.message : 'Falha ao carregar a imagem.';
    }
  }

  function restaurarFoto(slot) {
    customFotos.delete(slot);
    const foto = fotos.find((item) => item.slot === slot);
    if (!foto) return;
    document.querySelector(`[data-thumb="${slot}"]`).src = imagemInicial(slot);
    document.querySelector(`[data-url-foto="${slot}"]`).value = '';
    const arquivo = document.querySelector(`input[data-foto="${slot}"]`);
    if (arquivo) arquivo.value = '';
    atualizarPreview();
  }

  const crcTabela = (() => {
    const tabela = new Uint32Array(256);
    for (let n = 0; n < 256; n += 1) {
      let c = n;
      for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      tabela[n] = c >>> 0;
    }
    return tabela;
  })();

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = crcTabela[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  function dataHoraZip() {
    const agora = new Date();
    return {
      data: ((agora.getFullYear() - 1980) << 9) | ((agora.getMonth() + 1) << 5) | agora.getDate(),
      hora: (agora.getHours() << 11) | (agora.getMinutes() << 5) | Math.floor(agora.getSeconds() / 2),
    };
  }

  function criarZip(arquivos) {
    const encoder = new TextEncoder();
    const local = [];
    const central = [];
    let offset = 0;
    const tempo = dataHoraZip();
    arquivos.forEach(({ nome, bytes }) => {
      const nomeBytes = encoder.encode(nome);
      const crc = crc32(bytes);
      const header = new Uint8Array(30 + nomeBytes.length);
      const view = new DataView(header.buffer);
      view.setUint32(0, 0x04034b50, true);
      view.setUint16(4, 20, true);
      view.setUint16(6, 0x0800, true);
      view.setUint16(8, 0, true);
      view.setUint16(10, tempo.hora, true);
      view.setUint16(12, tempo.data, true);
      view.setUint32(14, crc, true);
      view.setUint32(18, bytes.length, true);
      view.setUint32(22, bytes.length, true);
      view.setUint16(26, nomeBytes.length, true);
      header.set(nomeBytes, 30);
      local.push(header, bytes);

      const diretorio = new Uint8Array(46 + nomeBytes.length);
      const dv = new DataView(diretorio.buffer);
      dv.setUint32(0, 0x02014b50, true);
      dv.setUint16(4, 20, true);
      dv.setUint16(6, 20, true);
      dv.setUint16(8, 0x0800, true);
      dv.setUint16(10, 0, true);
      dv.setUint16(12, tempo.hora, true);
      dv.setUint16(14, tempo.data, true);
      dv.setUint32(16, crc, true);
      dv.setUint32(20, bytes.length, true);
      dv.setUint32(24, bytes.length, true);
      dv.setUint16(28, nomeBytes.length, true);
      dv.setUint32(42, offset, true);
      diretorio.set(nomeBytes, 46);
      central.push(diretorio);
      offset += header.length + bytes.length;
    });

    const centralSize = central.reduce((sum, item) => sum + item.length, 0);
    const fim = new Uint8Array(22);
    const endView = new DataView(fim.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(8, arquivos.length, true);
    endView.setUint16(10, arquivos.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);
    return new Blob([...local, ...central, fim], { type: 'application/zip' });
  }

  async function baixarSite() {
    const botao = document.getElementById('baixar');
    const anterior = document.getElementById('pacote-pronto');
    if (anterior) {
      URL.revokeObjectURL(anterior.querySelector('a').href);
      anterior.remove();
    }
    clearTimeout(timerPreview);
    botao.disabled = true;
    estado.textContent = 'Preparando seu site…';
    try {
      const config = lerConfig();
      if (!config.escritorio) throw new Error('Escreva o nome do seu negócio para continuar.');
      if (!linkAcaoValido(config.ctaUrl)) throw new Error('O link do botão não parece correto. Use um link de site que comece com https:// ou deixe em branco.');
      if (config.email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(config.email)) throw new Error('Confira se o e-mail foi escrito corretamente.');
      if (config.whatsapp && !/^\+?\d{10,15}$/.test(config.whatsapp.replace(/[\s().-]/g, ''))) throw new Error('Confira o WhatsApp. Inclua o código do país, o DDD e o número.');
      const linksBioValidos = config.linksBio.filter((link) => link.titulo && link.url && linkAcaoValido(link.url));
      const linkBioIncompleto = config.linksBio.find((link) => (link.titulo || link.url)
        && (!link.titulo || !link.url || !linkAcaoValido(link.url)));
      if (linkBioIncompleto) throw new Error('Confira os links da página: cada um precisa de um nome e um endereço válido que comece com https://.');
      if (!config.email && !config.whatsapp && !config.ctaUrl && !(config.modelo === 'bio' && linksBioValidos.length)) {
        throw new Error('Adicione um WhatsApp, um e-mail ou um link para as pessoas falarem com você.');
      }
      if (config.catalogo.ativo) {
        if (!config.whatsapp || !/^\+?\d{11,15}$/.test(config.whatsapp.replace(/[\s().-]/g, ''))) {
          throw new Error('Para receber pedidos, informe seu WhatsApp com o código do país, o DDD e o número. Ex.: 5511999999999.');
        }
        const produtos = config.destaques.filter((item) => item.titulo || item.descricao || item.preco);
        if (!produtos.length) throw new Error('Adicione pelo menos um produto para receber pedidos.');
        const incompleto = produtos.find((item) => !item.titulo || !Number.isFinite(item.preco) || item.preco <= 0);
        if (incompleto) throw new Error('Cada produto precisa de um nome e um preço maior que zero.');
      }
      customFotos.forEach((imagem, slot) => {
        if (imagem.tipo === 'upload' && imagem.blob) config.imagens[slot] = { arquivo: `fotos/personalizadas/${slot}.webp` };
      });

      const imagensModelo = [...new Set(Object.values(config.imagens).filter((valor) =>
        typeof valor === 'string' && /^fotos\/modelos\/photo-[a-zA-Z0-9-]+\.webp$/.test(valor)
      ))];
      const caminhos = [
        'index.html', 'privacidade.html', 'estilo.css', 'pagina.js', 'favicon.svg', 'CREDITOS.md',
        'fontes/OFL.txt', 'fontes/instrument-serif.woff2', 'fontes/instrument-serif-italico.woff2',
        'fontes/inter-tight.woff2', 'fontes/jakarta.woff2', 'fontes/playfair-display.woff2', 'fontes/bebas-neue.woff2',
        ...new Set(fotos.map((foto) => `fotos/${foto.file}`)),
        ...imagensModelo,
      ];
      const encoder = new TextEncoder();
      const arquivos = await Promise.all(caminhos.map(async (caminho) => {
        const resposta = await fetch(new URL(caminho, raiz));
        if (!resposta.ok) throw new Error(`Não foi possível carregar ${caminho} (HTTP ${resposta.status}).`);
        const bytes = new Uint8Array(await resposta.arrayBuffer());
        return { nome: caminho, bytes };
      }));
      const imagensEnviadas = await Promise.all([...customFotos.entries()]
        .filter(([, imagem]) => imagem.tipo === 'upload' && imagem.blob)
        .map(async ([slot, imagem]) => ({
          nome: `fotos/personalizadas/${slot}.webp`,
          bytes: new Uint8Array(await imagem.blob.arrayBuffer()),
        })));
      arquivos.push(...imagensEnviadas);
      arquivos.push({ nome: 'config.js', bytes: encoder.encode(`// Configuração gerada no navegador.\nwindow.RITO_LANDING = ${JSON.stringify(config, null, 2)};\n`) });
      const creditos = [
        '# Créditos e licenças',
        '',
        'As ilustrações abstratas padrão foram criadas para este modelo.',
        '',
        'Instrument Serif e Inter Tight são licenciadas pela SIL Open Font License 1.1. O texto da licença está em `fontes/OFL.txt`.',
        '',
        'As fotos de exemplo abaixo são do Unsplash e estão licenciadas sob a Unsplash License. Os arquivos usados neste site estão incluídos em `fotos/modelos/`.',
        'Licença: https://unsplash.com/license',
        ...imagensModelo.map((caminho) => {
          const id = caminho.split('/').pop().replace(/\.webp$/, '');
          return `- [Foto ${id}](https://unsplash.com/photos/${id})`;
        }),
        '',
        'As imagens enviadas ou vinculadas por URL foram escolhidas por quem criou o site. Confirme que você tem autorização de uso antes de publicar.',
        '',
      ].join('\n');
      const creditosExistentes = arquivos.findIndex((arquivo) => arquivo.nome === 'CREDITOS.md');
      arquivos[creditosExistentes] = { nome: 'CREDITOS.md', bytes: encoder.encode(creditos) };
      const pacote = criarZip(arquivos);
      const endereco = URL.createObjectURL(pacote);
      const link = document.createElement('a');
      const slug = config.escritorio.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'meu-site';
      link.href = endereco;
      link.download = `${slug}-site.zip`;
      const opcoes = document.createElement('div');
      opcoes.id = 'pacote-pronto';
      link.textContent = 'Salvar ZIP';
      link.className = 'botao botao-baixar';
      opcoes.append(link);
      const arquivo = typeof File === 'function' ? new File([pacote], link.download, {type: pacote.type}) : null;
      if (arquivo && navigator.canShare?.({files:[arquivo]})) {
        const compartilhar = document.createElement('button');
        compartilhar.type = 'button';
        compartilhar.className = 'botao';
        compartilhar.textContent = 'Compartilhar arquivo';
        compartilhar.onclick = async () => {
          try { await navigator.share({files:[arquivo]}); }
          catch (error) {
            if (error.name !== 'AbortError') estado.textContent = 'Use Salvar ZIP ou abra no navegador externo.';
          }
        };
        opcoes.append(compartilhar);
      }
      estado.after(opcoes);
      link.click();
      estado.textContent = 'ZIP pronto. Se o download não iniciar, toque em Salvar ZIP ou abra no navegador externo.';
      opcoes.scrollIntoView({block:'nearest'});
    } catch (erro) {
      estado.textContent = erro instanceof Error ? erro.message : 'Falha ao preparar o pacote.';
      estado.scrollIntoView({block:'center'});
    } finally {
      botao.disabled = false;
    }
  }

  function ligarEventos() {
    const botoesEtapa = [...document.querySelectorAll('[data-aba]')];
    const paineisEtapa = [...document.querySelectorAll('[data-painel]')];
    const nomesEtapa = {
      modelo: 'Modelo',
      conteudo: 'Textos',
      aparencia: 'Visual',
      fotos: 'Fotos',
      publicar: 'Publicar',
    };
    const statusEtapa = document.getElementById('etapa-status');
    const voltarEtapa = document.querySelector('[data-etapa-voltar]');
    const continuarEtapa = document.querySelector('[data-etapa-continuar]');
    const selecionarEtapa = (nome, focar = false) => {
      botoesEtapa.forEach((botao) => {
        const ativo = botao.dataset.aba === nome;
        botao.classList.toggle('ativa', ativo);
        if (ativo) botao.setAttribute('aria-current', 'step');
        else botao.removeAttribute('aria-current');
      });
      paineisEtapa.forEach((painel) => {
        painel.hidden = painel.dataset.painel !== nome;
        painel.classList.toggle('ativa', !painel.hidden);
      });
      const indice = botoesEtapa.findIndex((botao) => botao.dataset.aba === nome);
      if (indice < 0) return;
      statusEtapa.textContent = `Etapa ${indice + 1} de ${botoesEtapa.length}: ${nomesEtapa[nome]}`;
      voltarEtapa.hidden = indice === 0;
      continuarEtapa.textContent = indice === botoesEtapa.length - 1
        ? 'Baixar meu site (.zip)'
        : `Continuar para ${nomesEtapa[botoesEtapa[indice + 1].dataset.aba].toLowerCase()}`;
      if (focar) {
        const titulo = paineisEtapa[indice].querySelector('h2');
        if (titulo) {
          titulo.setAttribute('tabindex', '-1');
          titulo.focus({ preventScroll: true });
        }
      }
    };
    selecionarEtapaGlobal = selecionarEtapa;

    document.querySelectorAll('[data-aba]').forEach((botao) => {
      botao.addEventListener('click', () => selecionarEtapa(botao.dataset.aba, true));
    });

    voltarEtapa.addEventListener('click', () => {
      const indice = botoesEtapa.findIndex((botao) => botao.hasAttribute('aria-current'));
      if (indice > 0) selecionarEtapa(botoesEtapa[indice - 1].dataset.aba, true);
    });
    continuarEtapa.addEventListener('click', () => {
      const indice = botoesEtapa.findIndex((botao) => botao.hasAttribute('aria-current'));
      if (indice === botoesEtapa.length - 1) {
        baixarSite();
        return;
      }
      selecionarEtapa(botoesEtapa[indice + 1].dataset.aba, true);
    });

    const tipoNegocio = document.querySelector('[data-cerebro="tipo"]');
    const objetivoSite = document.querySelector('[data-cerebro="objetivo"]');
    tipoNegocio.addEventListener('change', () => {
      if (!objetivoEscolhido) {
        objetivoSite.value = {
          produto: 'compra',
          servico: 'contato',
          portfolio: 'conhecer',
          local: 'visita',
          outro: 'contato',
        }[tipoNegocio.value];
      }
      atualizarGuia();
    });
    objetivoSite.addEventListener('change', () => {
      objetivoEscolhido = true;
      atualizarGuia();
    });
    document.querySelector('[data-cerebro="fotos"]').addEventListener('change', atualizarGuia);

    document.querySelectorAll('input[name="modelo"]').forEach((campo) => {
      campo.addEventListener('change', () => {
        if (!campo.checked || campo.value === modeloAtual) return;
        const modeloAnterior = modeloAtual;
        if (houveEdicao && !confirm('Trocar o modelo vai substituir os textos, cores, fotos e itens preenchidos. Quer continuar?')) {
          document.querySelector(`input[name="modelo"][value="${modeloAnterior}"]`).checked = true;
          return;
        }
        customFotos.clear();
        aplicarForm(configDoModelo(campo.value));
        houveEdicao = false;
        atualizarGuia();
        agendarPreview();
      });
    });

    form.addEventListener('input', () => {
      if (!inicializando) houveEdicao = true;
      agendarPreview();
    });
    form.addEventListener('change', () => {
      if (!inicializando) houveEdicao = true;
      agendarPreview();
    });
    form.addEventListener('submit', (evento) => evento.preventDefault());
    form.addEventListener('change', async (evento) => {
      const input = evento.target.closest('input[type="file"][data-foto]');
      if (!input || !input.files?.[0]) return;
      estado.textContent = 'Preparando sua foto…';
      try {
        const imagem = await normalizarImagem(input.files[0], input.dataset.foto);
        customFotos.set(input.dataset.foto, imagem);
        document.querySelector(`[data-url-foto="${input.dataset.foto}"]`).value = '';
        document.querySelector(`[data-thumb="${input.dataset.foto}"]`).src = imagem.dataUrl;
        atualizarPreview();
      } catch (erro) {
        estado.textContent = erro instanceof Error ? erro.message : 'Não foi possível preparar a foto.';
      }
    });
    form.addEventListener('click', (evento) => {
      const botaoLink = evento.target.closest('[data-usar-link-foto]');
      if (botaoLink) void usarLinkFoto(botaoLink.dataset.usarLinkFoto);
      const botaoOriginal = evento.target.closest('[data-restaurar-foto]');
      if (botaoOriginal) restaurarFoto(botaoOriginal.dataset.restaurarFoto);
    });

    document.getElementById('baixar').addEventListener('click', baixarSite);
    document.querySelectorAll('[data-baixar-aba]').forEach((b) => b.addEventListener('click', baixarSite));

    // Presets "Preenche pra mim" (6 nichos prontos)
    document.querySelectorAll('[data-nicho]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.nicho;
        const preset = nichosProntos[id];
        if (!preset) return;
        document.querySelectorAll('[data-nicho]').forEach((el) => el.classList.toggle('ativo', el === btn));
        const base = configDoModelo(preset.modelo);
        const mesclado = {
          ...base,
          ...preset,
          cores: { ...base.cores, ...preset.cores },
          visual: { ...base.visual, ...preset.visual },
          imagens: { ...base.imagens, ...preset.imagens },
          destaques: preset.destaques || base.destaques,
          linksBio: preset.linksBio || base.linksBio,
          _guiaTipo: preset.tipo,
          _guiaObjetivo: preset.objetivo,
        };
        customFotos.clear();
        aplicarForm(mesclado);
        atualizarGuia();
        houveEdicao = true;
        atualizarPreview();
        estado.textContent = `Preset "${btn.querySelector('b')?.textContent || id}" aplicado!`;
      });
    });

    // 6 Direções de Arte
    document.querySelectorAll('[data-arte-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const arte = btn.dataset.arteOpt;
        const spec = direcoesArte[arte];
        if (!spec) return;
        form.elements.namedItem('visual-arte').value = arte;
        form.elements.namedItem('cor-papel').value = spec.papel;
        form.elements.namedItem('cor-tinta').value = spec.tinta;
        form.elements.namedItem('cor-cobre').value = spec.cobre;
        if (spec.fonte && form.elements.namedItem('visual-fonte')) {
          form.elements.namedItem('visual-fonte').value = spec.fonte;
        }
        houveEdicao = true;
        atualizarControlesVisuais();
        agendarPreview();
      });
    });

    // 4 Fontes pareadas
    document.querySelectorAll('[data-fonte-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        form.elements.namedItem('visual-fonte').value = btn.dataset.fonteOpt;
        houveEdicao = true;
        atualizarControlesVisuais();
        agendarPreview();
      });
    });

    // 4 Ritmos de animação
    document.querySelectorAll('[data-mov-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        form.elements.namedItem('visual-movimento').value = btn.dataset.movOpt;
        houveEdicao = true;
        atualizarControlesVisuais();
        agendarPreview();
      });
    });

    // Upload e remoção de Logo
    const logoUpload = document.getElementById('logo-upload');
    const logoRemover = document.getElementById('logo-remover');
    if (logoUpload) {
      logoUpload.addEventListener('change', async () => {
        if (!logoUpload.files?.[0]) return;
        estado.textContent = 'Otimizando sua logo…';
        try {
          const imagem = await normalizarImagem(logoUpload.files[0], 'logo');
          customFotos.set('logo', imagem);
          atualizarLogoUi();
          houveEdicao = true;
          atualizarPreview();
          estado.textContent = 'Logo adicionada ao topo do site!';
        } catch (err) {
          estado.textContent = err instanceof Error ? err.message : 'Não foi possível carregar a logo.';
        }
      });
    }
    if (logoRemover) {
      logoRemover.addEventListener('click', () => {
        customFotos.delete('logo');
        if (logoUpload) logoUpload.value = '';
        atualizarLogoUi();
        houveEdicao = true;
        atualizarPreview();
        estado.textContent = 'Logo removida.';
      });
    }

    // Galeria de fotos prontas (categorias e slot)
    document.querySelectorAll('[data-gcat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        categoriaGaleriaAtual = btn.dataset.gcat || 'gastronomia';
        document.querySelectorAll('[data-gcat]').forEach((b) => b.classList.toggle('ativa', b === btn));
        renderizarGaleriaCurada();
      });
    });
    document.getElementById('galeria-slot')?.addEventListener('change', renderizarGaleriaCurada);

    // Restaurar modelo padrão (limpar rascunho local)
    const btnLimparRascunho = document.getElementById('limpar-rascunho');
    if (btnLimparRascunho) {
      btnLimparRascunho.addEventListener('click', () => {
        if (!confirm('Restaurar o modelo padrão e apagar o rascunho salvo neste aparelho?')) return;
        try { localStorage.removeItem(DRAFT_KEY); } catch {}
        customFotos.clear();
        aplicarForm(configDoModelo('loja'));
        atualizarGuia();
        houveEdicao = false;
        atualizarPreview();
        if (selecionarEtapaGlobal) selecionarEtapaGlobal('modelo', false);
        estado.textContent = 'Modelo padrão restaurado.';
      });
    }

    // Toque direto na prévia -> foca o campo correspondente no editor
    window.addEventListener('message', (ev) => {
      const msg = ev.data;
      if (!msg || msg.tipo !== 'vydo-editar-campo') return;
      if (typeof window.__vydoSetMobileView === 'function') {
        window.__vydoSetMobileView('editor');
      }
      if (msg.aba && selecionarEtapaGlobal) {
        selecionarEtapaGlobal(msg.aba, false);
      }
      const alvo = form.elements.namedItem(msg.campo) || document.getElementById(msg.campo);
      if (alvo && alvo instanceof HTMLElement) {
        let det = alvo.closest('details');
        while (det) {
          det.open = true;
          det = det.parentElement?.closest('details') || null;
        }
        alvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
        alvo.focus({ preventScroll: true });
        alvo.classList.remove('vydo-campo-foco');
        void alvo.offsetWidth;
        alvo.classList.add('vydo-campo-foco');
      }
    });

    document.querySelectorAll('[data-largura]').forEach((botao) => {
      botao.addEventListener('click', () => {
        document.querySelectorAll('[data-largura]').forEach((item) => {
          const ativo = item === botao;
          item.classList.toggle('ativa', ativo);
          item.setAttribute('aria-pressed', String(ativo));
        });
        frame.style.width = botao.dataset.largura;
      });
    });
  }

  async function iniciar() {
    try {
      const [html, css] = await Promise.all([
        fetch(new URL('index.html', raiz), { cache: 'no-store' }),
        fetch(new URL('estilo.css', raiz), { cache: 'no-store' }),
      ]);
      if (!html.ok || !css.ok) throw new Error('Não foi possível carregar o modelo. Confira se a pasta inteira está hospedada.');
      templateHtml = await html.text();
      templateCss = await css.text();
      montarPaletasCores();
      const rascunho = carregarRascunhoLocal();
      if (rascunho) {
        aplicarForm({ ...configDoModelo(rascunho.modelo), ...rascunho });
        houveEdicao = true;
      } else {
        aplicarForm(configDoModelo(modeloAtual));
      }
      atualizarGuia();
      renderizarGaleriaCurada();
      ligarEventos();
      inicializando = false;
      atualizarPreview();
      if (rascunho) estado.textContent = 'Rascunho restaurado automaticamente';
    } catch (erro) {
      estado.textContent = erro instanceof Error ? erro.message : 'Falha ao iniciar o gerador.';
      frame.srcdoc = '<!doctype html><meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">Não foi possível carregar a prévia. Verifique a hospedagem do modelo.</p>';
    }
  }

  iniciar();
})();
