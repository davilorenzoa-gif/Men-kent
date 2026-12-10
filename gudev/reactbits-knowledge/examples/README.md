# Exemplos: kit de movimento e Lab

Tudo aqui é **código da GuDev, escrito do zero** a partir do estudo do React Bits. Pode ir pra site de cliente.

## `lab/`: GUDEV — Interactive Experience Lab

Demo funcionando dos efeitos do kit numa página só, com painel que liga e desliga cada efeito e chave de "reduzir movimento".

- `lab/index.html`: versão de trabalho (carrega `../kit/gudev-motion-kit.js` e `fonts/roboto-flex.woff2`). Abrir por servidor (`python3 -m http.server` na pasta `examples/`), porque `file://` bloqueia a fonte.
- `lab/lab-arquivo-unico.html`: tudo embutido (~490 KB), abre direto no celular. Depois de mexer no Lab ou no kit: `python3 gudev/reactbits-knowledge/examples/lab/embutir.py`.

Seções: topo com véu WebGL + palavra que troca, tipografia por pressão, manifesto que acende na rolagem, moldura que vira tela cheia com texto que decodifica e odômetro, 5 cartões com inclinação + holofote (receitas por nicho), microinterações (segurar pra enviar, faísca, chave com mola, máquina de escrever), faixa na velocidade da rolagem, tabela de componentes e CTA do WhatsApp.

QA de 10/12/2026: 390/768/1024/1440 sem erro de console e sem rolagem lateral; segurar, faísca, contador, chave, painel (foco vai pro fechar, Esc fecha, liga/desliga) testados; com reduzir movimento tudo aparece no estado final; no toque a mira e o ímã não ligam. FPS não medido (Chromium sem GPU aqui).

## `kit/gudev-motion-kit.js`

JS puro, zero dependência, ~33 KB sem minificar. Expõe `window.GD`.

### Infraestrutura

| Função | O que faz |
|---|---|
| `GD.reduced`, `GD.fine` | Reduzir movimento (sistema ou classe `gd-reduce` no `<html>`) e ponteiro fino |
| `GD.set(nome, bool)`, `GD.on(nome)`, `GD.watch(nome, fn)` | Liga/desliga um efeito (põe `gd-off-<nome>` no `<html>`) |
| `GD.loop(tick)` | Laço que dorme: `tick(dt, agora)` devolve `true` enquanto mexe; `.wake()` acorda |
| `GD.spring(s, alvo, dt, tempo, zeta)` | Mola por tempo (`s = {x, v}`), devolve se ainda mexe |
| `GD.inView(el, cb, opts)` | IntersectionObserver simplificado |
| `GD.split(el, 'chars'\|'words')` | Quebra em `.gd-w` / `.gd-c` / `.gd-p` com `--i`, mantém `aria-label` |

### Efeitos

| Função | Ideia no React Bits | HTML/CSS que espera |
|---|---|---|
| `GD.reveal(raiz)` | SplitText, BlurText, AnimatedContent | `[data-reveal="chars|words|bloco"]`, ganha `.is-in` |
| `GD.decrypt(el, {duracao})` | DecryptedText | texto normal |
| `GD.rotate(el, palavras, {intervalo})` | RotatingText | CSS de `.gd-rot`, `.gd-rot-w.is-enter/.is-leave` |
| `GD.type(el, frases)` | TextType | `.gd-caret` |
| `GD.pressure(el, {raio, eixos})` | TextPressure | fonte variável com wght/wdth/slnt; ajusta o tamanho à largura do pai |
| `GD.scrollWords(el)` | ScrollReveal | nada (mexe em opacity/transform de cada palavra) |
| `GD.counter(el)` | CountUp (como odômetro) | `data-count="223"`, CSS de `.gd-odo` e `.gd-odo-fita` |
| `GD.magnet(el, {raio, forca})` | Magnet | opcional `[data-magnet-inner]` (anda 35% junto) |
| `GD.tilt(el, {max})` | TiltedCard + SpotlightCard | usa `--rx --ry --mx --my --luz` |
| `GD.targetCursor({seletor})` | TargetCursor | alvos com `[data-alvo]`; CSS de `.gd-mira` |
| `GD.clickSpark(raiz, {cor, n, raio})` | ClickSpark | nada |
| `GD.marquee(el, {vel})` | ScrollVelocity, LogoLoop | `.gd-marquee-trilho` dentro |
| `GD.scrollExpand(secao)` | ScrollExpand | `.gd-expand-quadro` sticky; usa `--p` |
| `GD.hold(btn, {ms, feito})` | (micro) HoldToConfirm | `--fill`, `[data-hold-label]`, `data-done` |
| `GD.squish(btn, aoMudar)` | (micro) chave elástica | `role="switch"`, `.gd-sw-pol`, `--curso` |
| `GD.veil(canvas, {cores, fundo, velocidade})` | Aurora, DarkVeil | canvas; sem WebGL2 ganha `.gd-sem-webgl` |

O CSS de cada um está no `lab/index.html` (procure pelo nome da classe). Pra usar num site da GuDev: colar o kit inteiro (ou só as funções usadas + infraestrutura) dentro do HTML único, ajustar as cores da marca e testar.

## Outros exemplos no repo

- `gudev/efeitos/ferrofluido-ima.html`: 1º teste (09/12/2026), Ferrofluid reescrito em WebGL2 puro: o nome do lead nasce em espinhos de fluido magnético.
- `gudev/efeitos/react-bits-convertidos.html`: conversões antigas da skill `motion-gudev`.
