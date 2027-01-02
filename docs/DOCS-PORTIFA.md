# Documentação no padrão do Portifa

O site de documentação (https://uaiui.lpereira.me) usa a interface da documentação do UaiUI que está no ar no Portifa (https://lpereira.me/projetos/uaiui/). Aquela interface é um porte deste site (v0.2.0), redesenhado a partir do Figma. Aqui ela volta, copiada do Portifa, com o conteúdo deste repositório.

Regra da interface: **a moldura da página usa a identidade do site (tokens do Portifa); só o exemplo, o código e as tabelas usam tokens do UaiUI.**

O cabeçalho e o rodapé do Portifa estão em `docs/CHROME-PORTIFA.md`.

## Origem

- Repositório `lucas-per/portifa`, commit **`a0e8583ad32f6cb6511c98124f42cf791658d5d3`** (site `v1.5.1`). O Portifa usa o pacote na v0.4.0; este repositório está na v0.6.0. Os 19 tokens do DS que a página lê existem no `tokens-wrapper.css` da v0.6.0.
- Material de referência: `~/Projetos/Materiais/portifa-docs-uaiui-referencia-a0e8583.md` (sha256 `31bd0df2fc01369ed2b0ac2cce4b16a0e93ad505e6bb1a19bead07daba10e455`; não entra no repositório). O código foi extraído dos blocos do material por script, sem redigitar; as contagens de linhas batem com a tabela da seção 1 dele. O woff2 da Plus Jakarta Sans veio do commit (`git -C ~/Projetos/portifa show a0e8583:…`).

Para ver o que mudou no Portifa depois do commit de origem (só leitura):

```bash
git -C ~/Projetos/portifa fetch origin
git -C ~/Projetos/portifa diff a0e8583 origin/main -- src/layouts/UaiuiDocsLayout.astro src/components/uaiui src/config/uaiui-nav.ts src/utils/stable-id.ts src/pages/projetos/uaiui src/styles/tools/uaiui-docs.css src/styles/tools/uaiui-docs-ds.css src/styles/tools/uaiui-code-font.css src/styles/tokens src/assets/fonts/plus-jakarta-sans-variable.woff2
```

## Arquivos

| Portifa (a0e8583) | Aqui | Como |
|---|---|---|
| `src/layouts/UaiuiDocsLayout.astro` | `src/layouts/DocsLayout.astro` | corpo (do wrapper em diante) literal; o BaseLayout virou `<head>` (com o preload das fontes, D12), skip link, chrome e `<main>` aqui (D1) |
| `src/components/uaiui/{DocsSidebar,DocsSearch,DocsDensity,DocsIcon,CodeBlock,Example,PropsTable}.astro`, `icons.ts`, `docs.ts` | `src/components/portifa-docs/` | literais; só os caminhos de `import` mudaram |
| `src/utils/stable-id.ts` | `src/components/portifa-docs/utils/stable-id.ts` | literal |
| `src/config/uaiui-nav.ts` | `src/components/portifa-docs/config/uaiui-nav.ts` | rotas e uma descrição (D6) |
| `src/styles/tools/uaiui-docs.css`, `uaiui-docs-ds.css` | `src/styles/portifa-docs/` | literais, com os nomes em colisão renomeados (D3) |
| `src/styles/tools/uaiui-code-font.css` | não veio | JetBrains Mono 400 do `@fontsource` (D4) |
| `primitives.css`, `semantics.css` (só o que a página lê) | `src/styles/portifa-docs/tokens.css` | em `.uaiui-docs`, não em `:root` (D2) |
| `fonts.css` (Plus Jakarta Sans) | `src/styles/portifa-docs/fonts.css` + `src/assets/fonts/plus-jakarta-sans-variable.woff2` | nome de família próprio (D4) |
| `src/pages/projetos/uaiui/{index,tokens}.astro`, `componentes/*.astro` | `src/pages/index.astro`, `tokens.astro`, `componentes/*.astro` | estrutura do Portifa, texto deste repositório (D8) |
| — | `src/styles/portifa-docs/base.css` | base da página, no lugar do antigo `site.css` (D5) |
| — | `src/pages/sitemap.xml.ts` | sitemap (D11) |
| — | `src/components/portifa-docs/DocsTheme.astro`, `tema.ts`, `src/styles/portifa-docs/uaiui-docs-tema.css` | tema dos exemplos, adição deste repositório (D13) |

Saíram: `src/pages/docs/**`, `src/components/{Header,Sidebar,Search,Example,CodeBlock,PropsTable}.astro`, `src/data/{nav,icons,url}.ts`, `src/scripts/site.ts`, `src/styles/site.css` (o hero, o cabeçalho próprio do docs com os seletores globais de tema e densidade, a gaveta e o índice "Nesta página").

## Adaptações

Cada uma está marcada no código com `ADAPTAÇÃO UaiUI` (`grep -rn "ADAPTAÇÃO UaiUI" src`). O que não está marcado é cópia literal.

- **D1. Layout.** O BaseLayout do Portifa não existe aqui: `<head>`, skip link, cabeçalho e rodapé do Portifa e o `<main>` ficam em `DocsLayout.astro`. O `<title>` é o do Portifa, `"<página> · UaiUI DS"`. Os tokens do DS vêm do `tokens-wrapper.css` (wrapper `.uaiui`, no mesmo elemento de `.uaiui-docs`), no lugar do `tokens.css` no `:root`: nada do DS fica no `:root`. Os arquivos gerados não mudaram.
- **D2. Tokens do Portifa.** Os 68 que a página lê (36 primitivos, entre cores, escala e pesos, e 32 semânticos, com `--header-mobile-*`; seção 4.1 do material) mais as 3 famílias ficam num bloco só, `.uaiui-docs { … }`, nunca em `:root`. Eles não alcançam o chrome nem o resto da página.
- **D3. Colisões.** `.uaiui` e `.uaiui-docs` estão no mesmo elemento e têm a mesma especificidade: quem vence é a ordem dos arquivos, e qualquer ordem quebra um dos lados num nome que coincide. Os nomes em colisão foram renomeados na cópia (tabela abaixo). Com isso, a ordem deixa de importar.
- **D4. Fontes.** Título: Plus Jakarta Sans do Portifa (variável, 700–800, `font-display: optional`), com o nome "Portifa Plus Jakarta Sans". Corpo: "Portifa DM Sans" variável do chrome (tem o peso 500 do rótulo de grupo do menu). Rótulos e código: JetBrains Mono do `@fontsource` (400 e 700), no lugar da 700 do Portifa e do subset 400 de `uaiui-code-font.css`: a "Portifa JetBrains Mono" só tem 700 e deixaria o código em negrito. Licença da Plus Jakarta Sans: SIL OFL 1.1, "Copyright 2020 The Plus Jakarta Sans Project Authors" (https://github.com/tokotype/PlusJakartaSans), texto em `src/assets/fonts/OFL-Plus-Jakarta-Sans.txt` (baixado do repositório oficial).
- **D5. Base da página** (`base.css`). O CSS global do Portifa não veio no material. Ficam: os `@fontsource` (as famílias que o wrapper do DS lê nos componentes dos exemplos), `box-sizing` (o docs já tinha), `html { color-scheme: light }` (a moldura é sempre clara), o fundo off-white do site no `body` (valor do primitivo `--yellow-1` copiado, porque os tokens do Portifa não alcançam o `body`), o skip link e `main[tabindex="-1"]:focus`.
- **D6. Rotas.** `/` (Introdução), `/tokens/` e `/componentes/<nome>/`, com barra final, como no Portifa. As descrições são as deste repositório; só a do Toast muda ("Aviso curto que aparece depois de uma ação ou de um evento: salvou, falhou, nova versão. Não bloqueia a tela."; a do Portifa dizia "some sozinho").
- **D7. Faixa "UaiUI design system".** A frase do Portifa ("…e em breve disponível no GitHub") ficou desatualizada; vale a do hero da página inicial anterior: "Sistema de design com bordas retas, sombras duras e temas por tokens. Cada componente tem preview, código e requisitos de acessibilidade."
- **D8. Páginas.** Estrutura do Portifa (lead como prop, h1 vindo do nav, callouts `--use`/`--avoid`, cards, tabela com região focável, amostras) com o texto deste repositório. Saíram as frases que ficariam falsas sem os seletores globais: "Use o seletor no cabeçalho para ver." (Introdução; voltou na PR 2, com o tema, como "Use os controles de cada exemplo para ver.", só na Introdução: a página Tokens não tem exemplo, e as amostras de cores ficam fora de palco), "como neste site" (Introdução, sobre `tokens.css`) e "Mude o tema no cabeçalho para ver as cores trocarem." (Tokens). O lead de Tokens perdeu o `<code>` em volta de `tokens.css` (a prop é texto).
- **D9. Toast.** A demonstração principal é a do Portifa: "Mostrar aviso", região viva vazia, `<template>`; fechar pelo X, por Desfazer ou com Esc devolve o foco ao botão; os tons estáticos voltam em 2 s. O texto da página foi ajustado a ela; o conteúdo de acessibilidade é o deste repositório (regiões `aria-live="polite"` e `role="alert"`, toast sem `role`, Esc como requisito de quem integra, entrada de 100 ms só em opacidade). Saiu a frase que dizia que o exemplo não fecha com Esc.
- **D10. Skip link.** Continua um só, o primeiro focável, filho direto do `<body>` (A8 do chrome). Ganhou a classe `uaiui` no próprio `<a>`, para ter os tokens do DS sem o `:root`. Por isso o `button.css` é importado no layout; o do accordion e o do toast entram só na página deles, como no Portifa.
- **D11. Sitemap.** `src/pages/sitemap.xml.ts` gera `dist/sitemap.xml` a partir de `uaiui-nav.ts`, com as URLs do canonical (sem dependência nova).
- **D12. Preload das fontes** (PR 2, commit próprio). O BaseLayout do Portifa faz preload da Plus Jakarta Sans e da DM Sans variáveis; a PR 1 não trouxe isso para o `DocsLayout.astro`. Sem o preload, o navegador só pede as fontes depois de ler o CSS e pintar. Com `font-display: optional`, a Plus Jakarta Sans perde a janela e os títulos ficam na fonte genérica até a visita seguinte (o arquivo já em cache). A DM Sans (`swap`) não fica presa: aparece na genérica e troca quando chega. Correção: o mesmo preload do BaseLayout (`import` do `.woff2`, que devolve o arquivo com hash do `url()` do CSS, e `<link rel="preload" as="font" type="font/woff2" crossorigin>`), mantendo `optional`. Medido no Chromium (perfil novo, sem cache, rede simulada), com a fonte desenhada lida por `CSS.getPlatformFontsForNode`:

  | Rede | Build | Fontes pedidas em | Primeira pintura | Títulos (h1, h2, faixa) | Corpo e rodapé |
  |---|---|---|---|---|---|
  | 150 ms, 1,6 Mbit/s | sem preload | ~1,2 s (depois da pintura) | ~1,2 s | Liberation Sans (genérica) | DM Sans, trocada ~0,7 s depois da pintura |
  | 150 ms, 1,6 Mbit/s | com preload | ~0,16 s | ~1,55 s | Plus Jakarta Sans | DM Sans, já na primeira pintura |
  | 400 ms, 0,4 Mbit/s | sem preload | ~4,5 s | ~4,5 s | Liberation Sans | DM Sans, trocada ~2,6 s depois |
  | 400 ms, 0,4 Mbit/s | com preload | ~0,45 s | ~5,85 s | Plus Jakarta Sans | DM Sans, já na primeira pintura |

  Custo: a primeira pintura atrasa (~0,33 s na primeira rede, ~1,3 s na segunda), porque os 64 KB das duas fontes passam a dividir a banda com o CSS; o carregamento total fica igual. É o mesmo comportamento do Portifa. A JetBrains Mono 700 do chrome (`swap`, só rótulos) e as do `@fontsource` (`swap`) continuam sem preload, como no Portifa.
- **D13. Tema dos exemplos** (PR 2). **Adição deste repositório: não existe no Portifa nem no Figma.** Arquivos novos: `DocsTheme.astro`, `tema.ts` e `uaiui-docs-tema.css`; alterados, com a marca: `Example.astro` e `DocsLayout.astro`. `docs.ts` e `DocsDensity.astro` continuam cópias literais.
  - **Onde vale:** só no palco de cada exemplo (`.uaiui-docs__stage`). A moldura (o wrapper `.uaiui.uaiui-docs`) nunca recebe o tema e continua clara; o bloco de código (painel Código, fora do palco) também não muda, e já é escuro nos dois temas.
  - **Como:** o palco tem sempre a classe `uaiui` (um `.uaiui` aninhado). Escuro é `data-uaiui-theme="dark"` no palco; Claro é a ausência do atributo. Como o `.uaiui` aninhado redeclara todos os tokens, o palco recebe também uma cópia do `data-uaiui-density` do wrapper: sem ela, voltaria para Confortável. No `tokens-wrapper.css`, os blocos do escuro (288 propriedades) e das densidades (174 cada) não têm nenhum nome em comum, então as combinações não dependem da ordem dos arquivos.
  - **Controle:** `fieldset` com legenda "Tema" e rádios Claro e Escuro, com as classes do controle de densidade (mesmo visual), à direita dele numa linha (`.uaiui-docs__controls`); quando não cabem lado a lado, Tema desce para baixo de Densidade. Medido nas três páginas, de 4 em 4px: lado a lado de 604 a 764px e de 936px em diante; Tema embaixo de 320 a 600px e de 768 a 932px (a partir de 768px o menu lateral divide a largura). Um grupo por exemplo (`name` terminando em `-tema`), sincronizados na página.
  - **Escolha:** vale para a página toda e para as outras páginas; fica em `localStorage`, chave `uaiui-theme`, só com o valor `dark` (Claro apaga a chave; outro valor vale Claro). Não segue o tema do sistema. As chaves antigas do site anterior (`uai-theme`, `uai-density`) são ignoradas. Anúncio no mesmo `role="status"` da densidade: "Tema dos exemplos: Escuro." / "Claro.".
  - **Antes da pintura:** um script inline no início do wrapper, logo depois do da densidade, instala um `MutationObserver` que marca cada palco e cada rádio de tema assim que ele entra no documento (os palcos vêm depois do script); ele se desliga no `DOMContentLoaded`. `tema.ts` reaplica o estado salvo (idempotente), cuida da troca e acompanha a densidade do wrapper (observando o atributo, sem mexer em `docs.ts`).
  - **Medido no Chromium:** nenhum quadro pintado com palco claro ou sem a densidade (rede lenta, página chegando em pedaços); tema escuro × Confortável, Padrão e Compacto no Button, no Accordion e no Toast (com o "Mostrar aviso"): os 174 tokens de densidade do palco iguais aos do wrapper, tamanhos iguais aos do claro, moldura e código iguais; Tab da densidade vai para a opção marcada do Tema, setas trocam, anel de foco de 2px com 17,51:1; contraste da legenda 5,78:1, opção não marcada 11,47:1, marcada e sublinhado 4,59:1 (os mesmos da densidade); sem rolagem horizontal de 320 a 1440px.
  - **Observado:** a legenda do controle de densidade começava na borda inferior do palco (0px, como no Portifa); no escuro, as legendas ficavam encostadas no palco. Resolvido em D15.
- **D14. Aba ativa sem a faixa azul** (`uaiui-docs-ds.css`, desvio da cópia). **REVOGADA pela D17** (histórico mantido): Saiu o indicador de 4px (`::after`, `--ui-brand-band`) sob a aba ativa de Preview e Código, por decisão do Lucas: a aba ativa se distingue **só pelo fundo** (`--ui-bg-page` contra `--ui-bg-panel`) fora do forced-colors. Em `@media (forced-colors: active)` o fundo some, então a faixa continua só ali, em `Highlight` (o bloco passou a declarar `content`, posição e altura, que antes vinham do bloco removido). `aria-selected` não mudou. Os sublinhados das opções de Densidade e Tema (`__segment`) ficam: neles o sublinhado é o único sinal do item marcado.
- **D17. Faixa da aba ativa restaurada** (PR 2 da auditoria; achado B-01; revoga a D14). Decisão do Lucas: voltar a faixa azul. Motivo: WCAG 1.4.11, porque a aba ativa só se distinguia pelo fundo, a 1,34:1 contra a barra. Em `uaiui-docs-ds.css`, o bloco base `.uaiui-docs__tab[aria-selected='true']::after` (4px, `--ui-brand-band`, embaixo) voltou igual ao do Portifa; o bloco de `forced-colors` ficou como a D14 o deixou (autossuficiente, em `Highlight`; é o mesmo `::after`, então a faixa não se duplica). A D15 (8px acima dos controles) e os sublinhados de Densidade e Tema não mudaram. Medido no Chromium (Button, Claro e Escuro, 320, 375, 768 e 1440px): faixa `rgb(5, 122, 189)` de 4px, embaixo da aba ativa e só nela (a inativa não tem `::after`; ao trocar para Código a faixa vai para essa aba), com **3,41:1** contra a barra (`--ui-bg-panel`) e **4,59:1** contra a aba ativa (`--ui-bg-page`), os dois acima de 3:1; aba de 93×44px, barra de 46px e altura da página iguais às de antes, sem rolagem horizontal em nenhuma combinação (a faixa é `position: absolute`).
- **D15. Folga acima dos controles** (`uaiui-docs-tema.css`, desvio da cópia). `padding-top: var(--scale-x2)` (8px) em `.uaiui-docs__controls`, nos dois temas: a legenda "Densidade" (e "Tema") ficava colada no palco (0px). Sem variável nova. Medido a 320, 375, 768 e 1440px: folga de 0 para 8px, sem rolagem horizontal; a página cresce 32px no Button (4 exemplos × 8px).
- **D16. Busca: item ativo visível, combobox e Ctrl+K com o menu mobile** (PR de acessibilidade da busca; achados B-02, B-05 e B-09 da auditoria). Desvios da cópia do Portifa, todos marcados `ADAPTAÇÃO UaiUI (D16` em `docs.ts`, `DocsSearch.astro` e `uaiui-docs.css`:
  - **B-02 (WCAG 2.4.7, 2.4.11).** Ao fim de `render()`, `scrollIntoView({ block: 'nearest' })` no `[aria-selected="true"]`. Antes, com a lista cortada pela altura da tela, ↓ selecionava um item fora da vista e o Enter ia para ele. Medido antes: item ativo fora da lista visível depois de ↓×5 em 375×667 e 1280×600; depois: dentro, nos dois.
  - **B-05 (4.1.2).** `aria-expanded` do campo acompanha a existência de resultados: `false` no HTML, `true` com resultados, `false` em "Nada encontrado." e quando a busca fecha. O `<li role="option">` deixou de ter um `<a tabindex="-1">` dentro (interativo dentro de option) e passou a ter `<span class="uaiui-docs__search-item">`; o clique no item faz o que o Enter faz (`window.location.href`), por um `click` na lista. Escolhida por ser a menos invasiva: o `role` e a navegação por teclado continuam iguais, e o `<a>` nunca recebia Tab. Perda aceita: abrir um resultado em nova aba pelo menu do botão direito.
  - **CSS (`uaiui-docs.css`, só os seletores do item).** Os seletores `a`, `a:hover` e `[aria-selected='true'] a` dos resultados (e o `[aria-selected='true'] a` do bloco `forced-colors`, que também casava pelo `<a>`) passaram a casar por `.uaiui-docs__search-item`. Acrescentado `cursor: pointer`, que o `<a>` tinha por padrão. Medido antes e depois (24 propriedades do item, do título e do `<small>`, nos estados normal, ativo e hover, em Claro e Escuro): nenhuma diferença. Única diferença, só em `forced-colors`: o texto do item normal e do hover era `LinkText` (por ser um link) e agora é `CanvasText`.
  - **B-09 (2.4.3).** `open()`, se o menu mobile do chrome estiver aberto, clica no `[data-menu-toggle]` antes de `showModal()` (o próprio botão levanta o `inert` e atualiza `aria-expanded` e o rótulo) e só depois guarda o `opener`, que nesse caso é o botão do menu, já fechado. Antes, a busca abria dentro do `<main>` inerte, o que só funciona porque o Chromium deixa o modal sair do `inert`. Escolhido fechar o menu, e não ignorar o atalho, para o Ctrl+K continuar funcionando. O código do chrome não foi tocado.
  - **Testes:** `tests/portifa-docs/busca.test.mjs` (3 estáticos; 3 em Chromium, que procuram Playwright e Chromium na máquina e se pulam, com o motivo, se não os acharem).
- **D18. Títulos do Accordion e nome dos blocos de código** (PR 4 da auditoria; achados B-04 e B-11). Dois desvios da cópia do Portifa, marcados `ADAPTAÇÃO UaiUI (D18` em `accordion.astro` e `CodeBlock.astro`:
  - **B-04 (WCAG 1.3.1, 2.4.6).** Os três `h3` da demo do Accordion (são do componente e não mudaram) vinham antes do primeiro `h2` da página: o outline era `h1 → h3 → h3 → h3 → h2 Instalação`. Entrou `<h2 class="uaiui-docs__sr-only">Demonstração</h2>` logo antes do primeiro `<Example>`, só para leitor de tela: `h1 → h2 (oculto) → h3 → h3 → h3 → h2 Instalação`. Escolhido (no lugar de um `h2` visível) por ser a opção que não muda nada visível e que acompanha Button e Toast, que não têm título antes do primeiro exemplo. O nome é "Demonstração" e não "Exemplo" para não se confundir com o `h2` "Exemplos" mais abaixo. O `h2` oculto herda as regras de `.uaiui-docs__body > h2` (margem e o divisor `::before`), mas por ser `position: absolute` de 1×1px com `clip-path` não ocupa espaço nem pinta nada. Medido contra a origin/main `75d5672`: nas 5 rotas, em Claro e Escuro, a 375 e 1440px e com os painéis Preview e Código, os `getBoundingClientRect` de todos os elementos de `.uaiui-docs` (150 a 358 por rota) e a altura da página são idênticos, e a captura da página inteira é idêntica pixel a pixel.
  - **B-11 (WCAG 4.1.2).** O `<pre tabindex="0" aria-label="Código …">` dava nome a um elemento de role genérico, o que o ARIA não permite. Ganhou `role="group"`: o nome passa a valer e não nasce landmark. Escolhido no lugar de `role="region"` porque o `pre` é um trecho de código e não uma seção da página: `region` nomeada vira landmark, e o Accordion iria de 6 para 10 regiões visíveis, o que atrapalha a navegação por landmarks. `region` fica como alternativa a rever se um teste real com leitor de tela mostrar benefício (não verificado). Sem mudança visual: estilos computados do `pre`, do `figure`, da barra, do botão Copiar e do `code` iguais antes e depois, nas 5 rotas, em Claro e Escuro. O Copiar lê `pre.textContent` e o foco não mudou.
  - **Testes:** `tests/portifa-docs/semantica.test.mjs` (3 estáticos; 2 em Chromium, que se pulam, com o motivo, se não houver Playwright e Chromium na máquina).
- **D19. Acabamentos de CSS da moldura** (PR 5 da auditoria; achados B-07, B-08, B-10 e B-12). Quatro desvios da cópia do Portifa, todos em `uaiui-docs.css`, marcados `ADAPTAÇÃO UaiUI (D19, B-xx)`, sem token novo e sem tocar em `base.css`. Medido no Chromium contra a origin/main `c665ab4`:
  - **B-07 (visual).** `padding: 0` em `.uaiui-docs__swatches`: o `ul` ficava com o recuo de 40px do navegador (o reset global de listas do Portifa não veio, D5). **Mudança visual intencional:** as amostras alinham com a coluna do texto. Antes → depois: 1ª amostra em x=60 → 20 (320 e 375px), 360 → 320 (768px) e 448 → 408 (1440px), sempre igual ao x do `h2`, em Claro e Escuro; sem rolagem horizontal; a 320 e 768px as amostras passam de 9 para 8 e de 8 para 7 linhas, e a página de Tokens a 375px de 4316 para 4262px de altura (1440px: 2718, igual).
  - **B-08 (WCAG 1.4.1).** Em `forced-colors`, `.uaiui-docs__swatch-color` ganhou `forced-color-adjust: none` e `border-color: CanvasText` (o `none` também deixaria a borda como o autor escreveu). Antes, as 11 amostras ficavam brancas (Canvas); agora mostram a cor (`rgb(252, 254, 255)`, `rgb(214, 222, 230)`, `rgb(19, 25, 30)`, …). O texto, as tabelas, os títulos e os callouts continuam adaptando. Só o `forced-colors` do Chromium foi emulado (paleta clara); o modo de alto contraste escuro do Windows não foi verificado.
  - **B-10 (WCAG 1.4.12).** `.uaiui-docs__pages-current` deixou de ser `nowrap` com `text-overflow: ellipsis` e passou a `white-space: normal` com `overflow-wrap: anywhere`. A 320px, com o espaçamento de texto da WCAG (linha 1,5, letras 0,12em, palavras 0,16em), "Tokens e temas" estava cortado (151px de conteúdo em 124px) e agora quebra em duas linhas (botão de 46 para 70px de altura, sem rolagem horizontal). Sem o espaçamento, as 5 páginas ficam iguais: uma linha, botão de 224×44.
  - **B-12 (WCAG 2.4.11).** Até 887px, `scroll-margin-top: calc(var(--header-mobile-height) + var(--scale-x2))` (91px) em `.uaiui-docs a[href]`, `button`, `input`, `summary` e `[tabindex]`, a mesma conta que os `h2` já usavam. **Não é `scroll-padding-top` no `html` (`base.css`)**: `--header-mobile-height` só existe em `.uaiui-docs` e nos contêineres do chrome (nunca em `:root`), então no `html` ela não resolveria. Percorrendo a página de trás para a frente (Shift+Tab, 375×667), os elementos que cabem na área visível e ficavam com a borda superior sob o cabeçalho sticky de 83px passaram de **41 para 0** a 375px e de **21 para 0** a 768px. As âncoras seguem a 91px (`#instalacao`, `#uso`, `#props`, `#acessibilidade`), e o skip link não mudou. **Limite conhecido:** elementos mais altos que a área visível (o `pre` de CSS tem até 2067px, e a tabela de Camadas 623px) não cabem ao lado do cabeçalho; para eles o navegador centraliza o bloco e a borda superior sai da tela (por exemplo, top = -654px em vez de 0), o que não deixa o foco inteiro escondido.
  - **O resto não mudou:** nas 5 rotas, em Claro e Escuro, a 375 e 1440px, só diferem as amostras de Tokens (B-07), `white-space` e `text-overflow` do `pages-current` (B-10) e o `scroll-margin-top` até 887px (B-12); a altura da página só muda em Tokens a 375px.
  - **Testes:** `tests/portifa-docs/acabamentos.test.mjs` (3 estáticos; 4 em Chromium, que se pulam, com o motivo, se não houver Playwright e Chromium na máquina). Os 4 de Chromium falham sem as correções.
- **D20. Destino do skip link sob o cabeçalho mobile** (PR 6 da auditoria; achado B-15, WCAG 2.4.11, resolvido). Até 887px o cabeçalho mobile do chrome é sticky (83px). Ativar "Pular para o conteúdo" por teclado levava o topo do `<main id="conteudo" tabindex="-1">` a y=0 (`scrollY` 83), e os primeiros 83px do conteúdo (a faixa "UaiUI design system") ficavam sob o cabeçalho. Adaptação em `base.css`, marcada `ADAPTAÇÃO UaiUI (D20, B-15)`: `scroll-margin-top: calc(2 * 1rem + 2.875rem + 5px + 0.5rem)` (91px) em `main[tabindex="-1"]`, até 887px. É o mesmo deslocamento do B-12 (D19), mas escrito por extenso: o `<main>` fica fora de `.uaiui-docs` e dos contêineres do chrome, então `--header-mobile-height` não chega até ele (e não existe em `:root`); a conta é a de `portifa-chrome/tokens.css` (2 × `--scale-x4` + `--header-mobile-core` + `--header-mobile-divider`) mais `--scale-x2`, em rem e px como lá. Fica em `base.css` (e não em `uaiui-docs.css`) porque lá todo seletor tem de começar por `.uaiui-docs`. Medido no Chromium (rota Button; antes = origin/main `a94fb9a`): a 320, 375 e 768px o `scrollY` vai de 83 para 0, o topo do `main` de 0 para 83 e o primeiro conteúdo de 32 / 32 / 48px (sob o cabeçalho de 83px) para 115 / 115 / 131px (visível logo abaixo); em 1440px nada muda (margem 0, `scrollY` 127). O `main` não tem anel de foco (`outline: none`, A8 do chrome), então não há anel a conferir. Âncoras (`#instalacao`, `#uso`, `#props`, `#acessibilidade`) continuam a 91px; os resultados do B-12 não mudaram; nas 5 rotas, em Claro e Escuro, de 320 a 1440px, a geometria e os estilos são iguais (só muda o `scroll-margin-top` do `main` até 887px), sem rolagem horizontal. Testes: `tests/portifa-docs/skiplink.test.mjs`.
- **D21. Amostra de cores em lista** (pedido do Lucas, que viu /tokens/ em produção: varredura mais fácil). A "Amostra de cores" deixou de ser quadrados em linha que quebravam, com o nome embaixo, e virou uma lista de um item por linha: quadrado de cor à esquerda, nome do token à direita, centralizado na vertical. Só `uaiui-docs.css`, marcado `ADAPTAÇÃO UaiUI (D21)`: `.uaiui-docs__swatches` com `flex-direction: column` e `gap: var(--scale-x2)` (8px entre linhas, sem `flex-wrap`); `.uaiui-docs__swatch` com `display: flex`, `align-items: center`, `gap: var(--scale-x4)` (16px) e `overflow-wrap: anywhere`; `.uaiui-docs__swatch-color` com `flex: none` (todos com 72px de largura, o nome nunca empurra nem encolhe o quadrado). Tamanho do quadrado (72 × 40), borda, fonte e cor do texto ficaram como estavam; sem token novo. O markup (`tokens.astro`) não mudou: segue `ul`/`li`, com o quadrado como `span` vazio e sem texto alternativo (decorativo, como antes). B-07 (padding 0) e B-08 (`forced-color-adjust: none` com borda `CanvasText`) continuam como estavam. Medido no Chromium contra a origin/main `4af0ade`:
  - **Posições (Claro e Escuro iguais).** x do quadrado e do nome, em todos os itens: 20 e 108 (320 e 375px), 320 e 408 (768px), 408 e 496 (1440px). O quadrado fica na coluna do texto (igual ao x do `h2`), os nomes numa só coluna, 16px entre quadrado e nome, 8px entre linhas, e o centro do nome a ≤ 0,875px do centro do quadrado. Antes, o x dos itens variava (4 posições a 375px, 9 a 1440px) e o nome ficava sob o quadrado.
  - **Altura da página /tokens/.** 375px: 4262 → 4232px (−30); 1440px: 2718 → 3037px (+319); 320px: 4565 → 4495px; 768px: 3611 → 3651px. Sem rolagem horizontal em 320, 375, 768 e 1440px, nos dois temas.
  - **Nomes longos.** A 320 e 375px, `interface-function-*-normal-background` quebra em duas linhas (`overflow-wrap: anywhere`) sem empurrar o quadrado. Com o espaçamento de texto da WCAG 1.4.12 a 320px (linha 1,5, letras 0,12em, palavras 0,16em), nenhum nome é cortado nem sobreposto e não há rolagem horizontal (página de 4565 para 4495px sem o espaçamento; 4993 para 4879px com ele).
  - **forced-colors (B-08).** Emulado a 375 e 1440px: as amostras seguem com cor (10 cores distintas entre as 11, como antes), `forced-color-adjust: none` e borda `rgb(0, 0, 0)` (CanvasText). Sem regressão.
  - **O resto não mudou.** Estilos computados (todas as propriedades) e `getBoundingClientRect` de todos os elementos, nas 5 rotas, em Claro e Escuro, a 375 e 1440px (20 configurações, com transições desligadas e propriedades ordenadas; a mesma comparação da origin/main contra ela mesma dá 0 diferenças): as 4 outras rotas têm 0 diferenças. Em /tokens/ diferem a amostra e, só por ela ter mudado de altura, os elementos que a contêm ou vêm depois (altura, `top`/`bottom` e origens de transformação; a 1440px, `grid-template-rows` do menu); nenhuma cor, fonte ou espaçamento mudou fora da amostra.
  - **Testes:** `tests/portifa-docs/acabamentos.test.mjs` ganhou 2 estáticos (a regra da D21 presente e marcada, sem valor solto; o HTML segue `ul`/`li` com 11 itens, sem texto alternativo novo e sem a marca) e 1 em Chromium (320, 320 com espaçamento WCAG, 375, 768 e 1440px: quadrado na coluna do texto, mesma largura, nomes numa coluna, 16px e 8px, centralizado, nada cortado, sem rolagem horizontal). Os testes do B-07 e do B-08 não dependiam do layout antigo e não mudaram.
**Não adaptado de propósito:** os blocos `@media (max-width: 887px)` e `@media (min-width: 768px) and (max-width: 887px)` de `uaiui-docs.css` (que leem `--header-mobile-height`) ficaram como no Portifa, porque o cabeçalho mobile do chrome voltou a ser sticky (decisão 11; A9 em `docs/CHROME-PORTIFA.md`). `--header-mobile-height` está definido em `.uaiui-docs` (D2) e nos contêineres do chrome.
- **D22. Página do Text field** (componente novo do pacote, 0.7.0). Não existe no Portifa: é adição deste repositório, em `src/pages/componentes/text-field.astro`, na estrutura das outras páginas de componente, com a entrada em `uaiui-nav.ts` (selo "novo"), o ícone `alert` em `icons.ts` (o triângulo do Figma, node 18:147) e o Mostrar / Esconder em `docs.ts`. Uma adaptação na cópia, marcada `ADAPTAÇÃO UaiUI (D22)` em `uaiui-docs.css`: a regra geral `.uaiui-docs :focus-visible` ganhou `:where(:not(.uai-text-field *))`. Ela tem a mesma especificidade das regras de foco do componente e carrega depois, então punha um segundo anel no input e levava o anel do botão para fora; o `:where()` mantém a especificidade (0,2,0) para o resto da moldura. Testes: `tests/portifa-docs/text-field.test.mjs`. Desvios do desenho: o rótulo fica sem o espaço de 2% entre letras (não há token, e os outros componentes não usam), e o espaço entre o texto digitado e o botão é `text-field-padding-x` (16, 12 e 12 px), não os 28, 20 e 20 px do espaçador do Figma.

## Colisões

Medido com os 970 nomes do `tokens-wrapper.css` (v0.6.0) e os 75 nomes distintos lidos por `uaiui-docs.css` e `uaiui-docs-ds.css`: 19 do DS, 3 em colisão, 49 do Portifa e 4 locais (`--uaiui-docs-gutter`, `--uaiui-docs-inset`, `--uaiui-docs-layout-shadow`, `--uaiui-docs-pager-shadow-hover`). Dos nomes do Portifa (68 da seção 4.1 e 3 famílias), 3 existem no wrapper:

| Nome | Valor no DS (wrapper) | Valor no Portifa | Quem lê | Solução |
|---|---|---|---|---|
| `--tag-border-subtle` | `var(--ui-border-field)` | `var(--red-6)` | selo "novo" (`__badge`) | `--uaiui-docs-tag-border-subtle` (vermelho, como no Portifa); o DS mantém o seu |
| `--font-family-body` | `"DM Sans"` (@fontsource 400/600) | DM Sans variável 400–600 | texto da moldura; accordion e toast do DS também leem | `--uaiui-docs-font-body: 'Portifa DM Sans', sans-serif` |
| `--font-family-label` | `"JetBrains Mono"` (@fontsource 400/700) | JetBrains Mono 700 (+ 400 só no código) | rótulos e código; button, accordion e toast do DS também leem | `--uaiui-docs-font-label: 'JetBrains Mono', monospace` |
| `--font-family-title` | não existe | Plus Jakarta Sans | faixa, h1, h2 e h3 | sem colisão; renomeado por coerência: `--uaiui-docs-font-title: 'Portifa Plus Jakarta Sans', sans-serif` |

Resultado: 71 propriedades em `.uaiui-docs`, **0** em `:root`, **0** de interseção com o wrapper. O teste `colisão` falha se um nome do bloco aparecer no wrapper (por exemplo, se uma versão futura do DS criar um `--surface-*`).

## Mapa de z-index

| Elemento | z-index |
|---|---|
| skip link | 100 |
| busca (`<dialog>` com `showModal()`) | camada superior |
| painel Cases (chrome, desktop) | 20 |
| cabeçalho mobile (chrome, sticky), com o painel do menu dentro | 10 |
| barra do cabeçalho mobile; opção de densidade ou de tema com foco | 1 (locais) |
| menu lateral (`sticky`, a partir de 768px) | sem z-index |

Saíram o `.docs-header` (5) e a gaveta (30). Medido no Chromium: a 767, 768 e 887px, com a página na âncora `#acessibilidade` do Button, o `h2` fica a 91px do topo e o cabeçalho mobile termina em 83px; a 768 e 887px o menu lateral fica a 123px (83 + 40). A 888px o cabeçalho mobile some e o menu fica a 40px. A 888px o painel Cases abre por cima do menu lateral.

## Interferências com o chrome

- **Landmarks:** em todas as larguras, 1 `banner` e 1 `contentinfo` visíveis e 1 `main`. `nav` com nomes únicos: "Menu do site" (menu mobile do chrome, só aberto), "Documentação do UaiUI DS" (menu lateral; fechado no celular) e "Páginas anterior e seguinte".
- **`inert`:** com o menu mobile aberto, o script do chrome marca como `inert` o skip link, o cabeçalho desktop, o `<main>` (com a busca e o "Páginas" dentro) e os dois rodapés.
- **Ctrl+K com o menu mobile aberto:** a busca fecha o menu antes de abrir e o Esc devolve o foco ao botão do menu, já fechado (D16, B-09). O `<dialog>` não abre mais dentro do `<main>` inerte.
- **`isolamento.css` (chrome):** neutralizava o `:focus-visible` global do `site.css`. Sem o `site.css`, ficou sem o que neutralizar; continua como proteção, sem efeito colateral.

## Débitos de acessibilidade do Portifa (registrados, não corrigidos)

Da seção 6 do material. A auditoria de acessibilidade será refeita sobre esta interface.

Registrados no design-notes do Portifa:

1. Divisores e sombra do pager abaixo de 3:1 (decorativos): divisor sob a faixa, linha vertical do menu, divisor antes de cada `h2` (1,98:1 e 2,04:1) e sombra do pager (2,91:1).
2. "Páginas" a 320 e 360px com texto a 200%: "PÁGINAS" vaza do rótulo, dentro do botão.
3. Toast a 200%: ícone e texto só ficam juntos a partir de 283px de largura.
4. Título do accordion com palavra longa a 200% em 320px: a seta sai da borda (o título do DS precisa de `min-width: 0` e quebra de palavra).
5. Botão `ghost` com rótulo curto pode ficar abaixo de 44px de largura (`padding-inline: 0` no DS).
6. Componentes do DS em px: só o zoom os amplia, não o tamanho de texto.
7. Ordem do Tab × ordem visual no celular (Densidade acima de "Páginas", divergência do Figma).
8. Divergências do Toast com a página do DS: (a) toast sem `role`, (b) saída sem animação. Do lado do DS, o texto deste repositório já diz as duas coisas (PR A).

Débito da PR de ajustes (D14), **resolvido pela D17** (B-01): a aba ativa só pela cor de fundo (`--ui-bg-page` #fcfeff contra `--ui-bg-panel` #d6dee6, **1,34:1**, WCAG 1.4.1 e 1.4.11). Com a faixa de volta, o sinal é a faixa de 4px (`--ui-brand-band`): **3,41:1** contra a barra e 4,59:1 contra a aba ativa, os dois acima de 3:1.

Observações da leitura do código (não medidas):

1. O mesmo controle de densidade se repete em cada exemplo (vários grupos "Densidade" sincronizados). O de tema (D13) segue o mesmo padrão.
2. Exemplo "Item desabilitado" do Accordion: os `h3` dos itens ("Seção disponível", "Seção indisponível") ficam no mesmo nível do `h3` do título do exemplo ("Item desabilitado"), como irmãos, não como filhos (WCAG 1.3.1). Medido na PR 4: outline `… h2 Exemplos → h3 Item desabilitado → h3 Seção disponível → h3 Seção indisponível`. Severidade baixa: não impede nada, só achata a estrutura que um leitor de tela navega por títulos. Os `h3` são do componente (o nível é escolha de quem usa, como diz a página); não corrigido.
3. Toasts estáticos que somem e voltam em 2 s (WCAG 2.2.2).
4. Rótulos de grupo do menu são `<p>`, não títulos.
5. Regiões roláveis com foco (tabelas) e nota de rolagem só no celular.
6. Tema escuro não exposto no Portifa. Aqui ele entrou na PR 2, só no palco dos exemplos (D13).

## Ambiguidades do material e o que foi decidido

1. **CSS global do Portifa (reset de `html` e `body`) não veio.** Ficou o mínimo em `base.css` (D5), com o `box-sizing` que o docs já tinha. Nas medidas (320 a 1440px) nenhuma largura tem rolagem horizontal. Efeito visível: a lista de amostras de cores (`ul.uaiui-docs__swatches`) fica com o recuo padrão de 40px do navegador, porque a cópia não zera o `padding` dela (os cards zeram); se o CSS global do Portifa zera o `padding` das listas, lá ela não tem esse recuo. Não foi mexido na cópia. **Resolvido na D19 (B-07).**
2. **Rótulos da densidade.** O controle é cópia do Portifa (Confortável, Padrão, Compacto); o texto da Introdução continua o deste repositório ("Comfortable, Standard e Compact").
3. **Toast.** Decidido pelo Lucas: demonstração do Portifa, texto ajustado (D9).
4. **Níveis de título no Accordion.** O Portifa usa `h2` nos itens do primeiro exemplo; ficou o exemplo deste repositório, com `h3` (o primeiro exemplo vem logo depois do `h1`, então pula o nível `h2`). Fica para a auditoria nova. (Resolvido na demo pela D18, com um `h2` oculto; o exemplo "Item desabilitado" é o débito 2 acima.)
5. **`{propsTitle}` do Portifa** (contorno de um panic do `astro check` com o texto literal `<h2>Props</h2>`): não foi preciso. Aqui o `astro check` passa com o texto literal.
6. **Texto da faixa.** A frase do hero anterior (D7).
7. **Testes do Portifa e frames do Figma não vieram.** Os testes foram escritos aqui, no padrão de `tests/portifa-chrome`. O visual não foi comparado lado a lado com o site no ar (lpereira.me/projetos/uaiui/); as capturas desta PR são deste site.

## Rotas antigas e redirecionamentos

As rotas `/docs/…` deixaram de existir, sem redirecionamento (decisão 10: o site é provisório e não há links externos para elas).

Para o Portifa (chat do Site), **só depois que `uaiui.lpereira.me` estiver no ar**, os 301 das páginas de lá:

| De | Para |
|---|---|
| https://lpereira.me/projetos/uaiui/ | https://uaiui.lpereira.me/ |
| https://lpereira.me/projetos/uaiui/tokens/ | https://uaiui.lpereira.me/tokens/ |
| https://lpereira.me/projetos/uaiui/componentes/accordion/ | https://uaiui.lpereira.me/componentes/accordion/ |
| https://lpereira.me/projetos/uaiui/componentes/button/ | https://uaiui.lpereira.me/componentes/button/ |
| https://lpereira.me/projetos/uaiui/componentes/toast/ | https://uaiui.lpereira.me/componentes/toast/ |

No `_redirects` do Portifa (Cloudflare Pages) as cinco cabem numa linha: `/projetos/uaiui/* https://uaiui.lpereira.me/:splat 301`. As âncoras (`#principios`, `#instalacao`, `#props`…) têm os mesmos `id` nos dois sites.

## Testes

Na raiz, depois de `npm run build`:

```bash
node --test "tests/portifa-docs/*.test.mjs" "tests/portifa-chrome/*.test.mjs"
```

`tests/portifa-docs` cobre: colisão dos tokens do Portifa com os 970 nomes do wrapper (0) e nada em `:root`; todo `var()` dos CSS da documentação com definição; todo seletor começando por `.uaiui-docs`; links internos do HTML gerado e do sitemap existentes e com barra final, sem `/docs`; canonical igual ao sitemap; sha256 e licença da Plus Jakarta Sans; o preload das duas fontes em todas as páginas, apontando para o mesmo arquivo do `url()` do CSS, com `optional` mantido; os blocos do cabeçalho sticky presentes na cópia; marcas `ADAPTAÇÃO UaiUI`; o layout sem `tokens.css` e o skip link com `uaiui`. `tema.test.mjs` cobre o tema (D13): o CSS novo sem propriedades (zero colisão) e com seletores `.uaiui-docs`; no HTML gerado, todo palco com `uaiui` e sem tema ou densidade fixos, uma linha Densidade \| Tema por exemplo, nesta ordem, com Claro marcado e `name` único; nenhum elemento com `data-uaiui-theme` no HTML e nenhum `.uaiui` no painel Código; o script inline antes dos palcos e depois do da densidade, a chave `uaiui-theme` só com `dark`, a cópia da densidade, nada de `prefers-color-scheme` nem das chaves antigas; a frase só na Introdução.

`busca.test.mjs` (D16) cobre a busca: o código sem `<a>` no option, com `scrollIntoView`, `aria-expanded` sincronizado e o menu fechado antes do `opener`; o HTML gerado com `aria-expanded="false"`; e, em Chromium (se Playwright e Chromium existirem na máquina; senão pulados), o item ativo visível depois de ↓×5 em 375×667 e 1280×600, a lista vazia com `aria-expanded=false` e o Ctrl+K com o menu mobile aberto.

**Pendência:** estes testes e os do chrome não rodam no `npm run check` nem no CI (`package.json`, `scripts/` e `.github/` estavam fora do escopo).

## Limites conhecidos

- Texto ampliado a 200% e zoom: não verificados.
- Só Chromium; sem Firefox, Safari, toque real nem leitor de tela.
- O tema dos exemplos (D13) foi medido só no Chromium, sem leitor de tela.
