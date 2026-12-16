// Comportamentos da página, preenchimento por config.js e envio do formulário para a API do Rito.
//
// data-mover            o elemento anda com o scroll (parallax)
//   data-y="90"         quantos pixels ele desliza enquanto atravessa a tela (negativo = sobe)
//   data-giro="8"       quantos graus ele gira no mesmo trecho
//   data-escala="0.06"  quanto ele cresce (0.06 = 6%)
(function () {
  const cfg = window.RITO_LANDING || null;
  const quantidadesPedido = new Map();
  let catalogoPedido = { ativo: false, whatsapp: '', marca: '', produtos: new Map() };

  function mostrar(el, visivel) {
    el.hidden = !visivel;
    el.style.display = visivel ? '' : 'none';
  }

  function imagemHttps(valor) {
    if (typeof valor !== 'string' || valor.length > 2048) return null;
    try {
      const url = new URL(valor);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch {
      return null;
    }
  }

  function enderecoImagem(valor, slot) {
    if (typeof valor === 'string') {
      if (/^data:image\/(webp|png|jpeg|jpg|svg\+xml);base64,/i.test(valor)) {
        return valor;
      }
      const remota = imagemHttps(valor);
      if (remota) return remota;
      if (/^fotos\/modelos\/photo-[a-zA-Z0-9-]+\.webp$/.test(valor)) {
        return new URL(valor, document.baseURI).href;
      }
      return null;
    }
    if (valor && typeof valor === 'object' && !Array.isArray(valor)
      && valor.arquivo === `fotos/personalizadas/${slot}.webp`) {
      return new URL(valor.arquivo, document.baseURI).href;
    }
    return null;
  }

  function linkAcao(valor, dados) {
    if (typeof valor !== 'string' || !valor.trim()) {
      const whatsapp = String(dados?.whatsapp || '').replace(/\D/g, '');
      if (/^\d{10,15}$/.test(whatsapp)) return `https://wa.me/${whatsapp}`;
      if (typeof dados?.email === 'string' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(dados.email)) {
        return `mailto:${dados.email}`;
      }
      return '#contato';
    }
    const texto = valor.trim();
    if (/^#[a-zA-Z0-9_-]+$/.test(texto)) return texto;
    try {
      const url = new URL(texto);
      if (url.protocol === 'https:' && url.hostname && !url.username && !url.password) return url.href;
      if (url.protocol === 'mailto:' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(url.pathname)) return url.href;
      if (url.protocol === 'tel:' && /^\+?[\d(). -]+$/.test(url.pathname) && /^\d{7,15}$/.test(url.pathname.replace(/\D/g, ''))) return url.href;
      return '#contato';
    } catch {
      return '#contato';
    }
  }

  function linkBioUrl(valor) {
    if (typeof valor !== 'string' || !valor.trim() || valor.length > 2048) return null;
    try {
      const url = new URL(valor.trim(), document.baseURI);
      if (url.protocol === 'https:' && url.hostname && !url.username && !url.password) return url.href;
      if (url.protocol === 'mailto:' && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(url.pathname)) return url.href;
      if (url.protocol === 'tel:' && /^\+?[\d(). -]+$/.test(url.pathname) && /^\d{7,15}$/.test(url.pathname.replace(/\D/g, ''))) return url.href;
      if (url.origin === location.origin && /^#[a-zA-Z0-9_-]+$/.test(valor.trim())) return url.hash;
      return null;
    } catch {
      return null;
    }
  }

  const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  function produtoValido(item) {
    return item && typeof item.titulo === 'string' && item.titulo.trim()
      && Number.isFinite(Number(item.preco)) && Number(item.preco) > 0;
  }

  function atualizarCarrinho() {
    const lista = document.querySelector('[data-carrinho-itens]');
    const totalEl = document.querySelector('[data-carrinho-total]');
    const vazio = document.querySelector('[data-carrinho-vazio]');
    const enviar = document.querySelector('[data-enviar-pedido]');
    const status = document.querySelector('[data-pedido-status]');
    if (!lista || !totalEl || !vazio || !enviar) return;

    lista.textContent = '';
    let total = 0;
    let quantidadeItens = 0;
    [...quantidadesPedido.entries()].forEach(([indice, quantidade]) => {
      const produto = catalogoPedido.produtos.get(indice);
      if (!produto || quantidade < 1) {
        quantidadesPedido.delete(indice);
        return;
      }
      const subtotal = produto.preco * quantidade;
      total += subtotal;
      quantidadeItens += quantidade;

      const linha = document.createElement('li');
      linha.className = 'pedido-linha';
      const nome = document.createElement('div');
      nome.className = 'pedido-produto';
      const titulo = document.createElement('strong');
      titulo.textContent = produto.titulo;
      const unitario = document.createElement('small');
      unitario.textContent = `${moeda.format(produto.preco)} cada`;
      nome.append(titulo, unitario);

      const controles = document.createElement('div');
      controles.className = 'pedido-quantidade';
      const menos = document.createElement('button');
      menos.type = 'button';
      menos.dataset.carrinhoMenos = String(indice);
      menos.setAttribute('aria-label', `Remover uma unidade de ${produto.titulo}`);
      menos.textContent = '−';
      const qtd = document.createElement('span');
      qtd.textContent = String(quantidade);
      const mais = document.createElement('button');
      mais.type = 'button';
      mais.dataset.carrinhoMais = String(indice);
      mais.setAttribute('aria-label', `Adicionar uma unidade de ${produto.titulo}`);
      mais.textContent = '+';
      controles.append(menos, qtd, mais);

      const subtotalEl = document.createElement('span');
      subtotalEl.className = 'pedido-subtotal';
      subtotalEl.textContent = moeda.format(subtotal);
      linha.append(nome, controles, subtotalEl);
      lista.append(linha);
    });

    totalEl.textContent = moeda.format(total);
    mostrar(vazio, quantidadeItens === 0);
    enviar.setAttribute('aria-disabled', String(quantidadeItens === 0));
    if (status && quantidadeItens === 0) status.textContent = '';
  }

  function configurarCarrinho(dados, destaques) {
    const catalogoAtivo = dados.catalogo?.ativo === true;
    const whatsapp = String(dados.whatsapp || '').replace(/\D/g, '');
    const produtos = new Map();
    if (Array.isArray(destaques)) {
      destaques.forEach((item, indice) => {
        if (produtoValido(item)) {
          produtos.set(indice, { titulo: item.titulo.trim(), preco: Number(item.preco) });
        }
      });
    }
    catalogoPedido = {
      ativo: catalogoAtivo && /^\d{11,15}$/.test(whatsapp),
      whatsapp,
      marca: dados.escritorio || dados.marca || 'minha compra',
      produtos,
    };
    if (!catalogoPedido.ativo) quantidadesPedido.clear();
    const carrinho = document.querySelector('[data-carrinho]');
    if (carrinho) mostrar(carrinho, catalogoPedido.ativo && produtos.size > 0);
    document.querySelectorAll('[data-adicionar]').forEach((botao) => {
      botao.hidden = !catalogoPedido.ativo || !produtos.has(Number(botao.dataset.adicionar));
      const produto = produtos.get(Number(botao.dataset.adicionar));
      if (produto) botao.setAttribute('aria-label', `Adicionar ${produto.titulo} ao pedido`);
    });
    atualizarCarrinho();
  }

  // Aplica os dados do editor ou da integração existente nos campos marcados.
  // com data-cfg*. Propriedade ausente mantém o HTML; valor explicitamente vazio oculta o campo.
  function aplicar(dados) {
    if (!dados) return;
    const modelos = ['loja', 'catalogo', 'portfolio', 'bio', 'institucional'];
    document.body.dataset.modelo = modelos.includes(dados.modelo) ? dados.modelo : 'institucional';
    if (dados.imagens && typeof dados.imagens === 'object' && !Array.isArray(dados.imagens)) {
      document.querySelectorAll('[data-foto]').forEach((el) => {
        const endereco = enderecoImagem(dados.imagens[el.dataset.foto], el.dataset.foto);
        if (!endereco) return;
        if (el.tagName === 'SOURCE') el.srcset = endereco;
        else if (el.tagName === 'IMG') el.src = endereco;
      });
    }
    const marca = dados.escritorio || dados.marca;
    if (marca) {
      const contexto = [dados.categoria || 'Marca', dados.cidade].filter(Boolean).join(' · ');
      document.title = `${marca}${contexto ? ` · ${contexto}` : ''}`;
    }
    const contextoTopo = document.querySelector('.topo .olho');
    if (contextoTopo) mostrar(contextoTopo, !!(dados.categoria || dados.cidade));
    const cidadeTopo = document.querySelector('.topo-cidade');
    if (cidadeTopo && typeof dados.cidade === 'string') cidadeTopo.textContent = dados.cidade;
    if (dados.topoFrase) {
      const descricao = document.querySelector('meta[name="description"]');
      if (descricao) descricao.content = dados.topoFrase;
    }
    if (dados.cores && typeof dados.cores === 'object') {
      const propriedades = { papel: '--papel', tinta: '--tinta', cobre: '--cobre' };
      Object.entries(propriedades).forEach(([chave, propriedade]) => {
        if (/^#[0-9a-f]{6}$/i.test(dados.cores[chave] || '')) {
          document.documentElement.style.setProperty(propriedade, dados.cores[chave]);
        }
      });
    }
    if (dados.visual && typeof dados.visual === 'object') {
      document.querySelector('.topo')?.classList.toggle('sem-foto', dados.visual.hero === 'cor');
      document.querySelectorAll('.cartao-area').forEach((cartao) => {
        cartao.classList.toggle('sem-foto', dados.visual.destaques === 'cor');
      });
      const artes = ['editorial', 'luxo', 'neon', 'organico', 'tech', 'comercial'];
      const fontes = ['editorial', 'moderno', 'impacto', 'classico'];
      const movimentos = ['suave', 'editorial', 'dinamico', 'nenhum'];
      if (artes.includes(dados.visual.arte)) document.body.dataset.arte = dados.visual.arte;
      else delete document.body.dataset.arte;
      if (fontes.includes(dados.visual.fonte)) document.body.dataset.fonte = dados.visual.fonte;
      else document.body.dataset.fonte = 'editorial';
      if (movimentos.includes(dados.visual.movimento)) document.body.dataset.movimento = dados.visual.movimento;
      else document.body.dataset.movimento = 'suave';
    }
    const logoImg = document.querySelector('[data-logo-marca]');
    if (logoImg) {
      const logoSrc = enderecoImagem(dados.imagens?.logo, 'logo');
      if (logoSrc) {
        logoImg.src = logoSrc;
        logoImg.alt = marca || 'Logo';
        mostrar(logoImg, true);
      } else {
        logoImg.removeAttribute('src');
        mostrar(logoImg, false);
      }
    }
    document.querySelectorAll('[data-cfg]').forEach((el) => {
      const valor = dados[el.dataset.cfg];
      if (typeof valor === 'string') {
        mostrar(el, !!valor.trim());
        if (valor.trim()) el.textContent = valor;
      }
    });
    document.querySelectorAll('[data-cfg-cta-url]').forEach((el) => {
      el.href = linkAcao(dados.ctaUrl, dados);
    });
    document.querySelectorAll('[data-cfg-bio-links]').forEach((lista) => {
      lista.textContent = '';
      (Array.isArray(dados.linksBio) ? dados.linksBio : []).slice(0, 4).forEach((link) => {
        const titulo = typeof link?.titulo === 'string' ? link.titulo.trim() : '';
        const endereco = linkBioUrl(link?.url);
        if (!titulo || !endereco) return;
        const ancora = document.createElement('a');
        ancora.href = endereco;
        ancora.textContent = titulo;
        if (/^https:/.test(endereco)) {
          ancora.target = '_blank';
          ancora.rel = 'noopener noreferrer';
        }
        lista.append(ancora);
      });
      mostrar(lista, lista.children.length > 0);
    });
    document.querySelectorAll('[data-cfg-alt]').forEach((el) => {
      const valor = dados[el.dataset.cfgAlt];
      if (typeof valor === 'string') el.alt = valor.trim();
    });
    document.querySelectorAll('[data-cfg-opcional]').forEach((el) => {
      const valor = dados[el.dataset.cfgOpcional];
      mostrar(el, typeof valor === 'string' && !!valor.trim());
    });
    document.querySelectorAll('.contato-dados > div').forEach((grupo) => {
      const temValor = [...grupo.querySelectorAll('[data-cfg]')].some((el) => {
        const valor = dados[el.dataset.cfg];
        return typeof valor === 'string' && !!valor.trim();
      });
      mostrar(grupo, temValor);
    });
    const dadosContato = document.querySelector('.contato-dados');
    if (dadosContato) mostrar(dadosContato, !!dadosContato.querySelector('.contato-dados > div:not([hidden])'));
    document.querySelectorAll('li').forEach((item) => {
      const campos = [...item.querySelectorAll('[data-cfg]')];
      if (campos.length) mostrar(item, campos.some((el) => typeof dados[el.dataset.cfg] === 'string' && dados[el.dataset.cfg].trim()));
    });
    document.querySelectorAll('dd').forEach((definicao) => {
      const campos = [...definicao.querySelectorAll('[data-cfg]')];
      if (campos.length) {
        const visivel = campos.some((el) => typeof dados[el.dataset.cfg] === 'string' && dados[el.dataset.cfg].trim());
        mostrar(definicao, visivel);
        if (definicao.parentElement?.tagName === 'DIV') mostrar(definicao.parentElement, visivel);
      }
    });
    const destaques = Array.isArray(dados.destaques) ? dados.destaques : dados.areas;
    if (Array.isArray(destaques)) {
      const catalogoAtivo = dados.catalogo?.ativo === true;
      const nomesAreas = destaques.map((item) => item?.titulo).filter((titulo) => typeof titulo === 'string' && titulo.trim());
      const temDestaque = destaques.some((item) => catalogoAtivo
        ? produtoValido(item)
        : (
        (typeof item?.titulo === 'string' && item.titulo.trim())
        || (typeof item?.descricao === 'string' && item.descricao.trim())
      ));
      mostrar(document.querySelector('.areas'), temDestaque);
      const linkDestaques = document.querySelector('.topo-botoes .link-seta');
      if (linkDestaques) mostrar(linkDestaques, temDestaque);
      document.querySelectorAll('[data-cfg-destaque]').forEach((card) => {
        const item = destaques[Number(card.dataset.cfgDestaque)];
        const titulo = typeof item?.titulo === 'string' ? item.titulo.trim() : '';
        const descricao = typeof item?.descricao === 'string' ? item.descricao.trim() : '';
        mostrar(card, catalogoAtivo ? produtoValido(item) : !!(titulo || descricao));
      });
      document.querySelectorAll('[data-cfg-preco]').forEach((el) => {
        const item = destaques[Number(el.dataset.cfgPreco)];
        const preco = Number(item?.preco);
        const visivel = catalogoAtivo && produtoValido(item);
        if (visivel) el.textContent = moeda.format(preco);
        mostrar(el, visivel);
      });
      document.querySelectorAll('[data-cfg-destaque-titulo]').forEach((el) => {
        const item = destaques[Number(el.dataset.cfgDestaqueTitulo)];
        if (typeof item?.titulo === 'string') {
          const titulo = item.titulo.trim();
          mostrar(el, !!titulo);
          if (titulo) el.textContent = titulo;
        }
      });
      document.querySelectorAll('[data-cfg-destaque-descricao]').forEach((el) => {
        const item = destaques[Number(el.dataset.cfgDestaqueDescricao)];
        if (typeof item?.descricao === 'string') {
          const descricao = item.descricao.trim();
          mostrar(el, !!descricao);
          if (descricao) el.textContent = descricao;
        }
      });
      document.querySelectorAll('[data-cfg-destaque-itens]').forEach((lista) => {
        const item = destaques[Number(lista.dataset.cfgDestaqueItens)];
        const itens = Array.isArray(item?.itens) ? item.itens : Array.isArray(item?.tags) ? item.tags : [];
        lista.textContent = '';
        itens.filter((texto) => typeof texto === 'string' && texto.trim()).slice(0, 4).forEach((texto) => {
          const li = document.createElement('li');
          li.textContent = texto.trim();
          lista.appendChild(li);
        });
        mostrar(lista, lista.children.length > 0);
      });
      document.querySelectorAll('[data-cfg-area-titulo]').forEach((el) => {
        const item = destaques[Number(el.dataset.cfgAreaTitulo)];
        if (typeof item?.titulo === 'string' && item.titulo.trim()) el.textContent = item.titulo;
      });
      document.querySelectorAll('[data-cfg-area-descricao]').forEach((el) => {
        const item = destaques[Number(el.dataset.cfgAreaDescricao)];
        if (typeof item?.descricao === 'string' && item.descricao.trim()) el.textContent = item.descricao;
      });
      document.querySelectorAll('[data-cfg-faixa]').forEach((faixa) => {
        faixa.textContent = '';
        nomesAreas.concat(nomesAreas, nomesAreas).forEach((nome, i) => {
          if (i) { const estrela = document.createElement('i'); estrela.textContent = '✦'; faixa.append(estrela); }
          faixa.append(document.createTextNode(nome));
        });
      });
      const faixa = document.querySelector('[data-cfg-faixa]');
      if (faixa) mostrar(faixa.parentElement, nomesAreas.length > 0);
      const seletorArea = document.querySelector('#contato-area');
      if (seletorArea) {
        while (seletorArea.options.length > 1) seletorArea.remove(1);
        nomesAreas.forEach((nome) => seletorArea.add(new Option(nome, nome)));
        seletorArea.add(new Option('Outro', 'Outro'));
      }
      configurarCarrinho(dados, destaques);
    }
    const temSobre = ['sobreTitulo', 'apresentacao', 'responsavel', 'destaqueSobre']
      .some((campo) => typeof dados[campo] === 'string' && dados[campo].trim());
    mostrar(document.querySelector('.quem'), temSobre);
    if (Array.isArray(dados.etapas)) {
      const temEtapa = dados.etapas.some((etapa) =>
        (typeof etapa?.titulo === 'string' && etapa.titulo.trim())
        || (typeof etapa?.descricao === 'string' && etapa.descricao.trim())
      );
      mostrar(document.querySelector('.palco'), temEtapa);
      document.querySelectorAll('[data-cfg-etapa]').forEach((card) => {
        const indice = Number(card.dataset.cfgEtapa);
        const etapa = dados.etapas[indice];
        mostrar(card, !!(etapa?.titulo || etapa?.descricao));
        const titulo = card.querySelector(`[data-cfg-etapa-titulo="${indice}"]`);
        const descricao = card.querySelector(`[data-cfg-etapa-descricao="${indice}"]`);
        if (titulo && typeof etapa?.titulo === 'string') {
          mostrar(titulo, !!etapa.titulo.trim());
          if (etapa.titulo.trim()) titulo.textContent = etapa.titulo;
        }
        if (descricao && typeof etapa?.descricao === 'string') {
          mostrar(descricao, !!etapa.descricao.trim());
          if (etapa.descricao.trim()) descricao.textContent = etapa.descricao;
        }
        const lista = card.querySelector(`[data-cfg-etapa-itens="${indice}"]`);
        if (lista) {
          lista.textContent = '';
          (Array.isArray(etapa?.itens) ? etapa.itens : []).filter((texto) => typeof texto === 'string' && texto.trim()).slice(0, 4).forEach((texto) => {
            const li = document.createElement('li');
            li.textContent = texto.trim();
            lista.appendChild(li);
          });
          mostrar(lista, lista.children.length > 0);
        }
      });
    }
    // título do topo: quebra de linha vira <br> e *palavra* vira o itálico cobre (sem HTML vindo de fora)
    document.querySelectorAll('[data-cfg-titulo]').forEach((el) => {
      const valor = dados[el.dataset.cfgTitulo];
      if (typeof valor !== 'string' || !valor.trim()) {
        if (typeof valor === 'string') mostrar(el, false);
        return;
      }
      mostrar(el, true);
      el.textContent = '';
      valor.split('\n').forEach((linha, i) => {
        if (i) el.appendChild(document.createElement('br'));
        linha.split(/(\*[^*]+\*)/).forEach((parte) => {
          if (/^\*[^*]+\*$/.test(parte)) { const em = document.createElement('em'); em.textContent = parte.slice(1, -1); el.appendChild(em); }
          else if (parte) el.appendChild(document.createTextNode(parte));
        });
      });
    });
    document.querySelectorAll('[data-cfg-citacao]').forEach((el) => {
      const valor = dados[el.dataset.cfgCitacao];
      if (typeof valor === 'string' && valor.trim()) el.textContent = `“${valor.replace(/^["“]+|["”]+$/g, '')}”`;
    });
    if (Array.isArray(dados.duvidas)) {
      const duvidas = dados.duvidas.filter((duvida) =>
        duvida && typeof duvida.pergunta === 'string' && duvida.pergunta.trim()
        && typeof duvida.resposta === 'string' && duvida.resposta.trim()
      );
      document.querySelectorAll('[data-cfg-duvidas]').forEach((lista) => {
        lista.textContent = '';
        duvidas.forEach((d, i) => {
          const det = document.createElement('details');
          det.className = 'revela visto';
          if (i === 0) det.open = true;
          const sum = document.createElement('summary');
          const n = document.createElement('span');
          n.textContent = String(i + 1).padStart(2, '0');
          sum.append(n, document.createTextNode(d.pergunta));
          const p = document.createElement('p');
          p.textContent = d.resposta;
          det.append(sum, p);
          lista.appendChild(det);
        });
      });
      mostrar(document.querySelector('.duvidas'), duvidas.length > 0);
    }
    if (Array.isArray(dados.depoimentos)) {
      const depoimentos = dados.depoimentos.filter((dep) =>
        dep && typeof dep.texto === 'string' && dep.texto.trim()
        && typeof dep.autor === 'string' && dep.autor.trim()
      ).slice(0, 3);
      document.querySelectorAll('[data-cfg-depoimentos]').forEach((grade) => {
        grade.textContent = '';
        depoimentos.forEach((dep) => {
          const card = document.createElement('article');
          card.className = 'depoimento-card revela visto';
          const estrelas = document.createElement('div');
          estrelas.className = 'depoimento-estrelas';
          estrelas.setAttribute('aria-label', 'Avaliação 5 estrelas');
          estrelas.textContent = '★★★★★';
          const texto = document.createElement('p');
          texto.className = 'depoimento-texto';
          texto.textContent = `“${dep.texto.trim().replace(/^["“]+|["”]+$/g, '')}”`;
          const autorWrap = document.createElement('div');
          autorWrap.className = 'depoimento-autor';
          const nome = document.createElement('strong');
          nome.textContent = dep.autor.trim();
          autorWrap.append(nome);
          if (typeof dep.detalhe === 'string' && dep.detalhe.trim()) {
            const det = document.createElement('small');
            det.textContent = dep.detalhe.trim();
            autorWrap.append(det);
          }
          card.append(estrelas, texto, autorWrap);
          grade.appendChild(card);
        });
      });
      const secDep = document.querySelector('.depoimentos');
      if (secDep) mostrar(secDep, depoimentos.length > 0);
    }
    const waFlut = document.querySelector('[data-wa-flutuante]');
    if (waFlut) {
      const numeroWa = String(dados.whatsapp || '').replace(/\D/g, '');
      const ativoWa = dados.extras?.whatsappFlutuante !== false && /^\d{10,15}$/.test(numeroWa);
      if (ativoWa) {
        const msgWa = encodeURIComponent(dados.extras?.whatsappMensagem || `Olá! Vim pelo site da ${marca || 'sua marca'} e gostaria de saber mais.`);
        waFlut.setAttribute('href', `https://wa.me/${numeroWa}?text=${msgWa}`);
      }
      mostrar(waFlut, ativoWa);
    }
    const seloVydo = document.querySelector('[data-selo-vydo]');
    if (seloVydo) {
      mostrar(seloVydo, dados.extras?.seloVydo !== false);
    }
    if (dados.whatsapp) {
      const numero = String(dados.whatsapp).replace(/\D/g, '');
      if (/^\d{10,15}$/.test(numero)) {
        document.querySelectorAll('[data-cfg-wa]').forEach((el) => {
          const msg = encodeURIComponent(el.dataset.cfgWa || 'Olá, vi seu site e gostaria de conversar.');
          el.setAttribute('href', `https://wa.me/${numero}?text=${msg}`);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener');
        });
      } else {
        document.querySelectorAll('[data-cfg-wa]').forEach((el) => { mostrar(el, false); el.removeAttribute('href'); });
      }
    } else if (typeof dados.whatsapp === 'string') {
      document.querySelectorAll('[data-cfg-wa]').forEach((el) => { mostrar(el, false); el.removeAttribute('href'); });
    }
    if (dados.email) {
      document.querySelectorAll('[data-cfg-mailto]').forEach((el) => {
        mostrar(el, true);
        el.setAttribute('href', `mailto:${dados.email}`);
      });
    } else if (typeof dados.email === 'string') {
      document.querySelectorAll('[data-cfg-mailto]').forEach((el) => { mostrar(el, false); el.removeAttribute('href'); });
    }
    if (dados.telefoneLink) {
      document.querySelectorAll('[data-cfg-tel]').forEach((el) => {
        mostrar(el, true);
        el.setAttribute('href', `tel:${dados.telefoneLink}`);
      });
    } else if (typeof dados.telefoneLink === 'string') {
      document.querySelectorAll('[data-cfg-tel]').forEach((el) => { mostrar(el, false); el.removeAttribute('href'); });
    }
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      const href = link.getAttribute('href') || '';
      if (!/^#[a-zA-Z0-9_-]+$/.test(href)) return;
      const destino = document.getElementById(href.slice(1));
      if (destino && destino.id !== 'topo') mostrar(link, !destino.hidden);
    });
  }
  aplicar(cfg);

  document.addEventListener('click', (evento) => {
    const alvo = evento.target instanceof Element ? evento.target : null;
    if (!alvo) return;

    const adicionar = alvo.closest('[data-adicionar]');
    const menos = alvo.closest('[data-carrinho-menos]');
    const mais = alvo.closest('[data-carrinho-mais]');
    const indice = Number((adicionar || menos || mais)?.dataset.adicionar
      || (menos || mais)?.dataset.carrinhoMenos
      || (mais)?.dataset.carrinhoMais);
    if (adicionar && catalogoPedido.ativo && catalogoPedido.produtos.has(indice)) {
      quantidadesPedido.set(indice, Math.min(99, (quantidadesPedido.get(indice) || 0) + 1));
      atualizarCarrinho();
      const status = document.querySelector('[data-pedido-status]');
      if (status) status.textContent = `${catalogoPedido.produtos.get(indice).titulo} adicionado ao pedido.`;
      return;
    }
    if (menos && catalogoPedido.ativo) {
      const quantidade = (quantidadesPedido.get(indice) || 0) - 1;
      if (quantidade > 0) quantidadesPedido.set(indice, quantidade);
      else quantidadesPedido.delete(indice);
      atualizarCarrinho();
      return;
    }
    if (mais && catalogoPedido.ativo) {
      quantidadesPedido.set(indice, Math.min(99, (quantidadesPedido.get(indice) || 0) + 1));
      atualizarCarrinho();
      return;
    }

    const enviar = alvo.closest('[data-enviar-pedido]');
    if (!enviar) return;
    if (!catalogoPedido.ativo || quantidadesPedido.size === 0) {
      evento.preventDefault();
      return;
    }
    const linhas = [...quantidadesPedido.entries()].map(([produtoIndice, quantidade]) => {
      const produto = catalogoPedido.produtos.get(produtoIndice);
      if (!produto) return '';
      return `• ${produto.titulo} x ${quantidade} — ${moeda.format(produto.preco)} cada = ${moeda.format(produto.preco * quantidade)}`;
    }).filter(Boolean);
    if (!linhas.length) {
      evento.preventDefault();
      return;
    }
    const total = [...quantidadesPedido.entries()].reduce((soma, [produtoIndice, quantidade]) => {
      const produto = catalogoPedido.produtos.get(produtoIndice);
      return soma + (produto ? produto.preco * quantidade : 0);
    }, 0);
    const nome = document.querySelector('[data-pedido-nome]')?.value.trim();
    const observacao = document.querySelector('[data-pedido-nota]')?.value.trim();
    const mensagem = [
      `Olá! Quero fazer um pedido para ${catalogoPedido.marca}.`,
      '',
      ...linhas,
      '',
      `Total estimado: ${moeda.format(total)} (a confirmar)`,
      ...(nome ? [`Meu nome: ${nome}`] : []),
      ...(observacao ? [`Observação/endereço: ${observacao}`] : []),
      '',
      'Gostaria de combinar pagamento e entrega.',
    ];
    const url = new URL(`https://wa.me/${catalogoPedido.whatsapp}`);
    url.searchParams.set('text', mensagem.join('\n'));
    enviar.href = url.href;
    const status = document.querySelector('[data-pedido-status]');
    if (status) status.textContent = 'Abrindo o WhatsApp com seu pedido.';
  });

  // Textos e fotos preenchidos no painel (Configurações › Site): GET /api/publico/site/:conta.
  // ?conta=ID no endereço ou contaId + apiUrl em config.js.
  const contaNaUrl = new URLSearchParams(location.search).get('conta');
  const contaSite = /^\d{1,9}$/.test(String(contaNaUrl || '')) ? contaNaUrl : cfg?.contaId;
  const baseSite = contaNaUrl ? '' : String(cfg?.apiUrl || '').replace(/\/+$/, '');
  if (cfg && contaNaUrl) { cfg.contaId = Number(contaNaUrl); cfg.apiUrl = location.origin; }
  if (contaSite) {
    fetch(`${baseSite}/api/publico/site/${encodeURIComponent(String(contaSite))}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((site) => {
        if (!site) return;
        aplicar(site.dados);
        Object.entries(site.fotos || {}).forEach(([slot, url]) => {
          const endereco = `${baseSite}${url}`;
          document.querySelectorAll(`img[data-foto="${slot}"]`).forEach((img) => { img.src = endereco; });
          document.querySelectorAll(`source[data-foto="${slot}"]`).forEach((src) => { src.srcset = endereco; });
        });
      })
      .catch(() => { /* sem API: a página fica com o conteúdo do HTML e do config.js */ });
  }

  // Formulário "Fale conosco" → POST /api/publico/contato/:contaId
  const form = document.getElementById('form-contato');
  if (form) {
    const formAtivo = Boolean(cfg?.apiUrl && cfg?.contaId);
    form.hidden = !formAtivo;
    form.closest('.contato-grade')?.classList.toggle('sem-form', !formAtivo);
    if (formAtivo) {
    const status = document.getElementById('contato-status');
    const botao = document.getElementById('contato-enviar');
    const mostrar = (tipo, texto) => {
      if (!status) return;
      status.className = `contato-status ${tipo}`;
      status.textContent = texto;
    };

    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const dados = new FormData(form);
      const nome = String(dados.get('nome') || '').trim();
      const telefone = String(dados.get('telefone') || '').trim();
      const email = String(dados.get('email') || '').trim();
      const area = String(dados.get('area') || '').trim();
      const textoLivre = String(dados.get('mensagem') || '').trim();
      const site = String(dados.get('site') || '');
      const lgpd = form.querySelector('#contato-lgpd')?.checked;

      if (!nome) return mostrar('erro', 'Informe seu nome.');
      if (!telefone && !email) return mostrar('erro', 'Informe um telefone ou e-mail para a marca responder.');
      if (!textoLivre) return mostrar('erro', 'Escreva uma breve mensagem.');
      if (!lgpd) return mostrar('erro', 'Confirme o consentimento com a Política de Privacidade para enviar.');

      const apiUrl = String(cfg?.apiUrl || '').replace(/\/+$/, '');
      const contaId = cfg?.contaId;
      if (!apiUrl || !contaId) {
        return mostrar(
          'aviso',
          'Formulário pronto: configure apiUrl e contaId em config.js para enviar ao painel (ou use WhatsApp/e-mail ao lado).'
        );
      }

      const mensagem = area ? `[${area}] ${textoLivre}` : textoLivre;
      if (botao) botao.disabled = true;
      mostrar('', 'Enviando mensagem...');

      try {
        const res = await fetch(`${apiUrl}/api/publico/contato/${encodeURIComponent(String(contaId))}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome,
            telefone: telefone || undefined,
            email: email || undefined,
            mensagem,
            site,
            consentimento: true,
            politica_versao: '2026-12',
          }),
        });
        const corpo = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(corpo?.erro || `Não foi possível enviar agora (HTTP ${res.status}).`);
        }
        form.reset();
        mostrar('ok', corpo?.mensagem || 'Mensagem enviada. A equipe vai responder pelo contato informado.');
      } catch (err) {
        mostrar('erro', err instanceof Error ? err.message : 'Falha de conexão. Tente pelo WhatsApp ou e-mail.');
      } finally {
        if (botao) botao.disabled = false;
      }
    });
    }
  }

  // Animações e scroll da landing (só roda quando há elementos na página)
  const raiz = document.documentElement;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches || document.body.dataset.movimento === 'nenhum';
  const largo = matchMedia('(min-width: 821px)');
  const trilhoRolante = document.body.dataset.modelo === 'catalogo';

  const io = new IntersectionObserver(
    (itens) => itens.forEach((i) => { if (i.isIntersecting) { i.target.classList.add('visto'); io.unobserve(i.target); } }),
    { rootMargin: '0px 0px -8% 0px' }
  );
  document.querySelectorAll('.revela').forEach((el) => {
    const irmaos = [...el.parentElement.children].filter((c) => c.classList.contains('revela'));
    el.style.setProperty('--i', irmaos.indexOf(el));
    io.observe(el);
  });

  const nav = document.querySelector('.nav');
  const topo = document.querySelector('.topo');
  const palco = document.querySelector('.palco');
  const trilho = palco && palco.querySelector('.palco-trilho');
  const escuras = [...document.querySelectorAll('.palco, .contato-painel')];
  const moveis = calmo ? [] : [...document.querySelectorAll('[data-mover]')].map((el) => ({
    el, y: +el.dataset.y || 0, giro: +el.dataset.giro || 0, escala: +el.dataset.escala || 0,
  }));
  if (calmo && palco) palco.classList.add('estatico');

  let percurso = 0;
  function medir() {
    if (!palco || calmo || !largo.matches || !trilhoRolante) { if (palco) palco.style.height = ''; percurso = 0; return; }
    const folga = parseFloat(getComputedStyle(trilho).paddingLeft) || 0;
    percurso = Math.max(0, trilho.scrollWidth + folga - innerWidth);
    palco.style.height = `${percurso + innerHeight * 1.15}px`;
  }

  let pedido = false;
  function atualizar() {
    pedido = false;
    const alto = innerHeight;
    if (nav && topo) {
      const meioNav = nav.offsetHeight / 2;
      nav.classList.toggle('rolou', scrollY > 20);
      nav.classList.toggle('no-escuro', escuras.some((s) => { const r = s.getBoundingClientRect(); return r.top <= meioNav && r.bottom >= meioNav; }));
    }
    raiz.style.setProperty('--rolagem', Math.round(scrollY));

    if (topo && !calmo) topo.style.setProperty('--h', Math.min(1, scrollY / alto).toFixed(4));

    if (palco && percurso) {
      const r = palco.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - alto)));
      palco.style.setProperty('--p', p.toFixed(4));
      palco.style.setProperty('--desloca', (p * percurso).toFixed(1));
    }

    for (const m of moveis) {
      const r = m.el.parentElement.getBoundingClientRect();
      if (r.bottom < -alto || r.top > alto * 2) continue;
      const t = Math.max(-1.5, Math.min(1.5, (alto / 2 - (r.top + r.height / 2)) / alto));
      m.el.style.transform = `translate3d(0, ${(t * m.y).toFixed(1)}px, 0) rotate(${(t * m.giro).toFixed(2)}deg) scale(${(1 + Math.max(0, t) * m.escala).toFixed(4)})`;
    }
  }
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(atualizar); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', () => { medir(); pedir(); });
  addEventListener('load', () => { medir(); pedir(); });
  medir();
  atualizar();

  // Toque direto na prévia para editar (ativo SOMENTE dentro do iframe de prévia do editor)
  if (window.parent !== window && location.href === 'about:srcdoc') {
    document.body.classList.add('preview-editavel');
    const mapaEditaveis = [
      ['[data-cfg="escritorio"]', 'escritorio', 'conteudo'],
      ['[data-cfg-titulo="topoTitulo"]', 'topoTitulo', 'conteudo'],
      ['[data-cfg="topoFrase"]', 'topoFrase', 'conteudo'],
      ['[data-cfg="ctaTexto"]', 'ctaTexto', 'conteudo'],
      ['[data-cfg="destaquesTitulo"]', 'destaquesTitulo', 'conteudo'],
      ['[data-cfg="destaquesFrase"]', 'destaquesFrase', 'conteudo'],
      ['[data-cfg="sobreTitulo"]', 'sobreTitulo', 'conteudo'],
      ['[data-cfg="apresentacao"]', 'apresentacao', 'conteudo'],
      ['[data-cfg="etapasTitulo"]', 'etapasTitulo', 'conteudo'],
      ['[data-cfg="contatoTitulo"]', 'contatoTitulo', 'conteudo'],
      ['[data-cfg-destaque-titulo="0"]', 'destaque-titulo-0', 'conteudo'],
      ['[data-cfg-destaque-titulo="1"]', 'destaque-titulo-1', 'conteudo'],
      ['[data-cfg-destaque-titulo="2"]', 'destaque-titulo-2', 'conteudo'],
      ['[data-cfg-destaque-titulo="3"]', 'destaque-titulo-3', 'conteudo'],
      ['[data-logo-marca]', 'logo-upload', 'aparencia'],
    ];
    mapaEditaveis.forEach(([seletor, campo, aba]) => {
      document.querySelectorAll(seletor).forEach((el) => {
        el.dataset.editHint = `${aba}:${campo}`;
        el.title = 'Clique para editar este campo no editor';
      });
    });
    document.addEventListener('click', (ev) => {
      const alvo = ev.target instanceof Element ? ev.target : null;
      if (!alvo) return;
      if (alvo.closest('[data-adicionar], [data-carrinho-menos], [data-carrinho-mais], [data-enviar-pedido]')) return;
      const editavel = alvo.closest('[data-edit-hint]');
      if (!editavel) return;
      ev.preventDefault();
      ev.stopPropagation();
      const [aba, campo] = String(editavel.dataset.editHint || '').split(':');
      try {
        window.parent.postMessage({ tipo: 'vydo-editar-campo', aba, campo }, '*');
      } catch {}
    }, true);
  }
})();
