# Originkit (originkit.dev): referência de efeitos

Estudado em 23/10/2026 a partir do vídeo do Davi (aba "Originkit — Free Animated…" aberta ao lado do site da Sorvetes Alegres).

## O que é
- Biblioteca de **componentes animados** prontos: 704 componentes + 92 seções (hero, preços, FAQ, rodapé…) + 23 templates.
- O código vem em **React/TypeScript** (Next.js, Vite ou Framer; estilo em CSS, Tailwind ou CSS Modules). **Não vem em HTML puro.**
- Cada componente tem: vídeo de prévia, editor de variáveis (cores, tempo, intensidade) e um "AI Editor" que muda os valores por texto.
- Também tem servidor MCP (`mcp.originkit.dev`) pra IA puxar o código direto (precisa de chave grátis em Settings → API Integration).

## Preço e limites
- **Grátis:** 501 dos 796 itens. Copiar tem limite diário (o plugin oficial fala em 10 cópias/dia por chave, somando site e MCP).
- **Pro:** US$ 8/mês ou US$ 49/ano. Libera os pagos (295 itens) e mais cópias.
- **Ultimate:** sem limite diário + templates completos.
- Raspar o catálogo em massa ou dividir conta é contra os termos (pode suspender).
- **Recomendação:** ficar no grátis. Pro só vale se um efeito pago for o WOW de um cliente fechado.

## Licença (o que importa pra GuDev)
- **Site de cliente usando os componentes: liberado.** Está literalmente nos exemplos deles ("Client website using 12 Originkit components → Yes").
- **Proibido sem parceria:** vender template/kit/starter que contenha os componentes, ou entregar o componente como produto reutilizável.
  - Ou seja: nunca transformar um efeito deles num "modelo GuDev" que a gente revende ou repassa como arquivo pra outros.
- Algumas peças dependem de bibliotecas de terceiros (Three.js etc.) com licença própria. Fontes e imagens das prévias **não** vêm licenciadas.
- O que a gente modificar é nosso; o desenho original continua sendo deles.

## Como usar no nosso padrão (um HTML só, sem React)
1. Ver a prévia no site e escolher **um** efeito por WOW. Conferir que não repete os WOWs já usados (`03-PADRAO-DE-SITE.md`).
2. Copiar o código (versão **CSS**, sem Tailwind, fica mais fácil de converter).
3. Reescrever em HTML/CSS/JS puro, igual fazemos com o 21st.dev: `useEffect` vira código no `DOMContentLoaded`, `useRef` vira `querySelector`, props viram variáveis no topo do script.
4. Se usar Three.js ou outra lib: CDN com versão fixa + SRI, como manda a seção de Segurança. Lib desconhecida = não usa.
5. Testar no celular de verdade. Muitos efeitos são **WebGL/canvas pesados**: no celular, versão leve ou imagem parada. Com "reduzir movimento", trocar por um fade curto.
6. Comida nunca em 3D feito em código (regra do padrão). Os efeitos 3D servem pra fundo, logo, ícone, nunca pro produto.

## Catálogo por categoria (total / grátis)
| Categoria | Total | Grátis | Pra que serve na GuDev |
|---|---|---|---|
| background-animation | 253 | 177 | Fundo de hero. Usar com moderação (é o que mais dá "cara de IA"). |
| interactive-elements | 118 | 78 | Objetos 3D/partículas que reagem ao mouse. Raramente combina com comércio local. |
| text | 83 | 47 | Títulos animados. **Bom custo-benefício.** |
| animation | 78 | 59 | Animações soltas variadas. |
| hero (seção) | 71 | 30 | Inspiração de composição de topo. |
| image-gallery | 46 | 13 | Galerias e carrosséis. **Ótimo pra fotos do cliente.** |
| image | 43 | 27 | Efeitos em foto (revelar, lupa, antes/depois). **Ótimo.** |
| loader | 28 | 26 | Tela de carregamento. Evitar: atrasa o cliente de ver o site. |
| cursor | 23 | 5 | Efeito de cursor. Só no computador, e não existe no celular. |
| button | 21 | 13 | Botões. Dá pra usar no "Pedir pelo WhatsApp". |
| games | 7 | 5 | Minijogos (Snake, Tetris, Flap…). |
| border | 4 | 4 | Bordas brilhando/elétricas. |
| features/pricing/cta/footer/faq/contact/stats/testimonials | 21 | 17 | Seções prontas. Só inspiração de layout. |

## Grátis que mais combinam com comércio local
- **Fotos:** Compare Slider (antes/depois em salão, barbearia, reforma), Image Reveal, Dry Brush Reveal, Hover Image Reveal, Zoom Grid, Image Spotlight.
- **Galeria:** Deck Carousel, Round Carousel, Flip Gallery, Magazine Flip (cardápio que vira página), Cursor Image Gallery, Floating Gallery.
- **Títulos:** Mask Text Reveal, Stagger Text Rise, Letter Drop, Rolling Letters, Text Colour Sweep, Weight Hover, Embroidery (ateliê/costura).
- **Botões:** Slide Fill Button, Arrow Reveal Button, Tactile Button, Label Slide Button.
- **Interativo (3º WOW):** um minijogo curto com cupom real do cliente pode render um WOW diferente de tudo que já fizemos, mas só com promoção que o cliente confirmou (nunca inventar desconto).

Ideias de nicho (usar só se o cliente combinar):
- Cafeteria/chá: Ink Plume ou Smokey Shader de leve no topo, como vapor.
- Floricultura/estética: Moonlit Petals, Leaf Fall, Blooming Flower.
- Sorveteria/açaí: Bubble Stream, Prism Bubbles. Antes, conferir que não repete o WOW de ondas do Açaí Happy.

## Cuidados
- Tudo lá é feito pra parecer "site de startup gringa". Passar pelo **filtro anti-"cara de IA"**: se ficaria igual pra qualquer negócio, não usa.
- Um efeito do Originkit é **um** WOW. O resto do site continua calmo.
- Os nomes de componentes com número ("Cloud Sky 3", "Hero 24") são variações. Olhar todas antes de escolher.
- Código de componente pago não se copia sem plano, nem por outros meios.

## Atualização 02/12/2026 (acesso pelo Claude)
- O site `originkit.dev` é bloqueado na rede daqui. O que funciona: **`https://mcp.originkit.dev/v1/registry`** (catálogo público, sem chave, sem gastar cota). Hoje: **1023 itens** (931 componentes + 92 seções; 316 fundos, 146 interativos, 95 textos, 62 galerias, 44 efeitos em foto, 8 jogos). O catálogo não diz quais são grátis.
- **Código de um componente:** `GET https://mcp.originkit.dev/v1/components/<nome>?styling=css` com `Authorization: Bearer <chave>`. A chave (grátis) sai em Originkit → Profile → API Keys e fica salva como segredo de rede do ambiente pra `mcp.originkit.dev` (nunca no repo nem no chat). Cota: **3 componentes/dia no grátis** (a API respondeu isso em 02/12; Pro dá 25/dia), somando site, CLI e MCP. Conferir a chave com `GET /v1/me` (não gasta cota).
- CLI oficial: `npx originkit add <nome>` (é pra projeto React; pro nosso HTML único, melhor pegar pelo endpoint e converter).
- **Funcionando desde 02/12** (2ª tentativa da chave). Teste: `wax-seal` veio em React (`.jsx`, 54 KB, usa Three.js; pede Tailwind v4). Tem que converter pro HTML único.
- **O repositório é público:** nunca subir o código original do Originkit aqui (seria redistribuir). Só a versão convertida, dentro do site do cliente. Precisou de novo, puxa de novo (gasta 1 da cota).

### Novos que valem pra comércio local (escolhidos pelo catálogo de 02/12)
| Nome | O que faz | Pra quem |
|---|---|---|
| `wax-seal` | Lacre de cera derrete, assenta e carimba o logo | Confeitaria, doceria, cartório, ateliê, vinho (WOW de abertura com o logo real) |
| `liquid-burn-reveal` | Cursor queima a foto com borda em brasa e mostra a 2ª | Hamburgueria, pizzaria, churrasco (King Lanches, Oliveira) |
| `sticker-peel` / `draggablesticker` | Foto vira adesivo que descola e dobra | Lanchonete, marca jovem (Eduburger's já usa adesivo: não repetir no mesmo cliente) |
| `compare-slider` | Antes/depois arrastando | Barbearia, estética, oficina, reforma, pintura |
| `image-magnifier` / `blur-reveal` | Lupa ou lente nítida sobre a foto | Joalheria, relojoaria, tecido, detalhe de produto |
| `dry-brush-reveal` | Pincel seco pinta a 2ª foto | Pintura, decoração, salão |
| `poster-page-curl` | Cartaz que descola da pilha | Evento, gráfica, cardápio do dia |
| `image-flipper` | Painel split-flap que troca as fotos | Cardápio, horários, rodoviária/viagem |
| `stack-tower` / `slice-blade` | Minijogo de empilhar / cortar o título | 3º WOW com cupom real confirmado pelo cliente |
| `money-rain` | Notas caindo em 3D | Só vídeo/post da GuDev (Black Friday, "site que vende"), nunca em site de cliente |

### O que o Davi quer do Originkit (02/12/2026)
- Reprovou o **Lacre** (efeitos soltos num site normal). Aprovou como referência o **Glimmer Vale** (`glimmer-vale`, categoria cena/fundo): WebGL2 puro, sem biblioteca, cena de tela inteira com purpurina iridescente, bloom HDR, flores desfocadas com franja de lente, grão e vinheta.
- Regra daqui pra frente: procurar no catálogo **cenas inteiras** (background-animation, interactive-elements) e fazer a cena **ser o site**: fixa no fundo, rolagem mudando a cena, conteúdo por cima. Exemplo: `sites/margarida`.
- Converter: o componente é um `useEffect` gigante; vira uma função que recebe o elemento e um objeto `live` com as props (a página muda `live` na rolagem).

## O que é grátis (02/12/2026)
- `GET /v1/registry`: os 1023 itens com nome, descrição, categoria, tags, dependências e link da prévia. Sem chave, sem cota.
- `GET /v1/me`: confere a chave, não gasta cota.
- `GET /v1/components/<nome>`: o código. **Gasta cota (3/dia no grátis).**
- Prévias (`preview.mp4` e `preview.poster`, 898 itens) ficam em `cdn.originkit.dev`, **bloqueado na rede deste ambiente**. Liberando esse host, dá pra ver o vídeo de qualquer efeito e recriar do zero sem gastar cota (como o Glass Icon e o Cosmic Orb, em `gudev/efeitos/`).

## Opções de cada componente no site (03/12/2026, gravação de tela do Davi)
O botão "Obter este componente" abre: variante (ex.: "Variante 1") e método de instalação **CLI, Código, Framer, MCP e Prompt de IA**. Segundo o Davi, em vários componentes alguma dessas opções é grátis. O **Prompt de IA** é o caminho pra recriar sem gastar cota: o Davi copia o texto + manda print ou vídeo do efeito, e o Claude faz do zero (como o Glass Icon e o Orbe cósmico).
- Daqui o Claude **não abre o originkit.dev** (bloqueado na rede do ambiente) e o CLI/API não tem rota de prompt (conferido no pacote `originkit` 0.2.27: só `/v1/registry`, `/v1/me` e `/v1/components/<nome>`). Pra abrir o site direto, liberar `originkit.dev` e `cdn.originkit.dev` no ambiente.
- Texto do prompt vale como referência; código original copiado do site continua fora do repo (público).

## Site liberado no ambiente (03/12/2026)
Liberados no ambiente "GuDev sites (fotos livres)": `originkit.dev`, `www.originkit.dev`, `cdn.originkit.dev`, `auth.originkit.dev` e `hybpyucdpsudibzbcshj.supabase.co` (sem os dois últimos a página dá "Something went wrong": é de lá que vem a prévia ao vivo e o login).
- Página de cada efeito: `https://www.originkit.dev/components/<nome>`. Abre no Playwright (SwiftShader) com a **prévia rodando** e o **painel de opções** (ex.: Cosmic Orb: Size, Galaxy, Palette 4 cores, Background, Stars, Speed, Spin, Lens on/off, Amount, Lens Color). Esse painel é a melhor referência grátis: diz quais controles o efeito tem.
- "Get this Component" mostra CLI, Code ("Copy Code"), Framer, MCP e AI Prompt. Sem login, o AI Prompt cai no mesmo texto do MCP ("use o MCP, não recrie"), então não traz descrição do efeito.
- Fluxo pra recriar sem cota: abrir a página, tirar prints/vídeo da prévia em vários momentos e com o painel mexido, e fazer do zero. O módulo da prévia que o site baixa é código deles: não copiar nem subir no repo.

## Escolher efeito sozinho pra cada site (regra desde 03/12/2026, pedido do Davi)
O Davi quer que o Claude **escolha por conta própria** os efeitos e referências que combinam com cada site. Fluxo obrigatório em todo site novo (cliente ou conceito):
1. Rodar `python3 gudev/ferramentas/originkit_sugerir.py <nicho>` (ex.: `hamburgueria`, `"pet shop"`, `joalheria`; `--nichos` lista os 38 nichos e sinônimos; `--busca "palavras em inglês"` pra ideia específica; `--leve` tira Three.js/WebGL). Ela lê o catálogo **ao vivo** (1023 itens, endpoint público, sem cota, cache em `~/.cache`) e marca o que **já temos** recriado.
2. Juntar com a curadoria abaixo e com os WOWs já usados (`03`): escolher 3 que **não repetem** e que têm motivo no negócio (o fogo da hamburgueria, o pelo do pet, a gema da joalheria). Pelo menos 1 leve no celular.
3. Abrir a prévia ao vivo de cada escolhido (`https://www.originkit.dev/components/<nome>`, Playwright com SwiftShader), estudar painel e movimento em vários quadros, e **recriar do zero** (nunca copiar o código). Comparar lado a lado com a prévia antes de mandar (lição no `05`).
4. Salvar o efeito em `gudev/efeitos/` com `CONFIG`, registrar no `03` e acrescentar no dicionário `JA_TEMOS` da ferramenta.
- Por que o catálogo não fica no repo: o repo é público e o catálogo é deles; aqui só fica a nossa curadoria.

### Curadoria por nicho (nomes do Originkit; ⚡ leve, ◆ WebGL, ▲ Three.js pesado)
- **Hamburgueria / pizzaria:** ember-mosaic ◆ (labaredas num mosaico, fundo de topo), flame ◆ (fogo que o dedo puxa), ascii-flame ⚡ (fogo em letras, leve), ember-dissolve ◆ (foto que queima com brasa na borda: antes/depois do lanche), smokytext ⚡ (título que vira fumaça), hover-image-reveal ⚡ (cardápio em lista que mostra a foto no hover). Comida real sempre em foto, nunca 3D (regra do `03`).
- **Padaria / cafeteria:** ink-plume ◆ (vapor/fumaça subindo, café), scribble-loop-nav ⚡ (menu com laço desenhado à mão), inkbleed ⚡ (tinta que escorre no título), hover-image-reveal ⚡, cookie-breeze ◆ (biscoitos 3D caindo: só se for biscoito de verdade do cliente).
- **Açaí / sorveteria / sucos:** water-button ⚡ (botão com água de verdade dentro: ótimo CTA de pedido), juiceeffect ⚡, liquid-distortion ◆ (foto que ondula como líquido), tincture-slosh ◆, fluid-image-reveal ▲. Conferir que não repete as ondas do Açaí Happy.
- **Doceria / festa / eventos:** rising-balloons ◆, gold-confetti-burst ⚡, emojiburst ⚡ (botão que solta confete/emoji), floatingicons ⚡, breathing-balloon-letter ◆ (nome em balão metalizado), fireworks ⚡.
- **Pet shop / infantil:** plush-tile ◆ (**já temos: azulejo-de-pelucia**), angora-badge ◆ e mohair-capsule ◆ (botão de pelúcia: CTA perfeito pra pet), plush-morph ◆, squish-solid ⚡ (texto que amassa), squish-cube ▲.
- **Barbearia:** xylophone-helix ◆ (hélice de lâminas cromadas, lembra o poste de barbeiro), metal-text ⚡ (título cromado), liquid-chrome ◆, chrome-blob ▲, fur-pelt ◆ (cabelo que forma redemoinho no dedo).
- **Salão / estética / clínica de beleza:** fur-pelt ◆, frost-glass-card ⚡ (foto atrás de vidro fosco, o dedo desembaça: antes/depois elegante), moonlit-petals ◆, field-soft-blurred ◆ (luz atrás de vidro canelado), prism-ring-button ⚡, compare-slider ⚡ (antes/depois).
- **Pilates / fisioterapia / clínica:** stretch-pill-toggle ◆, spring-text ⚡ (palavra que vai e volta com mola), motion-text-wave ⚡, blurcarousel ⚡, data-strings ⚡ (fios que se curvam no dedo, sensação de corpo/movimento).
- **Academia / luta:** sync-scroll ⚡ (faixa de palavras que acelera com a rolagem), triangle-type-tunnel ◆ (palavras pesadas batendo no ritmo), stammer-type-bands ⚡, neon-glow-button ⚡, word-soul-glowing ⚡.
- **Floricultura:** bloom-wave-text ⚡ (flores brotam dentro das letras: topo perfeito), blooming-flower ◆ (flor que abre no hover), petal-dome ◆, moonpetal-meadow ⚡, flower-border ▲, glimmer-vale ◆ (já usado na Margarida).
- **Joalheria / relojoaria / ótica:** single-clear-faceted ◆ (gema lapidada girando), refract-gem ▲, chisel-gem ▲, crystal-glow ⚡ (botão com brilho de cristal), cog-train ◆ (engrenagens com relação real: relojoaria), glass-icon ◆ (**já temos: icone-de-vidro**).
- **Perfumaria / cosméticos:** droplet-lens ◆ (gota de vidro que amplia o título), prisma-smoke ▲ (fumaça dentro de um bloco de vidro), morphing-glass-torus ◆, molten-rill ◆, aura-cursor ◆ (o dedo solta tinta colorida), water-button ⚡.
- **Moda / costura / ateliê:** satin-mirage ◆ e billow-silk ◆ (cetim/seda no fundo), muslin-parade ◆ (carrossel de cartões de pano que balançam), crumple-carousel ◆, cloth-study ⚡ (pano com a frase que o dedo puxa), embroidery (bordado).
- **Oficina / motos / automotivo:** metal-text ⚡, cog-train ◆ (engrenagens), xylophone-helix-02 ◆, liquid-metal ◆, metal-rosette ◆. Pra velocidade: streaks/tunnel do catálogo (`--busca "speed streaks"`).
- **Construção / pisos / imobiliária:** iso-cube-trail ◆ (campo isométrico de blocos que afunda no dedo), dynamic-grid-gallery ⚡ (grade de fotos de obra que abre no hover), repetition-hover ⚡, shadow-cast ◆ (luz e sombra de pilares), glyph-room ⚡.
- **Agência / estúdio / site da GuDev:** vector-wordmark ◆ (**já temos: wordmark-vetorial**), vector-wordmark-02/03/04, pixeldrift ⚡, spring-text ⚡, type-sequence ⚡, single-glass-keyboard ◆ (**já temos: tecla-de-vidro**).
- **Tecnologia / app / software:** ascii-planet ⚡, ascii-rain ⚡, ascii-tunnel ▲, two-reaching-hands ⚡ (as mãos da Criação em caracteres), single-glass-keyboard ◆.
- **Esotérico / tarô / astrologia:** cosmic-orb ◆ (**já temos: orbe-cosmico**), accretion-disc-02 ◆, bokeh-particle-galaxy ◆, glyph-meadow ◆, starlit-glyphfield ⚡.
- **Serve pra qualquer comércio (fotos do cliente):** compare-slider ⚡, hover-image-reveal ⚡, dynamic-grid-gallery ⚡, frost-glass-card ⚡, blurcarousel ⚡, magazine-flip (cardápio que vira página). Loader quase nunca (atrasa o cliente).

## Em vídeo (03/12/2026)
- `triangle-type-tunnel` e `appear-text` recriados do zero no vídeo `gudev/videos/mae-solteira/` (túnel em Three.js, abertura em canvas 2D). Lição: o túnel some se a câmera fica bem na ponta das paredes; deixar as paredes passarem atrás da câmera. Névoa (`THREE.Fog`) apagou tudo no SwiftShader: escurecer o fundo do túnel no 2D.
