# Microinterações (35 componentes + 201 sons)

Categoria **Micro**: botões, toggles, sliders, loaders, feedback. É a categoria **mais nova** e a mais "Apple": quase tudo em Motion (molas). Fichas pelo código (09/12/2026).

## Princípios que o código mostra
1. **Mola, não duração.** Quase todos usam `animate()`/`useSpring` do Motion: a resposta parece física, e interromper no meio não "pula".
2. **Estado antes, enfeite depois.** O rótulo muda (crossfade de 200 ms) e só então vem o detalhe (sino toca, tick se desenha).
3. **Exagero proporcional à velocidade.** SquishSwitch estica com a velocidade do arraste; WakeSlider levanta "esteira" conforme a pressa.
4. **Tudo tem teclado** (`KeyDown`) e foco visível.

## Fichas

| Componente | O que faz | Onde usar na GuDev |
|---|---|---|
| **HoldButton** | Segurar pra confirmar: líquido sobe enquanto pressiona, volta se soltar (CSS/DOM) | "Segure pra confirmar o pedido", cancelar algo. **No Lab** |
| **SquishSwitch** | Botão liga/desliga que estica com a velocidade e amassa no fim | Entrega/retirada, modo escuro. **No Lab** |
| **SlideCommit** | Deslizar pra confirmar, gira enquanto roda, vira pílula de "feito" | Enviar pedido no celular |
| **SlingButton** | Botão de enviar que você puxa como estilingue | Easter egg, envio divertido |
| **FuseButton** | "Feito" com um pavio queimando que permite desfazer | Ações destrutivas com desfazer |
| **PulseHeart** | Curtir que contrai, troca de cor e pulsa com o contador | Favoritar prato/produto |
| **PeekRating** | Estrelas que sobem em onda até o cursor e estalam no clique | Formulário de avaliação **do cliente final** |
| **SpringCheck** | Uma mola só enche a caixa, desenha o tick e risca o texto | Lista de "o que levar" (Renan), checklist |
| **JellyRadio** | O chip escolhido incha e empurra os vizinhos | Escolher tamanho (300/500 ml) |
| **RubberSegment** | Controle segmentado com polegar de borracha | Cardápio Dia/Noite, Mensal/Anual |
| **ScrubField** | Número que você arrasta pra mudar | Quantidade no carrinho |
| **CometDial** | Disco com anel de marcas e cometa | Escolher horário, temperatura |
| **SloshGauge** | Tanque cujo líquido acompanha o valor, balança e espirra | Meta, nível (açaí enchendo!) |
| **WakeSlider** | Slider de barras finas sem polegar | Simulador de parcela |
| **ElasticSlider** (em Components) | Slider que cresce e estica como borracha nas pontas | Volume, orçamento |
| **BellToggle** | "Avise-me" que toca o sino | Lista de espera, promoção |
| **GlideSelect** | Select cujo menu sai do canto e o destaque desliza | Formulários |
| **CodeSlots** | Código de verificação com dígitos que caem no lugar, colar e SMS | Login (raro em site local) |
| **SwipeRow / SwipeToast** | Linha que desliza pra ações; aviso que some arrastando com pavio do tempo | Carrinho no celular |
| **TearTicket** | Ingresso cujo canhoto rasga fibra por fibra | **Cupom/voucher** de promoção (Black Friday!) |
| **Shredder** | Fragmentadora que corta itens em tiras | Easter egg |
| **PaperCrumple** | Foto que amassa em 3D (three.js) | Experiência |
| **FlipCard** | Cartão de 2 faces que vira no clique/arraste | Mito ou verdade (Renan), frente/verso do produto |
| **DodgeField** | O filho foge do cursor até "ceder" | Brincadeira; nunca no CTA |
| **FlyingButton** | Botão que liga os propulsores e decola numa fumaça WebGL | Lançamento; pesado |
| **StatusMark / LatticeLoader / ThoughtLine / CallChip / PromptBar / VoicePill / RefineFrame / BranchedMenu / WarmTooltip** | Estados de carregamento/IA, menu ramificado, tooltip "aquecido" | Painéis e apps (glassy-dashboard) |

## Loaders e estados
- **StatusMark:** anel parado → arco de progresso → check (morph SVG). Usar em "enviando pro WhatsApp".
- **LatticeLoader:** grade de células acendendo em onda + cronômetro.
- **Regra GuDev:** site comercial quase nunca precisa de loader. Se precisar, < 1 s e com o conteúdo aparecendo por baixo (nunca tela de carregamento na abertura).

## Sons de interface (201 componentes `Sound*`)
- Descoberta da pesquisa: o registro tem **201 sons curtos** (Chime, Swish, Thock, Coin, Pop, Seal, Stamp, Shutter, Zap...), cada um com variante JS e TS, mais o `SoundEngine` que os toca.
- **Regra GuDev:** som **nunca** liga sozinho; só depois do 1º toque do usuário e sempre com botão de mudo (padrão da Dioptria e da Vereda). Já sintetizamos sons com Web Audio nos nossos sites; os nomes do catálogo servem de **paleta de referência** (ex.: "Coin" no pedido confirmado, "Stamp" no carimbo, "Shutter" na foto).
- Antes de usar um som do React Bits num site, ler o código (`npx -y shadcn@latest view @react-bits/SoundChime-JS`) pra ver se é síntese ou áudio embutido e o peso.

## Checklist de microinteração GuDev
- [ ] Resposta visual em **menos de 100 ms** no toque (`:active` ou `pointerdown`, não esperar o `click`).
- [ ] Área de toque ≥ 44 × 44 px.
- [ ] Estado de foco visível (`:focus-visible`).
- [ ] Funciona com teclado (Enter/Espaço, setas em sliders).
- [ ] Com `prefers-reduced-motion`: troca de estado instantânea, sem mola.
- [ ] Texto do estado muda junto (leitor de tela): `aria-pressed`, `aria-checked`, `aria-live` no resultado.
