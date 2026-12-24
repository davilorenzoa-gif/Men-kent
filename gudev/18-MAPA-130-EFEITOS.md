# 18 · Mapa dos 130 efeitos (13/12/2026)

Lista que o Davi mandou junto com o prompt "Creative Frontend & Motion Design Standards" (regras no `03`, seção "Padrão de motion de estúdio"). Parte dos nomes é técnica descritiva, não nome consolidado de animação.

**Para que serve:** antes de escolher os efeitos de um site novo, olhar aqui o que **já temos pronto** (reaproveitar e variar) e o que **ainda falta** (candidato a WOW novo). A regra da `biblioteca-efeitos/EFEITOS.md` continua: lá só entra efeito com código testado. Este arquivo é só o mapa.

Legenda: **✅ temos** (onde está o código) · **➖ parcial** (tem algo parecido) · **❌ falta**.
Os "onde" vêm do `CLAUDE.md`, do `03`, da `biblioteca-efeitos/` e do kit `reactbits-knowledge/examples/kit/gudev-motion-kit.js` (`GD.*`). Não reabri cada site para conferir.

## Rolagem (1–20)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 1 | 3D Image Tunnel (túnel de fotos) | ✅ | 911 2.0 (CSS 3D), ORBIT 2.0, Atelier NØR 2.0 (WebGL1) |
| 2 | Infinite Zoom Scroll | ✅ | `gudev/efeitos/zoom-infinito/` (13/12/2026: foto dentro da foto em portal circular, zoom em ponto fixo, sem corte) |
| 3 | Parallax Scrolling | ✅ | `biblioteca-efeitos` `parallax-css` |
| 4 | Horizontal Scroll | ✅ | `galeria-horizontal` (pin só ≥ 901 px) |
| 5 | Sticky Scroll | ✅ | CURVA (torra), VEREDA 2.0 (estrada), 911 (ficha presa) |
| 6 | Scroll Scrubbing | ✅ | GSAP scrub em quase todos; CURVA, 911 |
| 7 | Jelly Scroll | ✅ | ORBIT 2.0 (galeria gelatina) |
| 8 | Velocity Skew | ➖ | VEREDA 2.0 (faixa na velocidade da rolagem); skew das imagens pela velocidade ainda não |
| 9 | Cinematic Scroll | ✅ | 911 3.2 (abertura do Flow), Pingado v2 |
| 10 | Scroll Snap | ✅ | galeria horizontal no celular |
| 11 | Stacking Cards | ✅ | `cartas-empilhadas`; AUREON (engenharia) |
| 12 | Reverse Scroll (colunas em sentidos opostos) | ❌ | fácil, CSS/GSAP |
| 13 | Smooth Inertia Scroll | ✅ | Lenis (Kimi, Renan 3.0); usar só quando precisar |
| 14 | Scroll Progress Reveal | ✅ | `GD.scrollWords`, `texto-que-enche`, barra de progresso King Lanches 2.0 |
| 15 | Scroll Color Transition | ✅ | CURVA (fundo torra junto), 911 3.1 (estúdio na cor da pintura) |
| 16 | Scroll Rotation | ✅ | 911 3.2 (volta 360), Fusca Itamar |
| 17 | Scroll Accordion | ➖ | `sanfona-css` abre no clique, não na rolagem |
| 18 | Infinite Scroll Loop | ➖ | `GD.loop`/`GD.marquee` em faixa; página em loop infinito não |
| 19 | Scroll-Driven Camera | ✅ | Onda de Fluxo, Túnel, Porta Aberta, Homem-Aranha |
| 20 | Depth Scroll Effect | ✅ | Atelier NØR (mapa de profundidade) |

## Imagem e transição (21–40)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 21 | Image Mask Reveal | ✅ | `revela-imagem`, Renan 4.0 ("incisão") |
| 22 | Clip Path Transition | ✅ | `menu-circulo`, AUREON (íris no farol) |
| 23 | Liquid Image Transition | ✅ | `transicao-liquida`, MotionSites lab (troca líquida em S) |
| 24 | Image Morphing | ➖ | `view-transition` (card → página); morph de forma entre 2 fotos não |
| 25 | Pixel Dissolve | ❌ | shader simples |
| 26 | Noise Dissolve | ➖ | 911 3.0 (estúdio que queima/reaparece no Kimi); sem bloco pronto |
| 27 | Image Stretch | ❌ | combina com Velocity Skew |
| 28 | Image Shutter Reveal | ✅ | `gudev/efeitos/persianas/` (13/12/2026: placa de prismas de 3 faces que giram em fatias na rolagem) |
| 29 | Film Strip Transition | ➖ | Drive Burguer ("Em cartaz", película puxada) |
| 30 | Image Portal | ✅ | 911 2.0 (portal no "911"), ORBIT 2.0 |
| 31 | Image Slice Transition | ❌ | |
| 32 | Image Mosaic Reveal | ❌ | |
| 33 | Image Expansion | ✅ | `GD.scrollExpand`, VEREDA (banner que vira tela cheia) |
| 34 | Image Ripple Transition | ➖ | gota no clique (Repertório do `03`); sem troca de foto |
| 35 | Curtain Reveal | ✅ | 911 (cortina do topo), cortina que enche (`03`) |
| 36 | Ken Burns Effect | ➖ | trivial; cuidado com zoom > 1,06x (régua do 911, item 5) |
| 37 | Image Distortion | ✅ | `distorce-no-hover` |
| 38 | Image Depth Parallax | ✅ | Atelier NØR (topo em WebGL com profundidade) |
| 39 | Image Warping | ✅ | Atelier NØR (galeria que derrete) |
| 40 | Glitch Transition | ❌ | combina com tech/game, não com comércio calmo |

## Cursor e hover (41–60)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 41 | Magnetic Cursor | ✅ | `GD.targetCursor` (mira) |
| 42 | Custom Cursor | ✅ | `cursor-rotulo`, `GD.rotulo` |
| 43 | Cursor Trail | ➖ | Kimi (rastro); sem bloco pronto |
| 44 | Image Cursor Trail | ✅ | SCURO (rastro de imagens) |
| 45 | Cursor Spotlight | ✅ | `GD.tilt` (holofote), Tribunal (foco de luz) |
| 46 | Cursor Erase Reveal | ✅ | CURVA (raspar, `prova.js`), Dioptria (lente que foca) |
| 47 | Cursor Ripple | ➖ | gota no clique |
| 48 | Cursor Particle Explosion | ✅ | `GD.clickSpark` |
| 49 | Magnetic Button | ✅ | `botao-magnetico`, `GD.magnet` |
| 50 | 3D Tilt Hover | ✅ | `GD.tilt`, cartas holográficas do 911 |
| 51 | Cursor Repulsion | ✅ | ORBIT 2.0 (60 mil partículas), Soda (frutas fogem) |
| 52 | Cursor Attraction | ✅ | ferrofluido com ímã |
| 53 | Hover Image Reveal | ✅ | `lista-com-foto`, Atelier NØR (índice) |
| 54 | Cursor Magnifier | ✅ | Âncora (lupa), vitrine de pinos |
| 55 | Gooey Cursor | ➖ | Renan (máscara goo no retrato) |
| 56 | Mouse Follow Parallax | ✅ | vidro fosco, Dioptria (óculos seguem o mouse) |
| 57 | Hover Liquid Distortion | ✅ | `distorce-no-hover` |
| 58 | Cursor Chromatic Aberration | ❌ | |
| 59 | Cursor Paint Effect | ➖ | Margarida (pinta o campo), Retícula (shader reage ao dedo) |
| 60 | Interactive Fluid Cursor | ✅ | `fumaca-fluido-gpu.html`, tinta inflada |

## 3D e produto (61–80)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 61 | 360° Product Rotation | ✅ | 911 3.0 (3D real), Estúdio 360 do 911 1.0 |
| 62 | Scroll-Driven Product Rotation | ✅ | 911 3.2, ORBIT (pose por seção) |
| 63 | Exploded View Animation | ✅ | ORBIT (vista explodida), Âncora (desmontagem) |
| 64 | Product Assembly Animation | ✅ | Reis e Reis (piso se monta), Comal (taco se monta) |
| 65 | Floating 3D Object | ✅ | CURVA (grãos), Soda (lata) |
| 66 | 3D Orbit Camera | ✅ | AUREON, 911 3.0 |
| 67 | Material Color Morph | ✅ | 911 3.1 (Cores), Fusca Itamar (16 cores), Oleira (esmaltes); troca de **matéria** (vidro→cromo→laca→jateado→cerâmica) em `gudev/efeitos/materia-viva/` (16/12) |
| 68 | Interactive Product Configurator | ✅ | Fio (configurador), Névoa (frasco), 911 |
| 69 | 3D Wireframe Transition | ➖ | VEREDA 2.0 (vistoria vira planta técnica, em 2D); Oleira/NØR maquete branca |
| 70 | 3D Particle Reconstruction | ✅ | ORBIT 2.0 (fone em partículas que remonta) |
| 71 | Cinematic Camera Flythrough | ✅ | Porta Aberta (vídeo), Homem-Aranha |
| 72 | 3D Portal Transition | ✅ | Lume (túnel por dentro), 911 2.0 |
| 73 | 3D Carousel | ✅ | King Lanches 2.0, AUREON (coverflow) |
| 74 | 3D Cube Gallery | ❌ | |
| 75 | 3D Cylinder Gallery | ➖ | vitrine de pinos (roda); cilindro de fotos não |
| 76 | 3D Sphere Gallery | ❌ | |
| 77 | Scroll Frame Sequence | ✅ | Pingado v2 (96 quadros), 911 3.2 (200 quadros) |
| 78 | Video Scroll Scrubbing | ✅ | `video-na-rolagem` (preferir quadros no celular) |
| 79 | Dynamic Lighting | ✅ | Fio (luz corre na lâmina), Atelier NØR (sol na janela) |
| 80 | Dynamic Reflections | ✅ | HDRI do Poly Haven (AUREON, Lume, Oliveira) |

## Tipografia (81–95)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 81 | Kinetic Typography | ✅ | Drive Burguer v2 (BURGUER esmaga DRIVE), vídeos |
| 82 | Split Text Reveal | ✅ | `texto-por-linha`, `GD.split` |
| 83 | Staggered Text Animation | ✅ | GSAP stagger (não usar em toda seção) |
| 84 | Text Scramble | ✅ | `GD.decrypt`, MotionSites lab |
| 85 | Text Mask Image | ✅ | `palavra-com-imagem` |
| 86 | Typography Portal | ✅ | 911 2.0, ORBIT 2.0 (mergulho no ORBIT) |
| 87 | Text Stretch | ➖ | `GD.squish`/`GD.pressure` |
| 88 | Text Marquee | ✅ | `GD.marquee` |
| 89 | Circular Text Rotation | ✅ | Pingado (CircularText) |
| 90 | Text Blur Reveal | ✅ | `transicao-blur` |
| 91 | Text Morphing | ➖ | `GD.rotate` (RotatingText); morph de forma não |
| 92 | Variable Font Animation | ✅ | `GD.pressure` (TextPressure, KATSEYE) |
| 93 | Text Wave | ❌ | fácil com SplitText |
| 94 | Text Outline Animation | ✅ | Tribunal (StrokeText), `wordmark-vetorial.html` |
| 95 | Text Fill on Scroll | ✅ | `texto-que-enche`, 911 ("525" enche) |

## Fundo e matéria (96–110)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 96 | Particle Network | ❌ | cara de "tech 2018"; só com motivo |
| 97 | Particle Disintegration | ➖ | Kimi (capacete queima), FIO (letras que se partem) |
| 98 | Starfield Warp | ✅ | `tunel-particulas.html` |
| 99 | Aurora Background | ❌ | |
| 100 | Animated Gradient Mesh | ❌ | gradiente só se vier da marca |
| 101 | Liquid Background | ✅ | Fervo (página enche de líquido), cromo líquido (AUREON) |
| 102 | Glass Refraction | ✅ | `vidro-fosco-refracao.html`, MotionSites lab (copo) |
| 103 | Animated Grain | ➖ | grão em vários sites, sem bloco pronto |
| 104 | Light Beam Effect | ✅ | Drive Burguer (feixe do projetor), 911 (tubos de luz) |
| 105 | Animated Grid Background | ❌ | |
| 106 | Neon Glow Pulse | ➖ | KATSEYE (onda neon) |
| 107 | Interactive Smoke | ✅ | `fumaca-fluido-gpu.html`, VEREDA 2.0 |
| 108 | Water Caustics | ✅ | `sites/cristalina/` (17/12/2026: cáusticas + refração na piscina inteira) |
| 109 | Holographic Foil | ✅ | 911 2.0 (cartas holográficas), AUREON (Holo Card) |
| 110 | Metaball Animation | ➖ | ferrofluido, máscara goo |

## Abertura e troca de página (111–120)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 111 | Cinematic Intro | ✅ | 911 3.2, Checkpoint (boot), Dioptria 2.0 (olhos piscando) |
| 112 | Preloader Animation | ✅ | Drive Burguer v2 (velocímetro), Atelier NØR 3.0 (fio de prumo) |
| 113 | Logo Morph Intro | ➖ | logo em bolinhas (Repertório do `03`) |
| 114 | Seamless Page Transition | ✅ | VEREDA (`#carro/id`), Atelier NØR |
| 115 | Shared Element Transition | ✅ | `view-transition`, VEREDA 2.0 (foto voa até a página) |
| 116 | Zoom Through Transition | ✅ | ORBIT 2.0 (portal na letra) |
| 117 | Page Fold Transition | ❌ | |
| 118 | Page Curtain Transition | ✅ | `transicao-liquida`, `GD.veil` |
| 119 | Page Swipe Transition | ➖ | Renan 3.0 (arrastar pra fechar o painel) |
| 120 | Iris Transition | ✅ | AUREON (íris no farol), Atelier NØR (óculo) |

## Interface (121–130)
| # | Efeito | Status | Onde / observação |
|---|---|---|---|
| 121 | Animated Bento Grid | ❌ | |
| 122 | Elastic Button | ✅ | `botao-magnetico` (`elastic.out`), `GD.spring` |
| 123 | Shimmer Button | ➖ | luz nos botões (King Lanches 2.0) |
| 124 | Animated Border Beam | ➖ | borda que acende (Repertório do `03`) |
| 125 | Spotlight Card | ✅ | `GD.tilt` |
| 126 | Floating Dock | ❌ | |
| 127 | Morphing Navbar | ✅ | `navbar-inteligente` (troca de tema pela seção) |
| 128 | Spring Physics Animation | ✅ | `GD.spring` |
| 129 | Drag and Throw Physics | ✅ | 911 2.0 e ORBIT 2.0 (letras com Matter.js), Comal (pimentas com inércia) |
| 130 | Animated SVG Drawing | ✅ | King Lanches (coroa de maionese), Silvani (bico de confeitar) |

## Resumo
- **Temos 88 de 130** prontos em algum site ou bloco; 24 parciais; 18 faltam (zoom infinito e persianas feitos em 13/12).
- **Faltam e valem a pena** (WOW novo pra comércio local, ordem de prioridade):
  1. ~~Infinite Zoom Scroll~~ (2): **feito**, `gudev/efeitos/zoom-infinito/`.
  2. ~~Image Shutter Reveal~~ (28): **feito**, `gudev/efeitos/persianas/`.
  3. **Water Caustics** (108): piscina, açaí/bebida, aquário.
  4. **Velocity Skew + Image Stretch** (8, 27): galerias com peso na rolagem rápida.
  5. **3D Cylinder/Sphere Gallery** (75, 76): portfólio e cardápio grande.
  6. **Page Fold** (117): cardápio dobrado, folheto, papel de pão.
  7. **Reverse Scroll** (12) e **Text Wave** (93): baratos, bons de preenchimento.
- **Só com motivo forte:** Particle Network, Gradient Mesh, Aurora, Animated Grid, Glitch, Cursor Chromatic Aberration (cara de template tech).
- **Vídeo de IA na rolagem, 10 estilos (14/12/2026):** Flame Assembly, Architectural Assembly, Living Print, X-Ray Reveal, Clay World etc. Todos usam a receita do Pingado; o que muda é o vídeo do Flow. Qual serve pra qual nicho em `gudev/aprendizados/10-estilos-3d-rashad.md`.
- Quando um "falta" for feito, mudar pra ✅ aqui, pôr o bloco na `biblioteca-efeitos/` e registrar o WOW no `03`.


**Novo fora da lista (16/12/2026):** *Raspar/lavar a foto* (sujeira procedural que o dedo limpa, % e brilho no fim): `gudev/efeitos/limpar-sujeira/`.

**Novos fora da lista, achados no Instagram/TikTok dos devs gringos (16/12/2026, `gudev/aprendizados/instagram-gringos-devs-2026-12-16.md`):** todos ❌ por enquanto.
- *Before/after hero* (arrastar um divisor e aparecer outro herói inteiro): barbearia, estética, lava-rápido, post do Google em Dia. **Prioridade 1.**
- *Genie scroll* (cartões apertam como o gênio do Mac na rolagem e voltam ao parar): cardápio, portfólio.
- *Rodapé ilustrado* (gravura/nanquim/aguada do lugar do cliente ocupando o rodapé).
- *Agentic build* (enxame de cursores montando o site na rolagem): site da própria GuDev.
- *Venom button* (CTA solta tentáculos que agarram o cursor), *Dither explosion* (imagem em pontinhos que estoura em riscos de luz), *ASCII animation* (vídeo redesenhado em letras), *Liquid cursor reveal* (fluido do cursor revela 2ª foto; temos o fluido, falta a revelação), *CRT*, *curved wipe*, *3D page fly-through* (html-in-canvas, só Chrome).

**Novos fora da lista (17/12/2026, `gudev/aprendizados/pesquisa-inovacao-2026-12-17.md`):**
- ✅ *Foto que vira lugar* (Gaussian splats de uma foto + profundidade, onda de revelação, "Ver como foto"): `gudev/efeitos/foto-que-vira-lugar/`. Salão, barbearia, oficina, ateliê, fachada.
- ❌ *Glass Hand* (sombra de mão atrás de vidro jateado que arrasta a página): barbearia, tatuagem, estética.
- ❌ *Mergulho entre splats* (a rolagem atravessa uma cena e sai na próxima): quando tiver splat de vídeo de verdade.

**Novos fora da lista (24/12/2026, `gudev/aprendizados/pesquisa-redes-2026-12-24.md`):**
- ✅ *Mesa giratória* (cardápio que gira no dedo): `gudev/efeitos/mesa-giratoria/`. Restaurante, pizzaria, doceria.
- ❌ *Prato que se monta e só no fim mostra preço e botão*; *roupa que troca na mesma pessoa*; *barra Dia 1 → Dia 10* (reforma, marcenaria).

## Acrescentados em 24/12/2026
- ✅ **Prato na mesa** (3D + realidade aumentada em tamanho real): `gudev/efeitos/prato-na-mesa/`.
- ✅ **Meu prato** (a foto do visitante entra na mesa giratória): `gudev/efeitos/mesa-giratoria/`.
