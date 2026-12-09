# Componentes de interface (48 componentes)

Categoria **Components**: cartões, carrosséis, galerias, menus, navegação, 3D. Fichas pelo código (09/12/2026). Índice: `../COMPONENT-INDEX.md`.

## Cartões interativos

### SpotlightCard: luz que segue o dedo dentro do cartão
- **Como funciona:** o gradiente radial é montado com **15 paradas de `color-mix`** calculadas por uma curva (núcleo + brilho gaussiano), por isso a luz não faz "degraus" (banding). A luz alcança **cartões vizinhos** (`proximity=80`) e acende a borda (`borderGlow`). Grão opcional. Suaviza a posição (`smoothing`).
- **Props:** `spotlightColor`, `intensity=0.15`, `spotlightSize=240`, `softness`, `shape`, `borderGlow`, `proximity`, `ambient`, `flare`, `grain`, `theme`.
- **Custo:** baixo (só variáveis CSS). **Celular:** acende no toque (`pointerdown`).
- **Uso:** serviços, planos, cardápio, especialidades médicas (com intensidade baixa). **É o cartão mais versátil da biblioteca.**

### TiltedCard: inclinação 3D com reflexo
- Inclina até `rotateAmplitude=12°`, `scaleOnHover`, reflexo (glare), sombra que se move, **camadas flutuando em profundidade** (`overlayDepth`), **vira no clique** (`flipOnClick`, verso com `backContent`), **giroscópio no celular** (`deviceorientation`), teclado.
- **Uso:** produto (carro, prato, joia), cartão do profissional. Combina com GlareHover.
- **GuDev:** `GD.tilt(el)` no Lab (tilt + spotlight + reflexo no mesmo cartão).

### Outros cartões
| Componente | O que faz | Uso GuDev |
|---|---|---|
| **HoloCard** | Carta colecionável com foil holográfico real (WebGL2) | Já usado na Aureon; academia (cartão do aluno), games |
| **ProfileCard** | Cartão de perfil que inclina com foil em padrão | Profissional liberal (médico só sem holograma) |
| **ReflectiveCard** | Crachá de metal que reflete a **câmera** ou vídeo | Experiência; pede câmera, não usar em comércio |
| **PixelCard** | Enche de pixels cintilantes no hover | Tecnologia |
| **DecayCard** | Foto que rasga e derrete com o cursor | Criativo, tatuagem |
| **ChromaGrid** | Grade de fotos em cinza, holofote devolve a cor | **Portfólio, equipe, cardápio** (ótimo e barato) |
| **MagicBento** | Bento grid com borda que acende, partículas, onda no clique | Institucional/SaaS; cuidado com cara de template |
| **BounceCards** | Leque de fotos que pula e abre no hover | Galeria pequena (3–5 fotos), confeitaria |
| **Stack / CardSwap** | Pilha de cartas pra arrastar/jogar; pilha 3D que troca sozinha | Depoimentos **reais**, etapas |
| **Folder / FolderFloat** | Pasta que abre e solta as folhas | Portfólio, documentos |

## Carrosséis e galerias
| Componente | Técnica | Melhor uso |
|---|---|---|
| **CircularGallery** | Galeria curva em WebGL2, arrasta/rola/teclado, abre a foto inteira | Restaurante, portfólio. Pesado (WebGL) |
| **CircularCarousel** | Anel 3D em CSS com inércia, snap, foco no clique | Produtos (King Lanches fez parecido) |
| **DepthCarousel** | Cartões recuando num trilho 3D (GSAP) | Planos, serviços |
| **FlexCarousel** | Fileira infinita passando por **vidro líquido** nas bordas (ogl) | Luxo, moda |
| **Carousel** | Cartões com 5 transições, autoplay com timer | O "carrossel honesto" pra qualquer nicho |
| **DomeGallery** | Fotos numa cúpula 3D arrastável | Imobiliária, eventos |
| **InfiniteMenu** | Esfera de fotos arrastável | Experiência |
| **FlyingPosters** | Pôsteres 3D que giram ao rolar (WebGL2) | Cinema, eventos, portfólio |
| **InfiniteSpiral** | Hélice 3D de fotos em CSS | Galeria de looks, tatuagens |
| **Masonry** | Mosaico que se encaixa, reflui e abre lightbox | Fotos da casa, obras |
| **AccordionGallery** | Painéis que abrem no hover com parallax | Ambientes de restaurante, quartos de hotel |
| **MorphSlider** | Slider WebGL que derrete entre fotos | Hero de luxo |
| **ScrollStack** | Cartões que prendem e empilham na rolagem | **Etapas do serviço** ("como funciona") |
| **ModelViewer** | Visualizador de modelo 3D (three + R3F) | Produto 3D; nós fazemos em WebGL puro |
| **Lanyard** | Crachá 3D pendurado numa fita, arrastável | Evento, equipe |

## Navegação
| Componente | O que faz | Uso |
|---|---|---|
| **Dock** | Dock estilo macOS com ampliação, badges, menu de contexto | Portfólio, atalhos de contato |
| **PillNav** | Barra em pílula, a cor sobe pelo link e o rótulo rola | **Menu de site comercial** (limpo, legível) |
| **CardNav** | Barra que abre numa fileira de cartões com links | Institucional com muitas páginas |
| **StaggeredMenu** | Menu tela cheia com itens em cascata e cortinas coloridas | Celular de restaurante/marca forte |
| **BubbleMenu** | Menu circular que expande | Mobile criativo |
| **GooeyNav** | Pílula ativa vira gosma e escorre pro item escolhido | Tech/criativo |
| **FlowingMenu** | Faixa líquida entre linhas com letreiro correndo | Portfólio, agência |
| **LineSidebar** | Lista que desloca os itens perto do cursor | Índice de seções |
| **GlassSurface / GlassIcons** | Vidro líquido estilo Apple (WebGL2 + SVG) | Barra sobre foto; **só com motivo de legibilidade** |
| **Stepper / OptionWheel / ElasticSlider / CurvedInput** | Passos, roleta de opções, slider de borracha, input curvo | Formulário de orçamento/agendamento |

## Os que mais valem pra sites comerciais
1. **SpotlightCard**: serviços e planos, qualquer nicho.
2. **TiltedCard**: o produto em destaque.
3. **ChromaGrid**: equipe, portfólio e cardápio com foto real.
4. **ScrollStack**: "como funciona" em 3 a 4 passos.
5. **PillNav**: menu limpo.
6. **Masonry**: galeria com lightbox, sem cara de template.
7. **Stepper**: orçamento/agendamento em passos que termina no WhatsApp.

## Cuidados
- Muitos vêm com **ícones do Hugeicons** (`@hugeicons/react`, 28 componentes). Em JS puro trocar por SVG inline.
- Galerias em WebGL precisam de foto com CORS liberado; no HTML único, foto em base64 (`arquivo_unico.py`).
- Carrossel sempre com setas + teclado + arrastar, e **sem** autoplay rápido (menos de 4 s irrita).
