# Tutoriais (vídeo, animação, site) + sites em alta no TikTok · 17/12/2026

Pedido do Davi: "navega pela web, GitHub e TikTok, busca tutoriais de vídeo, animação e site, registra tudo que é novo e quero resultado que sirva de verdade; no fim, referências de sites em alta no TikTok".
Só entrou aqui o que **não estava** no repo (conferido por `grep` antes). Fontes: busca web, `gh api search/repositories` + README pelo raw (a API de repo de fora dá 403 aqui), TikTok pelo HasData (4 buscas + 3 transcrições) e **9 vídeos baixados com `yt-dlp` e vistos em folha de quadros** (`ffmpeg ... tile=6x2`).

## 1. O que virou resultado já
- **Efeito novo testado: `gudev/efeitos/vitrine-holofote/`** — vitrine escura em nichos; cada peça acende o holofote (lâmpada pisca, facho desce, peça sai do escuro, nome sobe) quando entra na tela e **apaga quando volta**. A luz da borda segue o mouse. Feito com a **API nova de gatilho de rolagem em CSS** (abaixo), com reserva em IntersectionObserver.
  Testado no Playwright (Chromium 158) em 390 e 1440, **nos dois modos** (CSS puro e reserva forçada): acende ao entrar, apaga ao voltar, 0 erro de console, sem rolagem lateral. Serve pra joalheria, ótica, relojoaria, perfumaria, adega, vitrine de hambúrguer (troca o `<svg>` pela foto recortada, array `PECAS`).

## 2. Técnicas novas de site (web)
### 2.1 Animação DISPARADA pela rolagem só com CSS (Chrome 145+) — NOVA
O que a gente já usa (`animation-timeline: view()`) é **scroll-driven**: o quadro da animação = posição da rolagem. O novo é **scroll-triggered**: a rolagem só **aperta o play** de uma animação com tempo próprio (ex.: 0,9 s), e toca de volta ao sair. Substitui o IntersectionObserver + classe.
```css
.card{
  timeline-trigger: --t view() entry 35% exit 100%; /* ativa ao entrar 35%, desativa só quando sai inteiro */
  trigger-scope: --t;                               /* cada card tem o seu gatilho */
  animation: aparece .9s ease both;
  animation-trigger: --t play-forwards play-backwards; /* entra = toca; sai = volta */
}
```
- Detectar: `CSS.supports('timeline-trigger','--t view()')`. Safari/Firefox ainda não: **sempre com reserva** (a da vitrine: `getAnimations({subtree:true})` + `playbackRate = ±1` + `play()`, pega até `::after`).
- A faixa ativa tem que conter a faixa de ativação (`entry 35%` dentro de `exit 100%`).
- Fonte: blog do Chrome "scroll-triggered animations" (developer.chrome.com/blog/scroll-triggered-animations).

### 2.2 HTML dentro do canvas (Chrome 157+)
`CanvasRenderingContext2D.drawElementImage` existe no Chromium 158 daqui (testado). Desenha o **DOM de verdade** dentro do canvas/WebGL e o texto continua selecionável e os links clicáveis. É o que a biblioteca **canvas-ui** (DavidHDev, autor do React Bits, ~6 mil estrelas, licença a conferir) usa pros efeitos "Live HTML" (líquido, vidro, estilhaçar por cima da página real). Hoje a gente faz isso redesenhando a página em WebGL (MotionSites lab). Quando o Safari tiver, vira o jeito padrão. Por ora: **só como melhoria com reserva**.

### 2.3 Tutoriais do Codrops de 2026 que valem ler antes de fazer o efeito
| Tutorial | Ideia que serve |
|---|---|
| Scroll-Revealed WebGL Gallery (GSAP + Three + Barba, 02/2026) | shader revela cada foto ao entrar + a foto clicada **voa pra página seguinte** (troca de página sem corte) |
| Sticky Grid Scroll (03/2026) | grade inteira presa e animada pela rolagem; Lenis + `gsap.ticker.lagSmoothing(0)` pra não atrasar |
| Dual-Wave Text (01/2026) | duas colunas de texto em onda seno oposta (bom pra cardápio/lista de serviços) |
| Kinetic Typography on Scroll (11/2026) | tipografia coreografada com estética de capa de VHS (bom pra barbearia/streetwear) |
| Scroll-reactive 3D gallery (Houmahani Kane) | profundidade + paleta de fundo que muda + **velocidade da rolagem** mexendo na cena |
Endereços: tympanus.net/codrops/2026/… (Codrops é bloqueado na rede daqui: ler pela busca/resumo ou pedir print).

### 2.4 Bibliotecas e skills novas do GitHub (nada instalado)
| Repo | O que é | Licença | Pra GuDev |
|---|---|---|---|
| `oil-oil/oil-motion` (3,4 mil ★) | skill de animação **feita de vídeo de IA**: define início/meio/fim, gera o movimento, limpa quadro a quadro, comprime e liga à rolagem/mouse/giro do celular (ex.: personagem que olha pro cursor, produto que explode) | MIT | **é o nosso método do Pingado/911 empacotado.** Ler a regra deles de "cortar pausa e quadro repetido" e o "olhar segue o cursor" (folha de quadros por ângulo). Candidata a testar. |
| `Moh4696/open-3d-skills` (780 ★) | 9 skills: cena three.js em código, filme preso à rolagem, **vídeo transparente que toca no Safari**, vista explodida, render-reel | MIT | o "vídeo transparente no Safari" resolve uma dor nossa (HEVC com alfa + WebM). Ler antes de instalar. |
| `wheresryan22/anatomy` (31 mil ★) | skill que explica uma ideia virando **máquina isométrica em SVG** (peças sombreadas, se desmonta no hover, WebGL pra fogo/água) | MIT | ótima pra seção "Como funciona" (ex.: o processo da oficina virar uma máquina). |
| `DavidHDev/canvas-ui` (6 mil ★) | 38 efeitos em canvas (Liquid, Glass, Shatter, Force Field, Chrome Object), registro compatível com shadcn | a conferir (NOASSERTION) | mesmo esquema do React Bits: ler e reescrever, nunca redistribuir. |
| `made-in-common/img-auto-parallax` (1,1 mil ★) | `<img>` que vira profundidade + parallax no celular (giro), modelo de profundidade embutido | MIT (modelo Apache 2.0) | igual à nossa "Foto que vira lugar", só que leve. Precisa WebGPU (ou mapa de profundidade pronto = WebGL). |
| `ybouane/liquidglass` (730 ★) | vidro líquido real (refração, aberração cromática) em qualquer elemento | sem licença declarada | **não usar o código** (sem licença = todos os direitos). Só estudar a ideia. |

## 3. Vídeo e animação
- **`jasonc00person/claude-copy-style`**: skill que copia o **estilo de edição** de qualquer vídeo: baixa, lê como folha de quadros (1 por segundo, depois 12/s nos momentos fortes), escreve um "cartão de estilo" com números (hex, fonte, tempo de corte, entrada/saída) e faz um exemplo novo no HyperFrames. **Já temos tudo isso aqui** (yt-dlp, ffmpeg, HyperFrames): o método vale como padrão quando o Davi mandar um vídeo de referência → primeiro o cartão de estilo, depois o vídeo.
- Outras skills de vídeo em alta (só registro, não testadas): `Melvynx/video-agent-skills` (MIT, roteiro→edição→publicar Shorts/Reels), `talsiach/take-one` (MIT, vídeo de lançamento de 1 linha), `Mohcen56/ytb-edit-kit` (MIT). `video-shotcraft` já está no `19`.
- **Fluxo "herói que respira" (@filatov.designs, 8,1 mi de views):** imagem gerada → Google Flow "frames to video" com **o mesmo quadro no início e no fim** → loop perfeito → vídeo de fundo do herói. A gente já tem o Flow do Davi: pedir assim e o loop fica sem emenda.

## 4. Tutoriais curtos do TikTok (transcritos)
- **@saraevuploads, "10 nomes de animação"** (293 mil views, 27 mil salvos): ímã no botão, holofote do cursor nas bordas, card que inclina, revelar na rolagem (uma vez), menu fixo que encolhe com vidro, hover, menus, cursor próprio, rolagem suave, voltar ao topo. **Nada novo pra nós** (todos no kit), mas confirma o vocabulário que o público pede. O holofote do cursor entrou na vitrine.
- **@joshfromyolkk (Yolkk), "vídeo controlado pela rolagem é tendência"** (218 mil): Relats (Firma, Awwwards SOTD) e Terminal Industries: o vídeo **para quando o dedo para**. Detalhe útil: **no celular eles cortam o efeito e viram seções normais** (mais leve). Também tem uma página "bento" pra pular entre capítulos sem quebrar a experiência. → Regra pra nós: em filme de rolagem longo, dar um índice/atalho e testar se no celular vale manter.
- **@webforge6** (272 mil): carro no estúdio → Flow → vídeo explodido → ezgif "vídeo em JPG a 30 q/s" → Claude liga à rolagem. É a receita do Pingado; o prompt dele exige "carregamento com progresso real", "funciona sem JS" e "conferir com `getBoundingClientRect`" — boas cláusulas pro nosso QA.

## 5. Sites em alta no TikTok (dez/2026) — vistos quadro a quadro
| Vídeo | Views | O que o site faz | Como vira GuDev |
|---|---|---|---|
| @wearebrand.io "Scrolling telling" (07/11) | **2,0 mi** | logística: empilhadeira 3D levanta o contêiner, ele cai no caminhão, o caminhão sai, vira **navio visto de cima** cheio de contêineres coloridos, avião nas nuvens | Andrade (aço): a peça sai do galpão, sobe no caminhão, chega na obra. Um objeto que **troca de veículo** a cada capítulo |
| @wearebrand.io "Future of website" (02/11) | **1,4 mi** | loja de roupa: **arara com cabides**, passar o mouse balança, clicar traz a peça pra frente e o resto apaga, troca de cor da peça | CÍRCULO já tem cabide em tecido; falta o **"clicar traz pra frente + resto some"** |
| @wearebrand.io "restaurant website" (11/11) | 55 mil | hamburgueria All Star: burger que **se separa em camadas** ("THE STACK"), combo na caixa com zoom, faixa de logo, "THE LINEUP" em grade de foto | King Lanches / Drive / Quintal: burger explodido preso à rolagem já é o pedido do público. Mesma série: 775 mil em outro |
| @ab.sitelab OBSIDIA (25/11) | — | joalheria: nichos escuros com **holofote em cada anel**, clicar abre a peça grande com nome em serifa itálica, "Piccole luci" em grade com mão/pescoço | **feito: `vitrine-holofote`** |
| @peterkyot (Awwwards recriado, 95 mil) | 95 mil | sementes de milho: DNA de partículas, broto na terra em corte, campo, "less than 0.01% of seeds make it" com a semente 3D | conceito agro/viveiro; números grandes com objeto 3D ao lado |
| @webdesigndorsten "looks like an ad" (13/12) | 8 mil | ferramenta de efeitos: cartazes voando em **anel 3D**, lista "Carousels / Rings / Grids / Rolls / Fields / Reveals / Trails" trocando o arranjo das mesmas fotos | as 7 formas de arrumar a mesma galeria = repertório pronto pra portfólio/galeria |
| @webdesigndorsten "antes e depois" (29/10) | 294 mil | site velho → site novo lado a lado | formato de **vídeo de venda** da GuDev (temos o antes de Reis e Reis) |

**Leitura:** o que bomba em dez/2026 é (1) **um objeto que conta a história trocando de estado na rolagem** (contêiner, burger, semente), (2) **produto sozinho sob luz** em fundo escuro, (3) vídeo gravado **com a mão no mouse e o notebook na mesa** ("Websites in 2026" + emoji), curto (11–14 s). O formato do vídeo é tão importante quanto o site: a @wearebrand.io faz 1–2 mi com 12 s e legenda de 3 palavras.

## 6. Próximos passos sugeridos
1. Vídeo da GuDev no formato "Websites in 2026": notebook na mesa, mão no trackpad, 12 s rolando o 911-edicoes ou o Pingado. Custo: o Davi grava 1 take.
2. Testar `oil-motion` (MIT) num site novo com o Flow do Davi (ler o código inteiro antes).
3. Pôr o gatilho de rolagem em CSS no kit (`gudev-motion-kit.js`) como opção sem JS.
