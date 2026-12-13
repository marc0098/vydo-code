(() => {
  const script = document.currentScript;
  if (!script) throw new Error('O motor precisa ser carregado por uma tag <script>.');

  const raiz = new URL(script.dataset.base || '../', script.src);
  if (!raiz.pathname.endsWith('/')) raiz.pathname += '/';

  const escapar = (valor) => valor.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  async function montar(alvo) {
    alvo.setAttribute('aria-busy', 'true');
    try {
      const resposta = await fetch(new URL('gerador/editor.html', raiz));
      if (!resposta.ok) throw new Error('Não foi possível carregar a estrutura do gerador.');
      const estrutura = await resposta.text();
      const frame = document.createElement('iframe');
      const raizSegura = escapar(raiz.href);
      frame.title = alvo.dataset.ritoGeradorTitulo || 'Criador de sites';
      frame.style.width = '100%';
      frame.style.height = '720px';
      frame.style.border = '0';
      frame.setAttribute('scrolling', 'no');

      window.addEventListener('message', (evento) => {
        if (evento.source !== frame.contentWindow || evento.data?.tipo !== 'rito-gerador-altura') return;
        const altura = Number(evento.data.altura);
        if (!Number.isFinite(altura) || altura < 1) return;
        frame.style.height = `${Math.min(Math.ceil(altura), 50000)}px`;
      });

      const temaInicial = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      alvo.replaceChildren(frame);
      frame.srcdoc = `<!doctype html>
<html lang="pt-BR" data-theme="${temaInicial}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <base href="${raizSegura}">
  <link rel="stylesheet" href="${escapar(new URL('gerador/gerador.css', raiz).href)}">
</head>
<body class="gerador-incorporado">
${estrutura}
<script>
window.addEventListener('message', function (ev) {
  if (ev.data && ev.data.tipo === 'vydo-tema') {
    document.documentElement.setAttribute('data-theme', ev.data.tema === 'dark' ? 'dark' : 'light');
  }
});
</script>
<script src="${escapar(new URL('config.js', raiz).href)}"></script>
<script src="${escapar(new URL('gerador/gerador.js', raiz).href)}" data-raiz="${raizSegura}"></script>
</body>
</html>`;
    } catch (erro) {
      alvo.textContent = 'Não foi possível abrir o criador de sites. Confira se os arquivos do gerador foram publicados juntos.';
      console.error(erro);
    } finally {
      alvo.setAttribute('aria-busy', 'false');
    }
  }

  function iniciar() {
    document.querySelectorAll('[data-rito-gerador]').forEach((alvo) => { void montar(alvo); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar, { once: true });
  } else {
    iniciar();
  }
})();
