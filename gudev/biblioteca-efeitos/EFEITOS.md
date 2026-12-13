# Biblioteca de efeitos da GuDev

Criada em 11/12/2026 (masterclass do Davi, Módulo 3). **Regra:** aqui só entra efeito com código funcionando e testado. Nome de efeito sem implementação não conta.

Onde está o código de cada um:
- **`index.html` (esta pasta):** 21 efeitos novos em blocos independentes (`/* == EFEITO: nome == */` no CSS + função com o mesmo nome no JS). GSAP 3.13 em `vendor/` (ScrollTrigger, SplitText, Flip; desde a 3.13 todos os plugins são grátis, licença padrão da GSAP).
- **Kit de movimento** `gudev/reactbits-knowledge/examples/kit/gudev-motion-kit.js` (16 efeitos, JS puro, zero dependência; tabela no README de lá).
- **Efeitos grandes** em `gudev/efeitos/` (WebGL, fluido, vidro, partículas) e nos sites (`sites/<nome>/`).

Testado em 11/12/2026 no Playwright (Chromium sem GPU): 1440 e 390 px, sem erro de console, sem rolagem lateral; Flip, onda líquida, View Transition e contadores conferidos por script. **FPS não medido** (aqui o WebGL e o compositor são por software): medir no celular antes de prometer.

Como ler a ficha: **Dif.** = dificuldade de implementar (1 fácil a 5 difícil). **Custo** = custo de desempenho (baixo: só transform/opacity ou CSS; médio: JS por quadro ou filtro; alto: WebGL/canvas cheio).

---

## Hero

| Efeito | Resultado | Biblioteca | Dif. | Custo | Celular | Usar em | Não usar quando |
|---|---|---|---|---|---|---|---|
| `texto-por-linha` (aqui) | Título sobe linha por linha saindo de máscara | GSAP SplitText (`mask:'lines'`, `autoSplit`) | 2 | baixo | igual; refaz a quebra quando a largura muda | qualquer hero editorial | título de 1 palavra (use `palavra-com-imagem`) ou se já tem outra abertura forte |
| `palavra-com-imagem` (aqui) | Foto/gradiente dentro das letras, máscara abre da esquerda | CSS `background-clip:text` + GSAP | 2 | baixo | fonte ≥ 90 px, senão a imagem some | marca de nome curto (café, bar, oficina) | nome longo; foto com pouco contraste |
| `cinematic-hero` | Abertura com objeto 3D/foto e timeline única < 2,5 s | GSAP timeline | 3 | médio | sem `pin` | ver CURVA (`sites/curva/src/app.js`, "abertura") | se atrasa o conteúdo; regra do `06` |
| Objetos flutuando que reagem ao mouse | Instâncias 3D na frente do título, mouse empurra com mola | Three.js `InstancedMesh` | 4 | alto | 90 grãos, DPR 1,5, sem mouse | CURVA (`sites/curva/src/graos.js`) | produto que precisa ser foto real (comida) |
| Revelação de objeto 3D | Objeto que monta/acende na entrada | Three.js | 4 | alto | fallback em imagem | Andrade (viga), Lume (aliança), Fusca Itamar | sem motivo de marca |
| Fundo em vídeo | Vídeo mudo em loop com pôster | HTML `<video muted playsinline>` | 1 | médio | vídeo ≤ 480 px no arquivo único | VEREDA 2.0 (RAM) | sem vídeo bom do cliente |
| Entrada escalonada | Elementos entram em sequência | GSAP `stagger` | 1 | baixo | igual | tudo | em todas as seções (vira "cara de IA", ver `03`) |

## Rolagem

| Efeito | Resultado | Biblioteca | Dif. | Custo | Celular | Usar em | Não usar quando |
|---|---|---|---|---|---|---|---|
| `parallax-css` (aqui) | Camadas em velocidades diferentes | **CSS** `animation-timeline: view()`; GSAP só de reserva | 1 | baixo (roda fora da thread principal) | igual | foto + título grande, arquitetura | texto longo em cima (enjoa) |
| `cartas-empilhadas` (aqui) | Cada carta gruda e a de baixo encolhe e escurece | CSS `position:sticky` + `animation-timeline` | 1 | baixo | igual | etapas de serviço, cases | mais de ~5 cartas |
| `galeria-horizontal` (aqui) | Trilho horizontal preso à rolagem | GSAP ScrollTrigger `pin` **só ≥ 901 px**; celular = rolagem nativa com `scroll-snap` | 2 | baixo | **sem pin** (regra do `03`) | portfólio, cardápio, frota | conteúdo essencial (no celular vira "arrastar pro lado") |
| `revela-imagem` (aqui) | Máscara abre de baixo e a foto assenta (scale 1,25 → 1) | GSAP + `clip-path` | 1 | baixo | igual | galerias, origens (CURVA) | dezenas de fotos na mesma tela |
| `texto-que-enche` (aqui) | Texto pintado no ritmo da rolagem, sem quebrar em spans | CSS `background-clip:text` + GSAP scrub | 1 | baixo | igual | manifesto, frase de marca | parágrafo longo |
| `video-na-rolagem` (aqui) | Vídeo/quadros avançam com a rolagem | ScrollTrigger + canvas | 3 | médio | **sequência de imagens** (vídeo com `currentTime` engasga no celular; se usar vídeo: `ffmpeg -g 1`) | carro girando, produto explodindo | sem material filmado; arquivo único > 2 MB |
| Storytelling preso | Seção alta + palco sticky + **uma timeline GSAP** guiada pela rolagem | GSAP timeline + ScrollTrigger (`animation: tl, scrub`) sem pin | 3 | médio | igual (sticky) | CURVA "a torra em 12 min" (`sites/curva/src/torra.js`) | quando o conteúdo não tem uma sequência de verdade |
| Palavras que acendem | Cada palavra acende na rolagem | kit `GD.scrollWords` | 1 | baixo | igual | manifesto | — |
| Moldura que vira tela cheia | Foto cresce até a tela inteira | kit `GD.scrollExpand` | 2 | baixo | igual | abertura de seção | — |
| Placa de prismas (persianas) | Fatias da tela são prismas 3D que giram e trocam a foto em fatias | CSS 3D + JS (`gudev/efeitos/persianas/`) | 3 | baixo/médio (36 camadas com transform) | 7 fatias | cardápio, antes/depois, coleção | foto com rosto ou texto importante cortado pelas fatias |
| Zoom infinito | Foto dentro da foto (portal circular), a rolagem mergulha sem corte e volta | canvas 2D (`gudev/efeitos/zoom-infinito/`) | 3 | médio (canvas por quadro, só o pedaço visível) | igual; fotos ≥ 1920 px | fachada → balcão → produto | fotos pequenas ou sem um ponto natural pra próxima nascer |

## Mouse

| Efeito | Resultado | Biblioteca | Dif. | Custo | Celular | Usar em | Não usar quando |
|---|---|---|---|---|---|---|---|
| `cursor-rotulo` (aqui) | Bolinha que segue com atraso e vira rótulo ("Gire", "Arraste") | GSAP `quickTo` | 1 | baixo | **desligado** (hover:none) | onde há gesto a ensinar | site de saúde/institucional sério |
| `botao-magnetico` (aqui, e kit `GD.magnet`) | Botão puxado pelo cursor, texto anda mais | GSAP `quickTo` + `elastic.out` | 1 | baixo | desligado | CTA principal | em todos os botões |
| `lista-com-foto` (aqui) | Foto segue o cursor sobre a lista e inclina com a velocidade | GSAP `quickTo` | 2 | baixo | some; mostra a data | obras, serviços, portfólio | sem foto boa de cada item |
| `distorce-no-hover` (aqui) | Imagem ondula (SVG `feDisplacementMap`) | SVG + GSAP | 2 | médio (filtro) | desligado | arte, moda, bebida | foto de produto que precisa ficar fiel |
| Inclinação 3D + holofote | Card inclina e a luz segue | kit `GD.tilt` | 1 | baixo | desligado | cards de serviço | — |
| Mira no alvo | Cursor que trava nos alvos | kit `GD.targetCursor` | 2 | baixo | desligado | tech, game | comércio local calmo |
| Partículas interativas | Partículas fogem/seguem o dedo | canvas/WebGL (`efeitos/onda-de-fluxo`, ferrofluido) | 4 | alto | menos partículas | abertura | junto com outra cena WebGL |
| Arrastar com inércia e detentes | Controle giratório físico (anel) | Pointer Events + GSAP `back.out` | 3 | baixo | igual (é toque) | CURVA (moedor `sites/curva/src/moedor.js`) | — |

## Transições

| Efeito | Resultado | Biblioteca | Dif. | Custo | Celular | Usar em | Não usar quando |
|---|---|---|---|---|---|---|---|
| `view-transition` (aqui) | Card vira página de detalhe (morph) | **View Transitions API** nativa; sem suporte = troca seca | 2 | baixo | igual | lista → detalhe (carro, obra, prato) | site multipágina sem `@view-transition` |
| `transicao-liquida` (aqui) | Onda sobe e troca a tela | SVG path + GSAP | 2 | baixo | igual | dia/noite, troca de cardápio | mais de uma por página |
| `transicao-blur` (aqui) | Sai desfocando, entra focando | GSAP (`filter` + opacity) | 1 | médio | igual | troca de texto/estado | em texto longo |
| `menu-circulo` (aqui) | Menu abre num círculo saindo do botão | CSS `clip-path: circle()` | 1 | baixo | é pro celular | todo site com menu | — |
| Máscara clip-path | Revelação por recorte | CSS/GSAP | 1 | baixo | igual | — | — |
| Transição de página | Troca de "página" sem recarregar | View Transitions / hash + Flip | 3 | baixo | igual | VEREDA (`#carro/id`), Atelier NØR | arquivo único simples |

## Interface

| Efeito | Resultado | Biblioteca | Dif. | Custo | Celular | Usar em | Não usar quando |
|---|---|---|---|---|---|---|---|
| `navbar-inteligente` (aqui) | Some descendo, volta subindo, troca de tema pela seção | JS + CSS | 1 | baixo | igual | todo site | — |
| `sanfona-css` (aqui) | `<details>` abre com altura animada só com CSS | `interpolate-size` + `::details-content`; sem suporte abre seco | 1 | baixo | igual | FAQ | — |
| `filtro-flip` (aqui) | Grade se reorganiza ao filtrar | GSAP Flip | 2 | baixo | igual | estoque, cardápio, portfólio | lista com mais de ~60 itens |
| `cta-flutuante` (aqui) | Botão fixo no celular que some onde já tem CTA | IntersectionObserver | 1 | baixo | é pro celular | todo site de cliente (item 9 do checklist) | — |
| `contador` (aqui) | Número conta quando aparece | GSAP + `Intl.NumberFormat` | 1 | baixo | igual | ano de fundação, nº real | **número inventado** (regra da GuDev) |
| Odômetro | Contador de tambor | kit `GD.counter` | 1 | baixo | igual | — | — |
| Galeria interativa (coverflow, carrossel 3D) | Itens em 3D arrastáveis | CSS 3D + JS | 3 | médio | arrastar com inércia | King Lanches, AUREON | — |
| Segurar pra confirmar | Botão que enche segurando | kit `GD.hold` | 1 | baixo | igual | pedido | — |

## Os 3 WOWs da CURVA (11/12/2026), reaproveitáveis

| Efeito | Arquivo | Como reaproveitar |
|---|---|---|
| **Página que muda de cor com a história** (a cor do fundo é a cor do grão em cada etapa) | `sites/curva/src/torra.js` (`CORES_FUNDO` + `fundoEm`) | Qualquer processo com cor: pão assando, aço esquentando, cabelo descolorindo, tinta secando |
| **Gráfico desenhado pelo tempo, não pelo comprimento** (`desenhaAte(t)`) | idem | Sempre que um ponto "agora" anda junto com a linha (velocímetro, curva de treino, linha do tempo) |
| **Anel físico com detentes, som e vibração** | `sites/curva/src/moedor.js` | Seletor de tamanho, de temperatura, de volume; troca o rótulo e a física do monte |
| **Monte de partículas com desmoronamento** (mapa de altura) | idem (`deposita`) | Areia, grãos, cimento, açúcar, confete |
| **Raspar pra revelar com medição da área** (canvas `destination-out` + amostra 32×32) | `sites/curva/src/prova.js` | Raspadinha de cupom, limpar vidro sujo (estética automotiva), tirar poeira |
| **Rótulo que se preenche e vira a mensagem do WhatsApp** | `sites/curva/src/pedido.js` | Todo "monte seu pedido" |

## Quando é CSS, quando é JS, quando é WebGL

- **CSS puro:** parallax, cartas empilhadas, sanfona, menu em círculo, hover, máscaras simples. Onde `animation-timeline` existir, a animação roda fora da thread principal (melhor no celular). Sempre com `@supports` e reserva.
- **JS (GSAP):** sequência com começo, meio e fim (timeline), qualquer coisa que dependa de medir o layout (Flip, pin, galeria horizontal), texto quebrado em linhas, física simples de mouse.
- **Canvas 2D:** muitas partículas simples, raspar/pintar, gráficos que mudam a cada quadro.
- **WebGL/Three.js:** luz e material de verdade (metal, vidro, grão com brilho), muitos objetos 3D, shaders (fluido, refração). Só com fallback e laço que dorme fora da tela.
