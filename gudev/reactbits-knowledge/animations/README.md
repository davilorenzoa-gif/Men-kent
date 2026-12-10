# Animações e efeitos (39 componentes)

Categoria **Animations** do React Bits: cursores, reveals, bordas, rastros, efeitos de imagem e logo. Fichas a partir do código (09/12/2026). Índice completo: `../COMPONENT-INDEX.md`.

> Nome que você procura → nome real no React Bits: **Tilt** = `TiltedCard` (em Components). **Animated Border** = `StarBorder`, `ElectricBorder` ou `BorderGlow`. **Follow Cursor** = `GlowCursor`, `GhostCursor`, `SplashCursor`, `SwarmCursor`, `TextCursor`. **Infinite Scroll** = `LogoLoop`, `ScrollVelocity`, `DriftWall`, `InfiniteSpiral`. **Magnet Lines** = `MagnetLines` (em Backgrounds). **Spotlight Card** e **Animated List** estão em Components.

## Interação com cursor

### Magnet: botão que é puxado pelo cursor
- **Como funciona (lido no código):** um **registro global** com todos os ímãs da página; a cada `pointermove` uma "arbitragem" escolhe só **o ímã mais próximo** (`exclusive=true`), assim dois botões vizinhos não brigam. Calcula a distância até a **borda** do botão (não ao centro) e ativa dentro de `padding`. Mola pra voltar. **Ignora toque** (`pointerType==='touch'`), porque no celular não existe "chegar perto".
- **Props:** `padding=100`, `magnetStrength=2` (divisor: maior = mais fraco), `maxOffset`, `exclusive`, `axis`, `tilt`, `scale`, `spring`.
- **Custo:** baixo. **Uso:** CTA principal, botão do WhatsApp. **No máximo 2 por tela.**
- **GuDev:** `GD.magnet(el)` no Lab, com a mesma ideia de exclusividade.

### TargetCursor: mira que abraça o alvo
- **Como funciona:** 4 cantos (colchetes) que giram devagar; quando o cursor entra num `.cursor-target`, os cantos **se encaixam no retângulo do alvo** e copiam o `border-radius` dele. Tudo com **molas calibradas por tempo**: `ω = 4,6 / hoverDuration` (4,6 = tempo de assentamento a ~1%) e amortecimento 0,62, ou seja, a mira chega em exatamente `hoverDuration` segundos sem oscilar demais. `blendMode='difference'` deixa a mira visível em fundo claro e escuro.
- **Props:** `targetSelector`, `spinDuration`, `hoverDuration`, `parallaxOn`, `hideDefaultCursor`, `size`, `cornerSize`, `padding`, `matchRadius`, `showLabel`, `clickEffect`.
- **Uso:** portfólio, tecnologia, automotivo (mira na ficha técnica). **Só desktop** (`pointer:fine`); no celular não renderiza.
- **GuDev:** `GD.targetCursor()` no Lab.

### ClickSpark: faísca no clique
- Canvas 2D **por explosão** (cria um canvas só do tamanho da faísca, não um canvas de tela cheia), formas line/streak/dot/star, gravidade, `spread`/`direction`, limite de 32 explosões. Clique de teclado (`detail===0`) solta faísca no centro do botão.
- **Uso:** confirmação de pedido, "adicionar à comanda". **Custo:** médio só durante a faísca.

### Cursores que seguem (Follow Cursor)
| Componente | O que é | Custo | Veredito GuDev |
|---|---|---|---|
| **GlowCursor** | Luz que escorre do cursor (simulação de fluido) | alto | Hero escuro de luxo/perfumaria, desligar no celular |
| **GhostCursor** | Fumaça que sobe atrás do cursor, com bloom | alto | Já temos fumaça de fluido (`gudev/efeitos/fumaca-fluido-gpu.html`) |
| **SplashCursor** | Tinta de fluido Navier-Stokes | alto | Só experiência; tira a atenção do conteúdo |
| **SwarmCursor** | 800 partículas que rodeiam botões | alto | Tecnologia/games |
| **BlobCursor** | Gota de metal líquido em three.js | alto | Pesado demais pra comércio local |
| **Crosshair** | Mira com coordenadas que mede links | médio | Arquitetura, engenharia (Andrade?) |
| **TextCursor** | Rastro de texto/emoji | baixo | Divertido; açaí, doces |
| **ImageTrail** | Rastro de fotos que aparecem e somem (GSAP) | baixo | **Ótimo** pra restaurante/portfólio: o cardápio aparece no rastro. Já usado no SCURO |

### GlareHover / BorderGlow / StarBorder / ElectricBorder: luz na borda
- **GlareHover:** faixa de brilho que atravessa o elemento **na direção em que o cursor entrou**. DOM puro. Ótimo em foto de produto e cartão.
- **StarBorder:** uma estrela percorre o **contorno exato** do botão (calcula o caminho do retângulo arredondado), com rastro e poeira. Canvas 2D. Ideal pra **1 CTA** principal.
- **BorderGlow:** malha de gradiente na borda que segue o lado de onde vem o cursor (só hover).
- **ElectricBorder:** fios de eletricidade em WebGL2 na borda. Chamativo; automotivo/tech, 1 por página.
- **GuDev:** "borda que acende" já está no repertório (`03`); o Lab tem a versão com variável CSS `--ang` + `conic-gradient` (custo quase zero).

## Reveals (entrada de conteúdo)
- **FadeContent:** wrapper que aparece ao rolar: fade, foco, cinza → cor, **grão**, **névoa** e **blocos de pixel** (máscara SVG de ruído). `stagger`, `scrub`, `exit`.
- **AnimatedContent:** desliza + blur + inclinação 3D + `wipe` (cortina). GSAP ScrollTrigger.
- **ScrollExpand:** moldura arredondada que cresce até tela cheia na rolagem (`startWidth=42%`, `endRadius=0`). **Transição de seção cinematográfica** e barata (DOM). No Lab.
- **GradualBlur:** desfoque progressivo na borda de cima/baixo (8 camadas de `backdrop-filter`). Bonito em cabeçalho sobre foto; **pesado no celular** (backdrop-filter empilhado), usar 4 camadas no máximo.
- **Regra GuDev:** um tipo de reveal por página, distância curta (16 a 40 px), 0,5 a 0,8 s, `ease-out`. Nada aparece do lado (x) no celular.

## Efeitos de imagem e logo
| Componente | Técnica | Uso |
|---|---|---|
| **HalftoneReveal** | foto em retícula que vira foto real sob o cursor (WebGL2) | Gráfica, editorial (Retícula já usou ideia parecida) |
| **DitherVeil** | foto 1-bit que o cursor "queima" de volta pra cor (ogl, Floyd-Steinberg) | Fotografia, moda |
| **RippleDistortion** | água sob o cursor deformando a foto (ogl) | Piscina, bebida, spa |
| **PixelTransition / PixelSwap** | troca de conteúdo em pixels | Antes/depois de **serviço** (não médico) |
| **MetallicPaint** | logo em cromo líquido (shader "Liquid Metal" do Paper) | Automotivo, joalheria (Aureon já tem cromo líquido) |
| **NeonLogo** | logo em mapa de calor neon | Bar, balada |
| **ElectricLogo** | logo contornado por raios | Games, energia |
| **ShapeBlur** | logo que desfoca como lente sob o cursor | Ótica (Dioptria!) |
| **StickerPeel** | adesivo que descola, arrasta e balança (WebGL2) | Hamburgueria/açaí (Eduburger's teve adesivos) |
| **MetaBalls** | bolhas líquidas que se juntam | Bebidas, cosméticos |
| **Noise** | grão de filme por cima da página | **Barato e eficaz** pra tirar a "cara digital" de foto |
| **Cubes / CursorGrid / PixelTrail / Ribbons / Strands / CrystalizedBall / ElasticMesh / LaserFlow / LogoLoop / OrbitImages** | ver índice | LogoLoop: ver abaixo |

### LogoLoop: faixa infinita de logos
- Faixa contínua sem emenda, `speed`, `direction`, `pauseOnHover`, `fadeOut` nas bordas, modo `line`/curvo (`bend`), `magnify` perto do cursor, pausa fora da tela, arrastável. 1.300 linhas de código pra ficar perfeito.
- **Regra GuDev:** **nunca logos de clientes que não existem.** Usar com marcas que o cliente realmente revende (Andrade: marcas de aço) ou com palavras/serviços. No Lab usamos técnicas, não logos falsos.

## Padrão de engenharia que se repete aqui
1. **Dormir quando parado**: o `requestAnimationFrame` só roda enquanto há movimento; o próximo `pointermove` "acorda" (`wake()`).
2. **Pausar fora da tela** com `IntersectionObserver` e `visibilitychange`.
3. **Molas em vez de easing fixo** para tudo que segue o cursor (o alvo muda no meio do caminho).
4. **Toque tratado à parte**: efeitos de "aproximar" são desligados no toque; efeitos de "arrastar" funcionam.
5. **`prefers-reduced-motion`** respeitado em 209 de 223 componentes.
