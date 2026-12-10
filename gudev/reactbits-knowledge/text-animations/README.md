# Animações de texto (33 componentes)

Curadoria da GuDev sobre a categoria **Text Animations** do React Bits. Cada ficha vem da leitura do código real (variante JS+CSS, 09/12/2026). Lista completa e props: `../COMPONENT-INDEX.md`. Implementação nossa em JS puro: `../examples/kit/gudev-motion-kit.js`, rodando no Lab (`../examples/lab/`).

**Regra de ouro da tipografia animada:** o texto tem que ser legível **antes** de qualquer animação terminar. A animação acompanha a leitura, nunca a atrasa. Manchete anima uma vez; texto corrido não anima letra por letra.

## Fichas dos principais

### SplitText: manchete que entra por letra ou palavra
- **Como funciona:** usa o plugin `SplitText` do GSAP pra quebrar o texto em chars/words/lines; `ScrollTrigger` dispara uma timeline com `stagger`. Tem `mask` (cada linha num recorte, a letra sobe "de dentro"), efeitos prontos (`effect='rise'` etc.), espera as fontes carregarem (`fontsAreLoaded`) antes de medir.
- **Props-chave:** `splitType` (chars/words/lines), `delay` (ms entre peças), `duration`, `ease`, `from`/`to`, `staggerFrom`, `mask`, `trigger='view'`, `threshold`, `rootMargin`.
- **Deps:** gsap, @gsap/react. **Custo:** baixo. **Celular:** bom (o hover opcional não roda no toque).
- **Usar em:** manchete do topo, título de seção. **Não usar** em parágrafo.
- **GuDev em JS puro:** `GD.split(el,'chars')` + classe `is-in` no IntersectionObserver; CSS com `transition-delay: calc(var(--i) * 28ms)` e `overflow:hidden` na linha (máscara). Sem GSAP: 40 linhas.
- **Combina com:** BlurText na linha de apoio, fundo calmo (Aurora/Silk), CTA com Magnet.

### BlurText: revelação em foco
- **Como funciona:** Motion (framer) anima `filter: blur()` + opacidade + deslocamento por palavra, com "ranks" (ordem de chegada calculada por `staggerFrom`). Dispara no `IntersectionObserver`.
- **Props:** `animateBy` (words/letters), `direction`, `delay`, `stepDuration=0.35`, `blur=10`, `distance=50`, `staggerFrom`.
- **Deps:** motion. **Custo:** baixo, **mas** `filter: blur` em muitas palavras pesa no celular fraco: limitar a ~12 palavras.
- **Usar em:** subtítulo, frase de efeito, médico/luxo (é a entrada mais discreta que existe).

### TextPressure: letras que engordam e alargam perto do dedo
- **Como funciona (lido no código):** cada letra é um `<span>`; a cada quadro mede a distância do cursor ao centro da letra e vira `pressure` 0..1. Mapeia direto pros **eixos da fonte variável**: `wdth = 5 + 200·p`, `wght = 100 + 900·p`, `ital = p`. Junta influências com "soma de tela" `1-(1-a)(1-b)` (cursor + onda ociosa + anel do clique). Só escreve no estilo se o valor mudou (cache por letra) e **dorme** quando nada mexe.
- **Exige fonte variável com eixo de largura** (o padrão é Roboto Flex do Google Fonts). Sem `wdth`, só o peso muda.
- **Props:** `width`, `weight`, `italic`, `alpha`, `flex`, `stroke`, `radius=0.5`, `smoothing`, `idle` (none/wave/pulse), `clickRipple`, `minFontSize`.
- **Custo:** baixo. **Celular:** trata `touchmove`. **WOW forte pra nome de marca** (academia, barbearia, estúdio, tecnologia).
- **GuDev:** Roboto Flex vem do npm `@fontsource-variable/roboto-flex` (OFL, embutível). Implementado no Lab (`GD.pressure`).

### ScrollReveal / ScrollFloat: frase que acende conforme rola
- **ScrollReveal:** quebra em palavras, e o `ScrollTrigger` em `scrub` leva cada palavra de `baseOpacity=0.1` + blur + rotação até nítida. Modo `scrub` (preso à rolagem) ou `once`.
- **ScrollFloat:** letras sobem com "esticão" (`stretch=2.3`, `ease='back.inOut(2)'`) entre `scrollStart` e `scrollEnd`.
- **Usar em:** manifesto da marca, "quem somos" em uma frase grande. Ótimo pra institucional e luxo.
- **GuDev em JS puro:** progresso da seção (`getBoundingClientRect`) → cada palavra recebe opacidade pela posição. Sem GSAP. No Lab (`GD.scrollWords`).

### DecryptedText / Shuffle / ScrambledText: o texto "decodifica"
- **DecryptedText:** cicla caracteres aleatórios até assentar; `sequential`, `revealDirection`, `animateOn` (hover/view/click), `effect='scramble'`. Mede a largura de cada glifo (`glyphWidths`) pra o texto **não pular de largura** durante a troca (detalhe que separa o profissional do amador).
- **Shuffle:** GSAP `SplitText` + `Flip`: as letras deslizam numa fita vertical antes de parar. Mais "slot machine".
- **ScrambledText:** só embaralha **as letras perto do cursor** (raio + rastro), com explosão no clique.
- **Usar em:** tecnologia, automotivo (ficha técnica), números. **Não** em médico.

### RotatingText: palavra que troca numa frase fixa
- "Sites que [vendem / encantam / convertem]". `AnimatePresence` do Motion com entrada/saída por letra, `rotationInterval=2000`, `staggerFrom`, `effect='slide'`.
- **Acessibilidade:** a frase inteira tem que existir pro leitor de tela (`aria-label` com todas as opções ou só a 1ª). Pausar quando fora da tela.
- **GuDev:** `GD.rotate(el, palavras)` no Lab, com largura animada pra a frase não pular.

### TextType: máquina de escrever
- GSAP `delayedCall` por caractere, `typingSpeed`, `deletingSpeed`, `deleteMode`, `pauseDuration`, cursor com `cursorGlide`, e **erros de digitação simulados** (`typoFor`) pra parecer humano.
- **Usar em:** busca simulada, conversa de WhatsApp, terminal. Já temos o "WhatsApp que se escreve" em `sites/gudev`.

### GradientText / ShinyText: brilho dentro da letra
- **GradientText:** gradiente animado com `background-clip:text` (linear, malha, cônico), `followPointer`. **Regra GuDev:** gradiente só se vier das cores da marca.
- **ShinyText:** faixa de luz que passa (em Canvas 2D). Ótimo em **uma** palavra de preço/selo, nunca em parágrafo.

### Outros que valem conhecer
| Componente | Ideia | Melhor uso GuDev |
|---|---|---|
| **MaskedHeading** | Foto/vídeo aparecendo **dentro** das letras, revelado palavra por palavra, com parallax | Restaurante (comida dentro do nome), automotivo |
| **StrokeText** | Contorno da letra se desenha e depois enche | Assinatura, abertura de marca |
| **SplitFlapText** | Painel de aeroporto que bate letra por letra (CSS puro, 3D) | Horários, "aberto agora", pizzaria/padaria |
| **CountUp** | Número que sobe ou rola como odômetro (`mode='count'` ou rolo) | Anos de casa, clientes (só número real) |
| **DepthText** | Texto extrudado em camadas (34 cópias) com parallax | Título de seção 3D barato, sem WebGL |
| **VariableProximity** | Peso da fonte variável muda com a distância (como o Pressure, mais sutil) | Menu, lista de serviços |
| **WarpText** | Texto entortado por lente WebGL (ogl) | Experiência, não site comercial |
| **CurvedLoop / TextLoop** | Faixa de texto correndo numa curva SVG, arrastável | Divisor de seção, selo |
| **ScrollVelocity** | Faixa que acelera e entorta com a velocidade da rolagem | Já usamos a ideia (Vereda); divisores |
| **CircularText** | Texto em círculo girando | Selo "desde 1989", botão "role" |
| **FallingText** | Palavras caem com física (matter-js) e dá pra jogar | Easter egg, 404 |
| **ParticleText** | Texto montado por partículas | Abertura curta |
| **TrueFocus** | Foco passeando entre palavras com colchetes | Slogan de 3 palavras |
| **GlitchText / FuzzyText / ASCIIText / TechText / EchoText / FoldText / TextCursor** | Glitch, vibração, ASCII, tracejado vetorial, eco, dobra de papel, rastro de texto | Nichos específicos (games, tech, criativo). Usar com moderação |

## Receitas de manchete cinematográfica (testadas no Lab)
1. **Entrada em máscara + foco:** linha 1 por letra subindo de dentro da máscara (SplitText `mask`), linha 2 em BlurText 200 ms depois. Tempo total ≤ 1,2 s.
2. **Frase fixa + palavra que troca:** RotatingText na palavra final, intervalo 2,2 s, só depois que a entrada terminou.
3. **Nome da marca vivo:** TextPressure no nome (fonte variável), parado em "onda" quando ninguém mexe (`idle='wave'`), reage ao dedo.
4. **Manifesto na rolagem:** ScrollReveal com palavras-chave na cor da marca (`highlightColor`).
5. **Número que pesa:** CountUp em odômetro quando entra na tela (só dado real).

## Erros a evitar (vistos no código e na prática)
- Medir o texto antes da fonte carregar → quebra de linha errada. Esperar `document.fonts.ready` (o SplitText faz isso).
- Trocar caracteres com fonte proporcional → texto pulando. Reservar largura (como o DecryptedText) ou usar `font-variant-numeric: tabular-nums` em números.
- Quebrar em letras sem `aria-label` no pai → leitor de tela soletra. Sempre `aria-label` no elemento e `aria-hidden` nas letras.
- Animar texto corrido letra por letra → ilegível e pesado.
