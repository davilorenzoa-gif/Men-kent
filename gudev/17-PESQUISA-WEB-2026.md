# 17 · Pesquisa profunda: o futuro do web design e do creative development (11/12/2026)

Pedido do Davi: "DEEP RESEARCH — o futuro do web design, creative development e experiências digitais". Este arquivo é a biblioteca de consulta pra todo projeto novo. Complementa (não repete) o `07` (Awwwards out–dez/2026, padrões de prêmio), o `GUDEV_MASTER_KNOWLEDGE.md`, a `gudev/biblioteca-efeitos/` (21 efeitos rodando) e o kit `gudev/reactbits-knowledge/examples/kit/`.

## 0. Como a pesquisa foi feita e o que NÃO foi verificado (ler antes)
- **Abriu daqui:** `awwwards.com` (página de cada site com estúdio, tecnologia declarada, paleta, notas do júri e "elementos" premiados). Tudo que está como "declarado" abaixo saiu dessas páginas.
- **Bloqueado na rede do ambiente (não abri):** YouTube, Codrops (`tympanus.net`), Godly, SiteInspire, CSS Design Awards, Land-book, One Page Love, Httpster, Lapa Ninja, FWA, Behance, Dribbble, gsap.com, motion.dev, threejs.org e os próprios sites premiados. Pra navegar neles: liberar o domínio nas configurações de rede do ambiente.
- **Vídeos:** os links do YouTube abaixo foram **confirmados pela busca** (título e URL reais retornados pelo buscador), mas **não assisti** e, na maioria, a busca não mostra o canal. Onde o canal é conhecido por outra fonte, está escrito; onde não, está "canal não confirmado". Nenhum vídeo foi inventado.
- **Tecnologia de um site:** só escrevo "usa X" quando o Awwwards declara. O resto está marcado como **hipótese**.
- Plataformas que não abriram (Godly, SiteInspire, Land-book, One Page Love, Httpster, Lapa Ninja, FWA, Behance, Dribbble) ficam como fonte a consultar pelo Davi no celular: procurar os nichos da seção 7 e mandar print/gravação do que gostar.

---

## 1. Relatório de tendências 2026 (com exemplo real em cada)

| Tendência | O que é de verdade | Exemplo real (verificado no Awwwards) | Veredito GuDev |
|---|---|---|---|
| **Narrativa com tempo / scroll storytelling** | O site conta um processo com começo, meio e fim preso à rolagem | Insta360 X6 (`insta360.com/product/insta360-x6`, nominee 10/12/2026: "scroll-led storytelling", transição de cor escuro→claro pela rolagem, animação da refrigeração); Tengile MalaMala (SOTD 03/10/2026, "cinematic storytelling"); Spyker (um dia com o carro, no `07`) | **Comprovada.** É a espinha de todo site nosso. |
| **Luxo silencioso (quiet luxury)** | 2 cores, foto enorme, tipografia serifada, quase nenhum efeito, microinteração caprichada | White Desert (SOTD 11/09/2026, Next.js + GSAP, #1F2A44/#E9E7E1); Tengile MalaMala (React + Sanity, #FBF8F6/#5C6E21); Casa Momo (`07`) | **Comprovada.** Ganha prêmio com usabilidade alta. Ótima pra médico, arquiteto, hotel, joalheria. |
| **3D/WebGL como identidade** | O objeto 3D ou o mundo 3D *é* a marca | Lando Norris (SOTD 17/11/2025, OFF+BRAND, Webflow + GSAP + WebGL, nota de animação 8,6); Igloo Inc (SOTD 2024, abeto + Bureaux, nota de animação **9,6**); Messenger (abeto, SOTD 10/11/2025, Three.js + WebSockets: um planetinha onde você entrega cartas, com personagem configurável) | **Comprovada**, mas cara. Pra comércio local: 1 objeto-herói, não um mundo. |
| **Site-jogo / "explicar jogando"** | Navegação por personagem, minijogo que explica o produto | Messenger (navegação por personagem, NPCs); Cyera (`07`); Night Drive (`07`) | Útil em doses (Checkpoint já fez). Nunca como a única forma de achar o WhatsApp. |
| **Editorial / tipografia gigante** | Revista: grid forte, serifa grande, legenda, número de seção | PDA Architecture e NAKAGAWA (`nakagawa-corp.com`, HM 30/10/2026: PHP + JS puro, preto e branco, "Layout & Scroll Animation"); Monument (`07`) | **Comprovada e barata.** NAKAGAWA prova que construtora séria ganha com JS puro. |
| **Atleta/personalidade com cartas e coleção** | Cartas arremessáveis, carrossel de recordes, páginas por tema | Justin Jefferson (`jjettas.com`, SOTD 07/11/2026, LayerTwo, GSAP + Three.js + Next.js: "Off-field card throw", "Record Books Carousel", "Cards Scroll Transition") | Bom pra barbeiro famoso, chef, personal. Já temos base (Jimmy Neutron). |
| **Interface de sistema operacional / painel** | Janelas, terminal, desktop falso, HUD | Checkpoint (nosso), Huxley Saga (`07`) | Modismo de portfólio. Pra cliente local, só como gancho (ex.: oficina com "diagnóstico" em HUD). |
| **Brutalismo digital** | Grade crua, tipografia de sistema, cor chapada | Monument (#F85E34/#760000, `07`) | Funciona pra estúdio/música/skate; afasta clínica e construtora. Usar raro. |
| **IA dentro do site** | Concierge/assistente que conversa | Selva Del Rey (`selvafragrances.com`, nominee 09/12/2026, WordPress + WooCommerce + Elementor: "René, AI Fragrance Concierge") | **Especulação pra comércio local.** Precisa de backend e custo por mensagem. A GuDev resolve o mesmo com "monte seu pedido → WhatsApp". |
| **Liquid glass (vidro líquido)** | Vidro com refração e brilho especular (linguagem do iOS 26) | Vídeos na seção 4; nosso `efeitos/vidro-fosco-refracao.html` | **Moda forte em 2026.** Usar só sobre foto/vídeo e em 1 elemento (menu, botão). Em cima de fundo liso é só blur caro. |
| **Cor saturada / "dopamine design"** | Paleta viva, Y2K | Relatório de tendências da Figma (fonte na seção 12); Lando Norris (#D2FF00 + #111112) | Bom pra açaí, hamburgueria, festa. A cor tem que vir da marca. |
| **Transições nativas do navegador** | View Transitions e animação presa à rolagem em CSS | Firefox 159 (27/10/2026) ligou scroll-driven animations por padrão: `animation-timeline` virou *Baseline newly available*; View Transitions no Chrome 111+, Firefox 144+, Safari | **Comprovada (técnica).** Muda nosso padrão: CSS primeiro, GSAP quando precisar de sequência. |
| **WebGPU** | Nova API de GPU; Three.js com `WebGPURenderer` + TSL | Night Drive (`07`, WebGPU); suporte: Chrome/Edge 113+, Firefox 141+ (Win)/145+ (Mac), Safari 26 (fonte: guia Utsubo, jan/2026) | **Promessa real, ainda arriscada:** API do Three muda entre versões. Pra cliente, WebGL continua o padrão; WebGPU só em estudo e com reserva WebGL2. |

### O que os premiados de 2025–2026 têm em comum (dados das páginas do Awwwards)
1. **Duas cores** declaradas em praticamente todos (Lando, Justin Jefferson, White Desert, Tengile, Délice, NAKAGAWA, Studio PLATO).
2. **GSAP em quase tudo**; Three.js aparece nos de nota alta de animação. Framework varia (Next, Vue, Webflow, WordPress, até PHP puro).
3. **Nota de "WPO" (performance) 7,6 a 8,8** nos SOTD: prêmio não aceita site lento. Messenger tem 3D e WPO 8,8.
4. **Acessibilidade é a nota mais baixa de todos** (6,6 a 7,6). É onde a gente pode ser melhor que agência premiada.
5. **404, preloader, rodapé e transição de página** aparecem como "elementos premiados" repetidamente: os cantos do site contam.

---

## 2. Biblioteca de 27 sites de referência (por categoria)
"Declarado" = o Awwwards lista. Os 17 do `07` (Delta Cafés, Dialed Coffee, Agrumea, Thunderbuns, Casa Momo, PDA, SANTAL, Spyker, Forge, ESR Bespoke, Monument, premotio, Monet 100, Huxley Saga, Night Drive, Cyera, Sweet Tape) **continuam valendo**; abaixo, os novos + os que importam pra cada nicho.

### Automotivo
1. **Lando Norris** · `landonorris.com` · SOTD 17/11/2025 (OFF+BRAND). Declarado: Webflow, GSAP, WebGL; #D2FF00/#111112; animação 8,6. Visual: preto com amarelo-limão, 3D e interação por gesto. **Aprender:** 2 cores e um acento ácido bastam pra virar marca. **Adaptar:** oficina/estética automotiva com 1 cor elétrica da marca sobre preto.
2. **Forge Automotive** · `forgeautomotive.co.uk` · SOTD 25/10/2026 (no `07`): 404 com fumaça de escapamento, menu com clip-path. **Adaptar:** a 404 com fumaça (`efeitos/fumaca-fluido-gpu.html`).
3. **Spyker** · `spykercars.com` · SOTD 30/10/2026 (no `07`): um dia com o carro. **Adaptar:** "um dia com o seu carro" na revenda.
4. **Rivian** · `rivian.com` · SOTD + Developer 03/12/2018. Clássico que continua: produto grande, configurador, foto real. **Aprender:** carro sempre em foto/3D real (regra nossa do Poente).

### Arquitetura
5. **SANTAL** · `santalarch.com` · SOTD 15/11/2026 (`07`). Rolagem infinita + 3D.
6. **PDA Architecture** · `pda.archi/en` · SOTD 05/12/2026 (`07`). Texto bem escrito vale prêmio.
7. **Studio PLATO** · `studioplato.co` · HM 14/11/2026 (Alphamark). Declarado: Webflow, Three.js, Figma; preto/branco. Elementos: hero, valores, galeria, 404, página de serviços. **Aprender:** interiores em P&B, 3D discreto. **Adaptar:** arquiteto/marceneiro local com galeria em preto e branco que ganha cor no toque.
8. **ZZDP Architects** · `zzdp.nl` · HM 11/11/2026. Referência de estúdio holandês sóbrio.
9. **Dwell** · `dwell.au` · HM + Developer 09/11/2026 (Uncommon). Declarado: WebGL, TypeScript; #161605/#F5F4ED; elementos: FAQ, estatísticas, página de preço, ilustração. **Aprender:** imobiliário que vende financiamento com clareza (preço, FAQ, números). **Adaptar:** imobiliária/loteamento.

### Construção e engenharia
10. **NAKAGAWA Co.** · `nakagawa-corp.com` · HM 30/10/2026. Construtora de casas em Fukuoka, 60 anos. Declarado: **PHP, JavaScript, HTML5**; #222/#fff; elemento "Layout & Scroll Animation". **Aprender:** construtora tradicional premiada sem framework nenhum: tipografia + layout + rolagem. **Adaptar:** é o modelo da Andrade e de depósito: credibilidade antes de efeito.
11. **Terminal Industries** · `terminal-industries.com` · SOTD 03/09/2025 + Site of the Month (REJOUICE + PROPAGANDE). Declarado: Vue.js, CSS, Vercel; animação 8,8. Logística de pátio. **Aprender:** B2B pesado contado como storytelling. **Adaptar:** "do vergalhão à obra" pra distribuidora.
12. **Q Industrial** · `q-industrial.com` · SOTD + Developer 02/06/2024. Industrial premiado (ver página).

### Luxo e marcas premium
13. **White Desert** · `white-desert.com` · SOTD 11/09/2026 (Malvah). Declarado: Next.js, Contentful, GSAP, Vercel; #1F2A44/#E9E7E1. Elementos: galeria de viagens, acampamentos, página de produto. **Aprender:** luxo = foto monumental + navy + off-white. **Adaptar:** joalheria, hotel fazenda, buffet premium.
14. **Tengile MalaMala** · `tengilemalamala.com` · SOTD 03/10/2026 (DashDigital). Declarado: React, Sanity, AWS; #FBF8F6/#5C6E21. Elementos: preloader, microinteração, linha do tempo, galeria. **Adaptar:** pousada/sítio de eventos.
15. **Selva Del Rey** · `selvafragrances.com` · nominee 09/12/2026. WordPress + WooCommerce + Elementor, escuro, "jornada na selva" por 3 aromas + concierge de IA. **Aprender:** até WordPress chega lá com direção forte. **Adaptar:** loja de velas/perfume: "jornada" pelos aromas.

### Restaurantes e gastronomia
16. **Délice** · `delice.ca` · HM 24/09/2026 (estúdio Monument). Pizzaria institucional desde 1970. Declarado: **WordPress, GSAP, Sass**; #DE2B2B/#F5DBCA; elementos: cardápio, ícones, hero, promoções em vídeo. **Aprender:** pizzaria de bairro premiada com WordPress + GSAP e 2 cores. É exatamente o nosso cliente. **Adaptar:** Oliveira, King Lanches, Péçaí.
17. **TÒPAS** · `bar-topas.ch` · HM 27/10/2026. Bar.
18. **Thunderbuns, Agrumea, Dialed Coffee, Delta Cafés** (`07`).

### Tecnologia
19. **Insta360 X6** · `insta360.com/product/insta360-x6` · nominee 10/12/2026, votos da comunidade ~9,1. Declarado: React, CSS, HTML5. Elementos: **transição de cor pela rolagem**, chip animado, animação de refrigeração, Dolby Vision, fotos de amostra. **Aprender:** página de produto = demo de cada recurso, um por tela. **Adaptar:** loja de eletrônicos/celular, oficina que explica o serviço.
20. **Igloo Inc** · `igloo.inc` · SOTD 2024 (abeto + Bureaux). Animação 9,6, a maior que vi. Mundo de gelo 3D, rolagem infinita. **Aprender:** teto técnico de WebGL.
21. **premotio** (`07`), animação 9,2.

### Moda
22. **Justin Jefferson** · `jjettas.com` · SOTD 07/11/2026 (LayerTwo). Declarado: GSAP, Three.js, Next.js; #4F2BAB/#D4A24A. Cartas arremessáveis, carrossel de recordes, transição de cartas na rolagem, 404. **Adaptar:** barbearia/loja de roupa com "cartas" dos cortes ou peças.
23. **Atticus Finch Clothing** · `atticusfinchclothing.com.au` · HM 15/11/2026. **Deadly Ponies** · `deadlyponies.com` · HM 09/10/2026. **Palace Skateboards** · `palaceskateboards.com` · HM 25/10/2026 (anti-design de propósito).

### Portfólios criativos
24. **Messenger** · `messenger.abeto.co` · SOTD 10/11/2025. Declarado: Three.js, WebGL, WebSockets; dev 8,21 com WPO 8,8. **Aprender:** 3D pesado e rápido é possível com modelo leve e estilo low-poly.
25. **Estúdios** do `07` (Two26, Garcy, Kiss Branding, Griflan Labs) pro site da própria GuDev.

### E-commerce
26. **Insta360 X6** (acima) e **Selva Del Rey** (acima). **Sail Racing** · `sailracing.com` e **Epione** · `epioneskincare.com` estão na categoria e-commerce do Awwwards (sem prêmio visível na listagem).

### Institucional
27. **Dwell** (acima), **Terminal Industries** (acima), **NAKAGAWA** (acima), **Délice** (institucional de pizzaria).

---

## 3. Biblioteca de 32 efeitos
Legenda: Dificuldade 1–5 · Impacto 1–5 · **Temos?** aponta o arquivo nosso quando já existe.

| # | Efeito | O que faz / como funciona | Onde aparece | Tecnologia | Dif. | Imp. | Temos? / Aplicação GuDev |
|---|---|---|---|---|---|---|---|
| 1 | Smooth scroll | Interpola a posição da rolagem (lerp) a cada quadro | Agrumea (Lenis declarado) | Lenis | 1 | 2 | Kit/`motion-gudev`. **Só no PC**; no celular rolagem nativa (lição do Renan 4.0) |
| 2 | Parallax em camadas | Camadas andam a velocidades diferentes | Casa Momo | CSS `animation-timeline: view()` ou GSAP | 1 | 3 | Biblioteca. Fachada de loja em 3 camadas |
| 3 | Animação presa à rolagem (scrub) | Progresso da rolagem = tempo da animação | Insta360 X6 | ScrollTrigger `scrub` / CSS `scroll()` | 2 | 4 | CURVA (torra) |
| 4 | Seção presa (pin) | A seção trava e o conteúdo muda dentro | Terminal Industries (hipótese pelo "storytelling") | ScrollTrigger `pin` | 2 | 4 | NØR processo |
| 5 | Text reveal / split | Linhas/letras entram por máscara | Quase todos | GSAP SplitText (grátis desde 3.13) | 1 | 3 | Biblioteca |
| 6 | Texto que decifra | Letras sorteadas até assentar | Soda Bottles (MotionSites) | JS/ScrambleText | 1 | 3 | Lab MotionSites |
| 7 | Botão magnético | Botão puxado pelo cursor com mola | Lando Norris (hipótese) | JS + spring | 1 | 2 | Kit |
| 8 | Cursor personalizado com rótulo | Cursor vira "Ver", "Arrastar" | VEREDA | JS | 1 | 2 | VEREDA |
| 9 | Hover de imagem com distorção | Shader desloca UV com textura de ruído no hover | Vídeos seção 4 | OGL/Three.js + GLSL | 3 | 4 | Fazer: card de cardápio que "derrete" |
| 10 | Transição líquida entre imagens | Mistura de 2 texturas por mapa de deslocamento | Dialed Coffee (slider em WebGL declarado) | WebGL | 3 | 4 | King Lanches lab (troca em S) |
| 11 | Morph de forma | SVG/partículas viram outra forma | Codrops MorphSVG | GSAP MorphSVG (grátis) | 2 | 3 | Logo do cliente virando produto |
| 12 | Transição de página | Cortina/colunas/expansão entre rotas | Justin Jefferson (declarado como elemento) | View Transitions / GSAP | 2 | 4 | VEREDA (foto que voa) |
| 13 | Máscara de revelação | `clip-path` animado revela foto | Forge (menu clip-path) | CSS/GSAP | 1 | 3 | Biblioteca |
| 14 | Motion blur falso | Rastro/fantasmas na velocidade | Cold Brew (MotionSites) | Canvas/CSS filter | 2 | 3 | Lab MotionSites |
| 15 | Stagger | Itens entram em cascata | Todos | GSAP `stagger` | 1 | 2 | Kit |
| 16 | Marquee infinito na velocidade da rolagem | Faixa acelera/inverte com a rolagem | VEREDA | GSAP + velocity | 1 | 2 | VEREDA |
| 17 | Rolagem horizontal | Vertical vira horizontal numa seção presa | Sweet Tape (`07`) | ScrollTrigger | 2 | 3 | Galeria de obras |
| 18 | **Scroll hijacking** | Rolagem passa a dirigir "telas" fixas | Comum em portfólio | Observer/fullpage | 2 | 3 | **Evitar.** Quebra teclado, trackpad, leitor de tela e o "voltar". Usar pin + scrub com rolagem nativa |
| 19 | Objeto 3D girando na rolagem | Rotação/câmera = progresso | Thunderbuns (troféu, `07`) | Three.js + ScrollTrigger | 3 | 5 | ORBIT, Fusca |
| 20 | Produto 360° | Arrastar gira o produto (3D ou sequência de fotos) | Configuradores | Three.js ou sprite de 36 fotos | 2 | 4 | **Sequência de 36 fotos** é o atalho barato pra loja |
| 21 | Ambiente 3D navegável | Mundo inteiro | Messenger, Igloo | Three.js | 5 | 5 | Só estudo |
| 22 | Iluminação cinematográfica | HDRI + tone mapping + bloom | Lando, AUREON | Three.js + HDRI | 3 | 5 | `efeitos/hdri/` (18 prontos) |
| 23 | Partículas interativas | Milhares de pontos que fogem do dedo / formam a marca | ORBIT 2.0 | Three.js Points / GPGPU | 3 | 5 | ORBIT, Onda de Fluxo |
| 24 | Profundidade por mapa | Foto 2D ganha parallax 3D por depth map | NØR | WebGL | 3 | 4 | NØR |
| 25 | Liquid glass | Refração + brilho especular na borda | iOS 26, vídeos seção 4 | SVG `feDisplacementMap` + `backdrop-filter`, ou WebGL | 3 | 4 | `vidro-fosco-refracao.html` |
| 26 | Glassmorphism avançado | Blur + ruído + borda com luz | Geral | CSS | 1 | 2 | Só sobre imagem |
| 27 | Holográfico | Brilho iridescente que segue a inclinação | Holo Card (AUREON) | CSS gradientes + `mix-blend` + giroscópio | 2 | 4 | AUREON |
| 28 | Reflexo realista | Ambiente refletido em metal/vidro | Hot Sauce (MotionSites) | Three.js `MeshPhysicalMaterial` + env | 3 | 5 | `frasco-vidro-3d.html` |
| 29 | Gradiente dinâmico | Malha de cor que respira (estilo Stripe) | Stripe (Codrops/akella recriou) | Shader | 2 | 3 | Só com cor da marca |
| 30 | Fundo generativo | Ruído/fluxo/campo | Geral | Shader/Canvas | 2 | 3 | `fumaca-fluido-gpu.html` |
| 31 | Física | Letras/objetos caem e são arremessados | ORBIT 2.0 (página que cai) | matter-js / Rapier | 2 | 4 | ORBIT 2.0 |
| 32 | Câmera e foco | Rack focus, desfoque de lente, dolly | Dioptria | WebGL bokeh | 4 | 5 | Dioptria 2.0 |

---

## 4. Vídeos e tutoriais por assunto
Todos confirmados pela busca (título + URL). Não assisti. Canal só quando confirmado.

### GSAP / ScrollTrigger (nível Awwwards)
- **"I Rebuilt an Awwwards Site of the Day Scroll Effect with GSAP"** · https://www.youtube.com/watch?v=-TwPpdCx1uE · imagens e vídeos entrando numa linha do tempo pela rolagem. Recente (~2 meses). Estudar: é recriação de SOTD.
- **"Awwwards Flowing Images in 3D Using GSAP & Scrolltrigger"** · https://www.youtube.com/watch?v=HPAWsR4_OKE · imagens espalhadas em 3D.
- **"Awwwards-Level List Reveal Animation with GSAP ScrollTrigger"** · https://www.youtube.com/watch?v=nlm37S3PKG4 · lista com prévia de foto sincronizada (= nosso índice de obras).
- **"Awwwards-Level Horizontal Scroll Effect"** · https://www.youtube.com/watch?v=VfYcSToxlE0
- **"AWWWARDS Style Section Showcase"** · https://www.youtube.com/watch?v=KCgJDg6lxl0 · cartas empilhadas presas.
- **"Smooth Zoom-Out Scroll Parallax with GSAP ScrollTrigger"** · https://www.youtube.com/watch?v=uZz4gaBSt7E · inspirado em site do Awwwards.
- **"WOW Clients With This Crazy Text-Image Reveal Animation On Scroll"** · https://www.youtube.com/watch?v=tiEU0V0sLEw
- **Codrops (escrito, bloqueado aqui):** "Building a Layered Zoom Scroll Effect with GSAP ScrollSmoother and ScrollTrigger" (29/10/2025, recria o site Telescope) · https://tympanus.net/codrops/2025/10/29/building-a-layered-zoom-scroll-effect-with-gsap-scrollsmoother-and-scrolltrigger/ ; "From SplitText to MorphSVG: 5 Creative Demos Using Free GSAP Plugins" · https://tympanus.net/codrops/2025/05/14/from-splittext-to-morphsvg-5-creative-demos-using-free-gsap-plugins/
- **JavaScript Mastery (canal confirmado pelo repositório):** recriação do site do GTA VI (React + GSAP: seções presas, vídeo sincronizado com a rolagem, máscara de imagem) · código: https://github.com/adrianhajdin/jsm_gta_vi_landing ; site premiado clonado: https://github.com/adrianhajdin/award-winning-website

### Lenis + rolagem
- **"Why Your Scroll Animations Feel Wrong (And How to Fix It)"** · https://www.youtube.com/watch?v=7Uqe59yQ0Yc · Lenis + ScrollTrigger em Vite puro (~20 dias).
- **"GSAP Lenis Scroll Animation EPIC Self-Stacking Cards"** · https://www.youtube.com/watch?v=x9QFfINsNME
- **"ScrollTrigger Text Reveal Animation Using GSAP, Lenis, SplitType"** · https://www.youtube.com/watch?v=Y1v1cu3lZxU
- **"Horizontal Scroll Animation with GSAP + Lenis"** · https://www.youtube.com/watch?v=lk5vJ94_TTg

### CSS moderno (scroll-driven + View Transitions)
- **Kevin Powell, "Incredible scroll-based animations with CSS-only"** · https://www.youtube.com/watch?v=UmzFk68Bwdk · `scroll()`, `view()`, `animation-range`, polyfill e `prefers-reduced-motion`.
- **Kevin Powell, "Animate nav on scroll - CSS-only"** · https://www.youtube.com/watch?v=Nd_tzuR7NzY
- **"Native CSS Page View Transition Animations"** · https://www.youtube.com/watch?v=mCmcvcfiyQE · `@view-transition` entre páginas HTML sem framework.
- **"New in Chrome 126: Cross-document view transitions"** · https://www.youtube.com/watch?v=6Vjt_rwdOho (canal oficial do Chrome, pelo título)

### Three.js + rolagem
- **"Using Three.js with GSAP ScrollTrigger w/ Steve Gardner!"** · https://www.youtube.com/watch?v=1A0uFRjhro4 · modelo 3D grátis + ScrollTrigger.
- **"Build a 3D Scroll Website with GSAP + Three.js (Full Project)"** · https://www.youtube.com/watch?v=3rtXNb5886U
- **"This 3D Scroll Animation Makes Your Product Page Feel Alive (GSAP & Three.js)"** · https://www.youtube.com/watch?v=gIPk9j4byQs · página de produto 3D (código é pago).

### React Three Fiber
- **"Reproduce Atmos Awwwards 3D Website with React Three Fiber"** · https://www.youtube.com/watch?v=8r8rzp8t2aM · rolagem, env map, texto 2D no 3D, pós-processamento, 3D responsivo. **O melhor dessa lista.**
- **"React Three Fiber tutorial - 3D Product Configurator"** · https://www.youtube.com/watch?v=LNvn66zJyKs · configurador (cor/peça), base pra loja.
- **Wawa Sensei:** curso pago `lessons.wawasensei.dev` + extensão **Needle Inspector** (ver por dentro qualquer site Three.js/R3F: ótima pra descobrir "como foi feito" com evidência) + biblioteca **wawa-vfx** (partículas pra R3F).

### Shaders, distorção, partículas
- **"The OG Liquid Distortion Image Hover"** (OGL) · https://www.youtube.com/watch?v=LPzx_QnqC68
- **"Make a Hover Distortion Effect with three.js, GSAP & hover-effect.js"** · https://www.youtube.com/watch?v=o0zlX1E7l0A
- **"A SICK Distorted Image Gallery That Comes Alive With Every Move (WebGL/Shaders)"** · https://www.youtube.com/watch?v=ALSLgjLxyKI
- **"Image Hover and Transition Effect with Three JS and Custom Shaders"** · https://www.youtube.com/watch?v=lOLYfH5npSM
- **"Combining HTML and WebGL to create an image gallery with custom effects"** · https://www.youtube.com/watch?v=zDjndjMG3EY
- **"This Logo Melts Into Fluid Particles When You Hover"** · https://www.youtube.com/watch?v=zkkgj-Hw48Y · logo do cliente em partículas.
- **"Particle Cube, GPGPU technique, Three.JS GPUComputationRenderer"** · https://www.youtube.com/watch?v=3K11He94LFk
- **"Interactive Curl Noise: 10M Web Particles"** (short, WebGPU + TSL compute) · https://www.youtube.com/shorts/UKVpNzEU83Y
- **Yuri Artiukh (akella), "ALL YOUR HTML"**: lives recriando efeitos de sites reais (ripple do homunculus.jp, grade reflexiva do Crosswire, gradiente lava do Stripe, tubos do Lusion). Índice escrito no Codrops (ex.: https://tympanus.net/codrops/2021/11/22/ripple-effect-on-a-texture-with-three-js). **O melhor material de "como foi feito".**
- **Cursos (pagos, conferidos):** Three.js Journey (Bruno Simon, `threejs-journey.com`, agora com curso de WebGPU + TSL); SimonDev (`simondev.teachable.com`, shaders do zero).

### Liquid glass
- **"Liquid Glass In The Browser Refraction With CSS & SVG - Chris Feijoo"** · https://www.youtube.com/watch?v=p1ORlG2dCK8 · a física da refração em CSS/SVG. **O mais técnico.**
- **"Physic-Realistic Liquid Glass UI Inspired by iOS 26"** · https://www.youtube.com/watch?v=O1FpxPyyImg
- **"How I build Apple like Liquid Glass effect using CSS!"** · https://www.youtube.com/watch?v=BEhpxIeIB50

### Transições de página
- **"I Rebuilt 3 Awwwards Page Transitions using Nextjs and Framer Motion"** · https://www.youtube.com/watch?v=WmvpJ4KX30s
- **"I Let GSAP Eat My Next JS Page Transitions Again (The Awwwards SOTD One)"** · https://www.youtube.com/watch?v=4pNvK0WMqCc
- **"Next.js Page Transitions So Good, GSAP Deserves a Standing Ovation"** · https://www.youtube.com/watch?v=3wtTG-8crF0 · cortina de colunas com TransitionProvider.

### React Bits
- **"React Bits: 110+ Animated UI Components..."** · https://www.youtube.com/watch?v=CbADLfqKaOM
- **"Build a Stunning 3D Lanyard Effect in React"** · https://www.youtube.com/watch?v=5UZ6fPO9yQE (crachá com física, ótimo pra "contrate" / cartão de visita).
- **"How to add Animated Backgrounds in your React Application"** · https://www.youtube.com/watch?v=c5nWhXBX_68

### TikTok / Instagram / X / Behance
Não abrem daqui. Os criadores que já chegaram via Davi e funcionam: **@o.yagorocha** (10 efeitos, virou o padrão "site de 10 mil" no `03`), **@textura.eu** e **MotionSites** (Reels de "3D websites"). Busca recomendada no celular: `#creativedeveloper`, `#threejs`, `#gsap`, "awwwards breakdown", e as contas dos estúdios premiados (abeto, OFF+BRAND, LayerTwo, Lusion, Active Theory).

**Buscas temáticas do Davi (13/12/2026).** São termos de pesquisa, não vídeos verificados nem confirmados como virais. Rodar no celular quando precisar de referência:
- TikTok: "3D Scroll Animation Website", "GSAP Creative Web Design", "WebGL Website Effects", "Claude Code Website Animation", "Apple Style Scroll Animation", "Infinite Zoom Website".
- YouTube: "Image Tunnel GSAP", "Scroll Image Transitions".
A lista dos 130 efeitos da mesma pesquisa (parte é nome descritivo de técnica) está mapeada no `18-MAPA-130-EFEITOS.md`: o que já temos, onde, e o que falta.

---

## 5. Catálogo de ferramentas (avaliação honesta)

| Ferramenta | O que faz | Vantagem | Limitação | Quando usar na GuDev | React? |
|---|---|---|---|---|---|
| **HTML/CSS moderno** | `animation-timeline`, View Transitions, `@starting-style`, container queries | Zero JS, roda fora da thread principal | Safari/Firefox chegaram há pouco: sempre `@supports` + reserva | **Primeira opção** pra parallax, reveal, transição | n/a |
| **GSAP 3.13+** | Timeline, ScrollTrigger, SplitText, Flip, MorphSVG, Draggable, Inertia | **100% grátis desde 30/04/2025, inclusive comercial** (Webflow comprou); padrão dos premiados | Não é open source (licença própria); ~70 KB com plugins | Toda sequência e todo pin | `@gsap/react` (`useGSAP`) |
| **Lenis** | Rolagem suave | Leve, integra com ScrollTrigger | Piora celular e acessibilidade se forçado | Só PC, desligar no reduzido | `lenis/react` |
| **Motion (ex-Framer Motion)** | Animação declarativa, layout, gestos | Independente desde 12/11/2024 (`motion.dev`, pacote `motion`, import `motion/react`); ótimo em React | Rolagem complexa é mais fraco que GSAP | Projeto React com muita UI (painel, app) | Nativo |
| **Three.js** | 3D na web | Padrão, MIT, enorme | Peso (~150 KB+) e curva | Objeto-herói, partículas, vidro, HDRI | via R3F |
| **React Three Fiber + drei** | Three.js em componentes React | Produtividade, ecossistema (drei, postprocessing, rapier) | Exige React/build; HTML único fica pesado | Só se o projeto já for React (ORBIT) | Nativo |
| **OGL** | WebGL mínimo (~25 KB) | Leve pra um plano com shader | Sem a riqueza do Three | Hover de imagem com shader, fundo | Manual |
| **WebGPU + TSL (Three)** | GPU moderna, compute | Milhões de partículas | API muda entre versões; testar reserva WebGL2 | Estudo; produção só com reserva | R3F suporta |
| **Theatre.js** | Editor visual de keyframes pra 3D | Coreografia de câmera precisa | **Repositório público parado** (desenvolvimento foi pra repo privado; npm sem versão nova há tempo) | Não adotar | — |
| **Spline** | Editor 3D no navegador, exporta cena | Rápido pra prototipar | Runtime pesado, pouco controle de performance | Rascunho de cena com o Davi; produção: exportar GLB e usar Three | `@splinetool/react-spline` |
| **Rive** | Animação vetorial interativa com máquina de estados | Arquivos bem menores que Lottie (afirmação do próprio Rive: 10–15×), interativo | Runtime WASM obrigatório; editor próprio | Mascote/ícone que reage (botão do WhatsApp vivo) | `@rive-app/react-canvas` |
| **Lottie / dotLottie** | Animação do After Effects em JSON | Suporte universal | Animação complexa trava em celular fraco; não interage bem | Ícone animado que toca uma vez | `lottie-react` |
| **React Bits** | ~110+ componentes animados (texto, fundo, cursor) | Ideias prontas; temos MCP + kit | Licença MIT + Commons Clause: **nunca redistribuir** | Pegar ideia e reescrever em JS puro (regra nossa) | Nativo |
| **Aceternity UI / Magic UI** | Componentes React+Tailwind+Motion (spotlight, beam, marquee, bento) | Rápido | **São a cara do "site de IA" de 2025**: todo mundo usa o mesmo | Só como estudo; nunca o componente como vem | Nativo |
| **Profitize** | Biblioteca BR de prompts/landing pages + Raio-X | Estrutura e gesto por seção | Cópia gasta só com ok do Davi; prompt nunca no repo | Toda direção nova (`15`) | n/a |
| **MotionSites** | 767 designs com prompt | Método (quadro 1440×900, tempos como números) | Conta sem plano | Obrigatório em site novo (`16`) | n/a |
| **Originkit** | 1023 efeitos | Prévia ao vivo | Cota grátis 3/dia | Curadoria por nicho (`10`) | n/a |
| **gltf-transform / Draco / Meshopt / KTX2** | Comprimir modelo e textura | Modelo de 20 MB vira 1–2 MB | Draco simplificado demais amassa pintura (lição AUREON) | Todo GLB antes de entrar | — |
| **Needle Inspector** (extensão) | Ver por dentro sites Three.js/R3F | Evidência técnica real | Só Chrome | Descobrir "como foi feito" | — |

---

## 6. Guia técnico: 16 efeitos reproduzíveis
Regra comum: só `transform`/`opacity`; `prefers-reduced-motion` desliga; laço de WebGL dorme fora da tela (`IntersectionObserver`); no React, tudo dentro de `useGSAP`/`useEffect` com limpeza.

### 6.1 Reveal na rolagem só com CSS (sem JS)
```css
@supports (animation-timeline: view()) {
  .revela { animation: sobe linear both; animation-timeline: view(); animation-range: entry 0% cover 30%; }
  @keyframes sobe { from { opacity:0; transform: translateY(40px) } }
}
@media (prefers-reduced-motion: reduce) { .revela { animation: none } }
```
Sem suporte, o elemento só aparece (reserva grátis). Performance: ótima (fora da thread principal). Doc: MDN `animation-timeline`; vídeo Kevin Powell (seção 4).

### 6.2 Parallax de camadas (CSS)
Mesma base, com `animation-range: cover` e `translateY` diferente por camada. Fachada, céu, letreiro.

### 6.3 Seção presa com scrub (GSAP)
```js
gsap.registerPlugin(ScrollTrigger);
const tl = gsap.timeline({ scrollTrigger:{ trigger:'.historia', start:'top top', end:'+=300%', pin:true, scrub:1 } });
tl.to('.passo1',{opacity:0}).from('.passo2',{yPercent:30, opacity:0}).to('.objeto',{rotation:180},'<');
```
React: `useGSAP(() => {...}, { scope: ref })`. Problema: `end` grande no celular cansa; usar `matchMedia` e encurtar. Doc: skill `gsap-scrolltrigger`.

### 6.4 Texto em linhas com máscara (SplitText)
```js
SplitText.create('.titulo', { type:'lines', mask:'lines', autoSplit:true,
  onSplit: s => gsap.from(s.lines, { yPercent:100, stagger:.08, duration:.9, ease:'expo.out' }) });
```
`autoSplit` refaz no resize (fontes carregadas). Acessível desde a 3.13 (aria). Doc: skill `gsap-plugins`.

### 6.5 Botão magnético
```js
el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect();
  gsap.to(el, { x:(e.clientX-r.left-r.width/2)*.35, y:(e.clientY-r.top-r.height/2)*.35, duration:.4, ease:'power3.out' }); });
el.addEventListener('pointerleave', () => gsap.to(el, { x:0, y:0, duration:.7, ease:'elastic.out(1,.4)' }));
```
Só com `(hover:hover)`. Já está no kit.

### 6.6 Transição de página nativa (multipágina)
```css
@view-transition { navigation: auto; }
.foto-carro { view-transition-name: carro; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: .5s; }
```
A foto do card "voa" até a página do carro sem JS. Mesmo documento: `document.startViewTransition(() => trocarConteudo())`. Next.js: há suporte experimental e vídeos na seção 4. Reserva: navegação normal.

### 6.7 Flip (lista que se reorganiza)
```js
const estado = Flip.getState('.card'); filtrar(); Flip.from(estado, { duration:.6, ease:'power2.inOut', absolute:true, onLeave: els => gsap.to(els,{opacity:0}) });
```
Estoque/cardápio com filtro (VEREDA usa).

### 6.8 Hover de imagem com distorção (OGL ou Three, 1 plano)
Lógica: plano com a foto como textura; no fragment shader, `uv += texture(ruido, uv*2. + t).rg * .04 * uHover;` e `uHover` anima de 0→1 com GSAP no `pointerenter`. Um canvas só, com `scissor` por card, em vez de um canvas por imagem (economiza contexto WebGL). Vídeos: OGL liquid distortion, Three + hover-effect.js (seção 4).

### 6.9 Transição líquida entre 2 fotos
Shader com `mix(texA, texB, smoothstep(p-.1, p+.1, deslocamento.r))`, `p` animado de 0 a 1. O mapa de deslocamento define o "estilo" (ondas, tinta, fumaça). Slider de produto (Dialed Coffee declara slider em WebGL).

### 6.10 Objeto 3D preso que muda de pose por seção
Canvas `position:fixed` atrás da página; cada seção tem uma pose `{rot, pos, cam}`; ScrollTrigger com `scrub` interpola entre poses. Modelo: GLB com Draco/Meshopt, textura KTX2, 1 HDRI de 1K. Já feito no ORBIT. Problema: `devicePixelRatio` limitado a 1,5–2; `renderer.setAnimationLoop(null)` fora da tela.

### 6.11 Produto 360° barato (sem 3D)
36 fotos (a cada 10°) num sprite WebP; arrastar troca o quadro: `frame = ((dx/largura)*36 + inicial) % 36`. Inércia com `velocity *= .95`. Funciona com foto real do cliente (o Davi tira girando o produto num banquinho). Melhor que 3D falso em loja de material, roupa, calçado.

### 6.12 Vídeo controlado pela rolagem
Exportar o clipe com keyframe em todo quadro (`ffmpeg -g 1`) ou virar sequência de imagens; `video.currentTime = progresso*duracao` dentro de `requestAnimationFrame`. Sequência em canvas é mais lisa no iOS. Receita "3D websites de Reels" no `07`; GTA VI clonado (seção 4) faz isso.

### 6.13 Partículas que formam a marca e fogem do dedo
Amostrar pixels do logo num canvas 2D → posições alvo; `THREE.Points` com shader: `pos = mix(pos, alvo, .08)` e repulsão `if (dist<r) pos += normalize(pos-mouse)*força`. Até ~60 mil pontos na CPU; acima, GPGPU (`GPUComputationRenderer`) ou WebGPU compute. ORBIT 2.0 tem.

### 6.14 Liquid glass (CSS + SVG)
```html
<svg width="0" height="0"><filter id="vidro"><feTurbulence type="fractalNoise" baseFrequency=".008" numOctaves="2" result="r"/>
<feDisplacementMap in="SourceGraphic" in2="r" scale="40" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
```
```css
.vidro { backdrop-filter: blur(6px) url(#vidro); border-radius: 28px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.6), inset 0 -1px 0 rgba(0,0,0,.2); }
```
Atenção: `backdrop-filter` com `url()` só funciona bem no Chromium; Safari/Firefox caem pro blur (ok como reserva). Versão fiel e multinavegador: WebGL (`vidro-fosco-refracao.html`). Vídeo: Chris Feijoo.

### 6.15 Holográfico (cartão que inclina)
Gradiente cônico + `mix-blend-mode: color-dodge`, com `--x/--y` vindos do ponteiro ou de `DeviceOrientationEvent` (iOS pede permissão no toque). Inclinação com `transform: perspective(800px) rotateX() rotateY()`. AUREON tem.

### 6.16 Física (letras que caem e são arremessadas)
matter-js: cada letra vira um corpo retangular do tamanho do `getBoundingClientRect`; a cada passo, copia `position/angle` pro `transform` do span. `MouseConstraint` pra arrastar. Ligar só quando a seção aparece. ORBIT 2.0 tem.

### Integração React/Next (resumo)
- GSAP: `@gsap/react` + `useGSAP` (limpa sozinho); registrar plugins uma vez; em Next App Router, componente `'use client'`.
- Three: R3F + drei (`useGLTF`, `Environment`, `ScrollControls`), `dynamic(() => import(...), { ssr:false })` pro canvas.
- Lenis: `lenis/react` com `autoRaf:false` e ligar ao `gsap.ticker`.
- Pra GuDev (HTML único), o padrão continua JS puro + GSAP local; React só quando o projeto pede (ORBIT).

---

## 7. Direções criativas por segmento

### 7.1 Automotivo (oficina, estética, revenda)
- **Conceito:** "estúdio de luz". Fundo preto real, 1 acento da marca (o amarelo-limão do Lando Norris mostra a força de um acento só).
- **Tipografia:** grotesca condensada larga nos números (potência, km, ano) + texto neutro.
- **WOWs recomendados:** (1) carro em **foto recortada ou GLB comprimido** com HDRI `studio` e luz que segue o dedo; (2) **"um dia com o seu carro"** (Spyker) ou antes/depois de estética com **raspar pra limpar** (`sites/curva/src/prova.js`); (3) **404 com fumaça** (Forge).
- **Evitar:** carro desenhado em código (reprovado no Poente), preço inventado.
- **Referências:** Lando Norris, Forge, Spyker, Rivian; nossos VEREDA 3.0, Poente, AUREON.

### 7.2 Arquitetura e construção
- **Conceito:** "editorial de obra". Preto e branco + 1 cor de material (concreto, terracota). Serifada grande + grotesca pequena.
- **WOWs:** (1) **índice de obras com foto no cursor** e voo pra página da obra (View Transition); (2) **planta que vira casa** (SVG que se desenha → foto) ou maquete branca (NØR 3.0); (3) **estudo de luz** (arrastar o sol).
- **Construtora/engenharia:** credibilidade primeiro: anos, obras entregues (só número real), CREA, linha do tempo. NAKAGAWA prova que layout + rolagem bastam.
- **Referências:** NAKAGAWA, PDA, SANTAL, Studio PLATO, Dwell, Terminal Industries; nosso Atelier NØR.

### 7.3 Restaurantes
- **Conceito:** "dá fome em 3 segundos". 2 cores da fachada/embalagem (Délice: vermelho + creme). Foto real do prato **acima de tudo**.
- **WOWs:** (1) **objeto-herói** do nicho (copo, hambúrguer, pizza) com rolagem que monta/abre; (2) **cardápio que é um gesto** (palhetas, comanda, roda do dia); (3) **monte seu pedido → mensagem do WhatsApp** (sempre).
- **Promoção em vídeo** curto (elemento premiado do Délice). Horário vivo ("aberto agora").
- **Referências:** Délice, Thunderbuns, Agrumea, Dialed Coffee; nossos King Lanches + lab MotionSites, Oliveira, Comal, Drive Burguer.

### 7.4 Comércio e materiais de construção
- **Conceito:** "catálogo que dá confiança". Claro, grid firme, cor da marca nos filtros, nada de efeito em cima do preço.
- **WOWs:** (1) **filtro com Flip** (o estoque se reorganiza); (2) **produto 360° por 36 fotos** ou corte em camadas (Reis e Reis: piso que se separa); (3) **calculadora** (quantos sacos/m², quantas barras) que monta o orçamento no WhatsApp.
- **Credibilidade:** marcas que revende (com autorização), anos de loja, endereço com mapa no clique, horário.
- **Referências:** NAKAGAWA (sobriedade), Insta360 (um recurso por tela), Terminal Industries (B2B com história); nossos Andrade, Reis e Reis, Péçaí atacado.

### 7.5 Marcas premium (joalheria, perfume, clínica, hotel)
- **Conceito:** quiet luxury. Marfim/navy/verde-floresta, serifa fina, muito espaço, 1 movimento lento por tela (entra freando).
- **WOWs:** (1) **foto monumental com revelação por máscara** (White Desert/Tengile); (2) **material de verdade** (vidro/metal com HDRI: frasco, anel, relógio); (3) **"jornada"** pelos produtos (Selva Del Rey: 3 aromas = 3 ambientes).
- **Evitar:** glassmorphism genérico, gradiente roxo, cursor espalhafatoso.
- **Referências:** White Desert, Tengile MalaMala, Selva Del Rey, Casa Momo; nossos Renan 4.0, Âncora, Lume, Névoa.

---

## 8. Performance e qualidade (o equilíbrio)
- **Core Web Vitals (metas "bom", web.dev):** LCP ≤ 2,5 s, **INP ≤ 200 ms**, CLS ≤ 0,1, no 75º percentil. Prêmio exige isso: os SOTD acima têm WPO 7,6–8,8.
- **Orçamento por página (regra GuDev):** HTML único ≤ 2 MB; JS de efeito ≤ ~250 KB; 1 canvas WebGL por página (no máximo 2); LCP é sempre uma imagem/texto, **nunca** o canvas.
- **3D:** GLB com Meshopt/Draco + textura KTX2/WebP 1K; HDRI 1K (temos 18); `setPixelRatio(Math.min(devicePixelRatio, 1.5))` no celular; carregar o 3D depois do primeiro quadro (`requestIdleCallback`) com pôster no lugar.
- **Imagem/vídeo:** AVIF/WebP com `srcset`; vídeo H.264 + `playsinline muted`, pôster; `loading="lazy"` em tudo abaixo da dobra, `fetchpriority="high"` na imagem do topo.
- **Animação:** só `transform`/`opacity`; `will-change` só durante a animação; nada de ler layout dentro de `scroll` (usar ScrollTrigger/`animation-timeline`); `content-visibility:auto` em seções longas.
- **Celular:** sem Lenis, sem cursor, sem hover-only; toque ≥ 44 px; `html{overflow-x:clip}` e `minmax(0,1fr)` (lições do Renan).
- **Acessibilidade:** `prefers-reduced-motion` com versão parada **bonita**; texto real no HTML (não em canvas); contraste AA; foco visível; nada de scroll hijacking. É o ponto fraco dos premiados e onde a GuDev se diferencia.
- **SEO:** título/descrição reais, JSON-LD do tipo de negócio (`LocalBusiness`, `Restaurant`, `Physician`…), conteúdo indexável fora do WebGL.
- **Navegadores:** `@supports` em CSS novo; WebGL2 com reserva estática; WebGPU só com reserva WebGL2.
- **Equilíbrio:** 1 momento pesado (o WOW principal) + 2 leves (CSS/GSAP). O pesado só carrega quando chega perto.

---

## 9. Plano de estudos priorizado (8 semanas, 1 técnica entregável por semana)
1. **CSS scroll-driven + View Transitions** (Kevin Powell + vídeo `@view-transition`). Entregável: reveal e transição de página sem JS na biblioteca de efeitos.
2. **GSAP timeline + ScrollTrigger pin/scrub** (vídeos Awwwards-level da seção 4 + skills GSAP). Entregável: seção presa de "processo" reutilizável.
3. **SplitText, Flip, Draggable/Inertia** (Codrops 5 demos). Entregável: catálogo com filtro Flip + carrossel arremessável.
4. **Shader em 1 plano (OGL)**: hover de distorção e transição líquida (vídeos OGL/Three). Entregável: card de cardápio com shader.
5. **Three.js produto**: GLB comprimido, HDRI, pose por seção (Steve Gardner + Atmos R3F). Entregável: produto-herói com reserva em foto.
6. **Partículas/GPGPU** (vídeos GPGPU + curl noise). Entregável: logo do cliente em partículas, ≤ 60 fps no celular médio.
7. **Liquid glass e materiais** (Chris Feijoo + nosso vidro WebGL). Entregável: menu de vidro líquido com reserva.
8. **Performance e acessibilidade** (web.dev Vitals, Lighthouse). Entregável: checklist do `06` rodado em 3 sites antigos com antes/depois.
Depois: WebGPU + TSL (Three.js Journey tem curso) e lives do akella como "como foi feito".

---

## 10. Tendência real × modismo
**Merecem atenção (tem dado):** narrativa com tempo presa à rolagem; quiet luxury com 2 cores; CSS scroll-driven + View Transitions (agora nos 3 motores); objeto-herói 3D único; 404/preloader/rodapé caprichados; performance alta mesmo com 3D; microinteração com som e vibração discretos; WebGPU (como horizonte).

**Modismo (usar com cuidado ou evitar):** componentes Aceternity/Magic UI "como vêm" (spotlight, beam, bento: viraram a cara do site de IA); glassmorphism em fundo liso; gradiente roxo-azul genérico; scroll hijacking; cursor gigante que esconde o conteúdo; chatbot de IA em comércio local; texto que "digita" em todo título; preloader longo sem motivo; tela inteira de WebGL sem texto real (mata SEO e acessibilidade).

---

## 11. Top 10 efeitos que mais transformam os projetos da GuDev
Critério: impacto pro cliente local × custo × reaproveitamento.
1. **Objeto-herói preso que muda de pose na rolagem** (produto do cliente em 3D ou foto recortada). 
2. **Narrativa com tempo** (seção presa: do grão à xícara, da massa ao forno, da obra à chave).
3. **Monte seu pedido → mensagem do WhatsApp** (o efeito que vende).
4. **Transição de página nativa com a foto que voa** (View Transitions; custo quase zero).
5. **Hover/transição com shader de deslocamento** nos cards (cardápio, obras, carros).
6. **Produto 360° por fotos reais** (barato, honesto, funciona em loja).
7. **Raspar/limpar pra revelar** (estética automotiva, antes/depois, cupom).
8. **Material de verdade com HDRI** (metal, vidro, joia, carro).
9. **Texto em máscara por linhas + números que contam** (só com dado real).
10. **404 e rodapé temáticos** (fumaça, fachada que fecha a porta): barato e é elemento premiado.

## 12. O padrão de qualidade GuDev (vale pra todo projeto a partir de 11/12/2026)
Todo site, antes de "pronto", responde sim a estas 8 perguntas:
1. **Direção própria:** tem um conceito de uma frase que só serve pra esse cliente? (Ex.: "drive-in", "tribunal".)
2. **Referências escolhidas:** 2–3 referências reais nomeadas (deste arquivo, `07`, `15`, `16`), dizendo o que veio de cada.
3. **2 cores + 1 acento**, vindas da marca.
4. **1 WOW pesado + 2 leves**, cada um com motivo (vender, explicar, lembrar).
5. **Toda animação tem curva e duração escolhidas** (entra freando, sai acelerando), e versão parada bonita no movimento reduzido.
6. **Celular primeiro:** LCP ≤ 2,5 s, nada travando, toque ≥ 44 px, sem rolagem lateral.
7. **Cantos caprichados:** preloader (se precisar), 404, rodapé, foco visível, favicon/og.
8. **Só dado real** e o caminho pro WhatsApp em 1 toque de qualquer lugar.

## Fontes principais
- Awwwards (páginas consultadas em 11/12/2026): /sites/lando-norris, /sites/justin-jefferson, /sites/white-desert, /sites/tengile-malamala-collection, /sites/dwell-a-new-way-home, /sites/delice, /sites/igloo-inc, /sites/messenger, /sites/nakagawa-co-ltd, /sites/studio-plato, /sites/selva-del-rey, /sites/terminal-industries, /sites/insta360-x6; categorias automotive, architecture, fashion, e-commerce, restaurant-hotel, technology, real-estate, industrial.
- GSAP grátis: https://webflow.com/blog/gsap-becomes-free · https://gsap.com/blog/3-13/
- Motion independente: https://motion.dev/blog/framer-motion-is-now-independent-introducing-motion
- Firefox 159 scroll animations: https://infoq.com/news/2026/12/firefox-159-scroll-animations · Interop 2026: https://webkit.org/blog/17818/announcing-interop-2026
- WebGPU + Three.js: https://threejs.org/manual/en/webgpurenderer · https://www.utsubo.com/blog/webgpu-threejs-migration-guide
- Theatre.js: https://github.com/theatre-js/theatre
- Rive × Lottie (fontes do fornecedor): https://rive.app/blog/rive-as-a-lottie-alternative · https://lottiefiles.com/blog/lottie-animations/lottiefiles-or-rive
- Tendências (blogs de mercado, peso menor): https://webflow.com/blog/web-design-trends-2026 · https://www.figma.com/resource-library/web-design-trends/ · https://www.digidop.com/blog/5-web-design-trends-2025/index.md
- Cursos: https://threejs-journey.com · https://simondev.teachable.com · https://lessons.wawasensei.dev/courses/react-three-fiber

## Atualização 24/12/2026: o que virou padrão nos navegadores
Animação presa à rolagem em CSS, transição entre páginas e anchor positioning já funcionam em Chrome, Safari e Firefox atuais (usar com reserva). `animation-trigger`, `corner-shape` e WebGPU ainda não. Lista em `gudev/aprendizados/pesquisa-profunda-2026-12-24.md`.
