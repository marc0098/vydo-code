# Vydo Code Lab

## Story Lab — tipografia e legendas

- [x] Vydo Pingo, Brisa e Pulso em WOFF2, com desenho de letras e acentos em scripts/vydo-glyphs.txt e gerador scripts/vydo-fonts.py.
- [x] Seleção visual de fontes no lettering do modelo e nas legendas. Botão Aa para criar textos independentes, mover, girar, redimensionar, duplicar e excluir.
- [x] Alinhamento, cores e efeitos nas legendas, salvamento local e inclusão nos links de modelo e na arte completa.
- [ ] Conferir teclado e gestos multitoque em iOS e Android físicos. Ampliar o conjunto de caracteres além do português.

## Story Lab Pro — primeira entrega local

- [x] Kits com fonte, logo, assinatura e paleta. O navegador armazena os projetos, kits e imagens em IndexedDB. Limpar os dados do site apaga os arquivos locais.
- [x] Dez enfeites vetoriais com edição por toque. Remoção de uma área de cor conectada por toque, tolerância, máscara pelo traço e borda automática. Ajustar o enquadramento antes de recortar.
- [x] Story, Feed e quadrado com encaixe da arte inteira. ZIP de até 12 versões salvas, quatro animações de lettering e vídeo de 4 segundos via MediaRecorder.
- [x] Link de modelo com texto e ajustes, sem arquivos pessoais. Sugestão para curadoria via WhatsApp.
- [x] TypeScript, Chrome em 390 e 1366 px, teste local de camada e projeto. Testes isolados de restauração, transparência, ZIP, vídeo WebM e link de modelo.
- [ ] Validar MP4 em dispositivos compatíveis e downloads no Instagram Android e iOS. Rodar build antes do deploy.
- [ ] Etapas futuras possíveis: galeria pública moderada, sincronização de projetos e segmentação automática de objetos complexos.

## 3.0 — Ferramentas, bio e administração

- [x] Falas do mascote por tema, incluindo resposta antes da hidratação.
- [x] Aberturas ilustradas do Story Lab, UGC Studio, Devs, Planilhas e Criador de Sites.
- [x] Biblioteca de prompts, editor de sites, páginas de produto, VydoFlow, bio e manutenção.
- [x] Login, navegação ativa e estilos compartilhados do admin, inclusive Sites e Link da bio.
- [x] TypeScript e build Next.js. Chrome em 12 telas isoladas, de 320 a 1920 px. Home em desenvolvimento com catálogo local e mascote interativo.
- [ ] Validar login e fluxos autenticados com banco de teste. O PostgreSQL local recusou a conexão no teste do build.
- [ ] Validar em Android no Instagram e em iOS antes do deploy.

## 3.0 — Página inicial

- [x] Cenas diurna e noturna em WebP com enquadramento compartilhado, transição suave e suporte a movimento reduzido.
- [x] Mascote interativo com luz na antena, no corpo e na mesa.
- [x] Capas do Story Lab, Criador de Sites e Prompts UGC e filtros compactos no celular.
- [x] TypeScript e prévia isolada dos componentes no Chrome com catálogo local. Busca, favoritos, tema, mascote e largura de 320 a 1920 px.
- [ ] Validar a rota do Next.js com o catálogo do banco e testar em aparelho físico antes da publicação.

## Bio do Instagram

- [x] Página /bio exclusiva para navegadores identificados como Instagram. Fora do aplicativo, redirecionamento para a home.
- [x] Menu Link da bio em /admin/bio com prévia, título, destino, selo e controle individual de visibilidade. A configuração usa a chave instagram_bio_v1 em site_settings.
- [x] Atalhos diretos por ferramenta e alternativa para copiar o destino quando a abertura externa falhar.
- [x] Testes isolados no Chrome com identificação do navegador e persistência simuladas. Conferidos os temas, filtros de acesso, edição, salvamento e recarga.
- [ ] Validar gravação em PostgreSQL de homologação e testar saída do Instagram em Android e iPhone físicos.
- [ ] Configurar e ativar Último Reels com o destino do vídeo vigente. O destaque começa oculto.

## Story Lab · coleção Influencer

- [x] Preservar os 240 modelos originais em Traços e ilustrações.
- [x] Adicionar 200 fotos verticais geradas e suas miniaturas WebP em 20 coleções. O filtro Sem rostos reúne 100 cenas, incluindo 50 de gastronomia.
- [x] Separar o fundo do lettering de três linhas, com 20 composições, detalhes ajustáveis e prompt que acompanha o texto.
- [x] Reduzir o uso de memória da galeria e carregar o seletor de fotos em lotes de 30.
- [x] Restaurar a foto original, liberar o upload ao sair e manter o fundo entre modelos apenas por escolha explícita.
- [x] Testar arraste, pinça e giro sobre o lettering, os detalhes e a foto no Chrome com toque emulado.
- [ ] Conferir a experiência em aparelho físico no navegador do Instagram antes da publicação.

Prévia local em http://127.0.0.1:3000/ na branch feature/vydo-lab-2. A árvore original já tinha arquivos alterados, removidos e fora do Git. Deploy via Docker Compose no servidor doméstico.

## Implementação

- [x] 1. Conferir o projeto original, instruções, estado do Git, primeira dobra e integrações.
- [x] 2. Manter as fontes do site em arquivos locais. Ajustar cores, tipografia, foco e movimento reduzido.
- [x] 3. Renovar início, menu, robô interativo, modo claro e escuro, rodapé e Área Pro.
- [x] 4. Adicionar busca sem acentos, categorias do catálogo, ordenação, favoritos, links, compartilhamento e lançamentos. Separar construção da manutenção geral.
- [x] 5. Apresentar Marcelo com um mascote, direcionar ao Instagram e preparar sugestões por WhatsApp. Nenhuma mensagem é enviada automaticamente.
- [x] 6. Preservar os 100 prompts e incluir histórico, favoritos, edição do mestre, link individual, acesso aleatório e paginação. Os campos opcionais imagem e video aceitam referências locais.
- [x] 7. Criar bio, ganchos, calendário de 30 dias, prompts de retratos e carrosséis com modelos locais. PNG por slide em 1080 × 1350 ou 1080 × 1920.
- [x] 8. SEO, sitemap, robots, JSON-LD, imagem social, entrega direta das imagens e eventos.
- [x] 9. Testes locais e documentação. Pendências de homologação abaixo.

## Como retomar

### Testes do navegador interno

O grupo handoff simula a chegada tardia do JavaScript. Antes de liberar os scripts, o teste toca no mascote, abre o menu e altera tema, busca, formulário e resultados. A etapa final confere os valores, a imagem selecionada e a ausência do erro 418 do React. Os controles iniciais mantêm o resultado em uma área própria até o React adotar o estado. A página não deve ser recarregada após uma interação.


O tema e a animação começam no HTML e CSS. O editor recebe o formulário no iframe renderizado pelo servidor. As cinco ferramentas usam as mesmas regras de `public/lab-generate.js` durante o carregamento e depois que o React inicia. Em caso de falha dos scripts do Next.js, os controles em src/app/mobile-controls.ts atendem o menu, o mascote, a busca, filtros, favoritos, compartilhamento, prévias e exportação PNG. Os dados dos favoritos duram apenas durante a navegação na página quando o armazenamento está indisponível. O Instagram no Android também recebe um link para /criador-de-sites/editor em tela cheia.

Com Node 22+, Chrome e playwright-core disponível, execute no diretório do projeto

```powershell
node scripts/check-home-images.mjs https://vydocode.com.br/
node scripts/check-public-flows.cjs https://vydocode.com.br/ all
node scripts/check-public-flows.cjs https://vydocode.com.br/ restricted
```

Para manter a instalação de testes fora do projeto, use `npm.cmd install --prefix "$env:TEMP\vydo-e2e" playwright-core --ignore-scripts` e defina `$env:NODE_PATH="$env:TEMP\vydo-e2e\node_modules"`. Também é possível testar grupos separados com `home`, `tools`, `sites`, `extras` e `network`. A simulação usa o Chrome com viewport móvel e identificação de navegador interno. O perfil restricted bloqueia armazenamento, clipboard e os scripts do Next.js, inclusive o carregamento externo do gerador. Testa toques, edição e download do ZIP e PNG. Os testes não publicam sites de terceiros nem iniciam pagamentos.

- [ ] Validar em aparelhos físicos no Instagram para Android e iOS, inclusive salvamento e compartilhamento de arquivos pelo sistema.
- [ ] Validar a contratação de hospedagem em ambiente de teste de pagamentos. O Pix de apoio continua identificado como teste.

No PowerShell, entre em vydo-code. Para uma sessão isolada com o catálogo de desenvolvimento, use um novo terminal e execute

```powershell
$env:DATABASE_URL=' '
$env:DATABASE_ADMIN_URL=' '
npm.cmd run dev -- --hostname 127.0.0.1
```

Essas variáveis valem apenas para o processo e seus filhos. A prévia usa a alternativa de desenvolvimento já existente no projeto. A versão compilada requer PostgreSQL configurado. Não rode comandos de migração sobre a base do site para testar a interface.

- src/data/catalog.ts concentra marca, URLs e dados das ferramentas. ALL_ITEMS continua reservado aos itens originais de inicialização do banco. A home combina itens publicados do banco e ferramentas locais sem duplicar IDs.
- src/lib/catalog-queries.ts fornece a data de criação dos registros. As cinco ferramentas usam 13/12/2026 como data de inclusão na versão local. Confirmar as datas antes da publicação.
- src/app/page.tsx, globals.css, layout.tsx e src/components/{HeroSection,CatalogSection,AboutSection,Footer,ThemeToggle,CoffeeSupportSection,VydoFlowSpotlight}.tsx compõem a interface. O modo construção mostra o robô e oculta o apoio. Manutenção continua substituindo páginas públicas.
- src/app/ferramentas/[slug]/page.tsx, src/components/ToolStudio.tsx e src/lib/generators.ts reúnem a rota, a interface e os modelos. Para ampliar, incluir o mesmo identificador no catálogo, exemplos, campos e gerador.
- public/produtos/100-prompts-ugc-muse.html continua servido pela rota original. O link #ugc-1 abre o primeiro fluxo. Edições vivem na aba. Apenas IDs de favoritos e cópias ficam no armazenamento local.
- src/app/{sitemap,robots}.ts, next.config.ts, public/fonts e public/lab-social.png tratam de descoberta e ativos. Também foram revistos os metadados de lab/[id], planilhas, criador-de-sites e vydoflow e as chamadas em PlanilhasClient e no criador.
- src/app/admin/(protected)/manutencao/page.tsx explica o novo comportamento de construção.

## Métricas e privacidade

MetricsTracker usa a API interna /api/metrics e seu token. As visualizações usam page_view e item_view. As ações usam cta_click com caminhos /eventos/instagram, /eventos/comunidade, /eventos/area-pro, /eventos/uso/..., /eventos/resultado/..., /eventos/compartilhar e /eventos/prompt-copiado. Aberturas e downloads usam também o caminho da ferramenta. Para analisar, agrupe por tipo e caminho. A API deduplica em janelas de 30 minutos e limita frequência. São interações deduplicadas, não totais brutos.

Os novos eventos não incluem textos de formulário, prompts personalizados ou resultados. A camada React não envia métricas em desenvolvimento, a biblioteca ignora localhost e ambas respeitam Do Not Track. A API existente processa dados técnicos do visitante. Conferir políticas, transparência, retenção e base legal antes da ativação pública. Compartilhamento nativo e WhatsApp transferem o conteúdo escolhido pelo visitante ao destino solicitado. Os links compartilháveis apontam para o domínio oficial e as novas URLs só estarão públicas após deploy autorizado.

## Verificações locais de 13/12/2026

- A home foi inspecionada em 360, 390, 430, 768, 1024, 1440 e 1920 px. A largura do documento ficou dentro da viewport nos sete testes. A segunda captura em 1920 confirmou o alinhamento da ilustração e do cabeçalho. Temas e menu foram testados em larguras selecionadas.
- Busca sem resultados e sem acentos, favoritos, cópia de link, prompt aleatório, personalização, restauração, histórico, link individual, geração dos cinco exemplos, limpeza e download de PNG foram exercitados no navegador. Nenhum compartilhamento externo enviado.
- Os 100 registros incorporados foram comparados diretamente antes e após a edição. Os exemplos produziram 3 bios, 5 ganchos, 30 dias, 2 prompts de retrato e 5 slides.
- As 10 URLs do sitemap responderam 200 com canônica e og:image, assim como robots.txt e imagem social com 200. Slug de teste inexistente retornou 404. Segunda leitura HTTP da home em desenvolvimento levou 908 ms. Não é medição de Core Web Vitals.
- npm.cmd run typecheck e npm.cmd run build passaram na implementação. O sandbox do Windows impede o vínculo do pacote pg no build. O projeto não possui script de lint. Foi usado Biome temporário sem adicionar dependências.

## Próximas validações

- [ ] Homologar com PostgreSQL isolado, dados do painel, métricas e fluxos comerciais reais. Não houve teste de pagamento, envio de WhatsApp ou publicação.
- [ ] Substituir a chave e o desenho de Pix de teste por dados validados antes de aceitar apoio. A foto pode substituir o mascote na seção pessoal.
- [ ] Revisar datas, destino dos links compartilhados, avisos de privacidade, licenças das fontes e prévias sociais. Não foi encontrado texto legal próprio para o Lab. O modelo do criador de sites tem política de exemplo.
- [ ] Medir LCP, INP e CLS em homologação e conferir compartilhamento nativo em iOS e Android. Testar em aparelhos reais.
- [ ] Adicionar tutoriais quando publicados. Para votar em ideias no futuro, definir moderação, persistência e limites por visitante. Hoje o canal de sugestões é o WhatsApp.

## Refinamento da primeira tela

- [x] Restaurar public/hero-bg.jpg na hero, com transição de opacidade e contraste por tema, mascote interativo na tela do monitor, CTA verde no escuro, recorte mobile e busca com ícone. Revisão em HeroSection.tsx, CatalogSection.tsx e globals.css.

## Página inicial e projetos

- [x] Manter as três imagens originais e criar prévias ilustrativas em CSS/SVG para as cinco ferramentas. As capas e títulos abrem os projetos. O ícone de compartilhar abre uma janela com compartilhamento nativo, cópia e WhatsApp.
- [x] Atualizar a lista de lançamentos, a apresentação, a sugestão de projeto, a prévia do VydoFlow e a comunidade. A demonstração Pix permanece recolhida e identificada como teste.
- [x] Conferir temas claro e escuro, larguras de 360 a 1920 px, favoritos, filtros, detalhes e cópia do link. Nenhuma mensagem enviada.
- Arquivos desta rodada em src/components (CatalogSection, AboutSection, VydoFlowSpotlight, CoffeeSupportSection), src/app/globals.css e src/data/catalog.ts.

Configure AUTH_SECRET e ADMIN_PASSWORD no ambiente local e use valores fortes e exclusivos no servidor. O primeiro administrador precisa de ADMIN_PASSWORD para ser criado.

## Imagens no servidor doméstico

- [x] Desativar o otimizador nativo do Next.js. O carregamento de sharp termina com SIGILL (132) no AMD C-60. Manter images.unoptimized habilitado neste servidor.
- Teste após cada deploy com `node scripts/check-home-images.mjs https://vydocode.com.br/`.
- [ ] Gerar variantes WebP ou AVIF antes do deploy para reduzir o tráfego sem processamento no servidor.
# Revisão de catálogo — dezembro de 2026

- [x] Remover os cinco geradores genéricos adicionados na versão 2.0 (bio, ganchos, planejador, prompts de fotos e carrosséis).
- [x] Preservar somente os projetos originais: Criador de Sites, 100 Prompts UGC, Mini Sistemas no Google Sheets e VydoFlow.
- [ ] Aprovar uma nova ferramenta de alto valor antes de qualquer implementação.

## Story Lab — 14/12/2026

- [x] Acrescentar 96 peças em 12 coleções de profissões, nichos e datas, com 12 cenas geradas e prompts de edição copiáveis para as 240 peças.

- [x] Integrar /story-lab ao catálogo, ao UGC Studio e ao sitemap.
- [x] Expandir para 144 peças em 18 coleções com 48 motivos ilustrados, oito estilos clássicos, fotos reais e favoritos locais.
- [x] Separar a exportação da figurinha transparente e do Story com foto.
- [x] Ampliar o Story Lab para 240 peças em 30 coleções, com uma foto gerada por peça, tipografia editável, ilustrações e prompts personalizados.
- [x] Separar miniaturas e imagens do editor e testar duplicatas por conteúdo no script de navegador.
- [x] Integrar ao Story Lab o contorno estimado de uma mão com MediaPipe, traçado manual e edição dos detalhes de margem. O modelo local é o [Hand Landmarker float16 v1](https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task). Ao atualizar o pacote, sincronizar os arquivos vision_wasm_internal em public.
- [ ] Conferir o ajuste de mãos parcialmente ocultas em celulares reais e o consumo de memória no navegador do Instagram.
- [ ] Validar a cópia e o compartilhamento dentro do Instagram em Android e iOS.
- [ ] Avaliar com Marcelo o kit de divulgação com várias peças por produto.
