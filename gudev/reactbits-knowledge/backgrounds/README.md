# Fundos (68 componentes)

A maior categoria e a mais pesada: **quase todos são shader WebGL2 de tela cheia** (91 dos 223 componentes usam WebGL2; ogl em 10, three.js em 6, WebGPU em 2). Fichas pelo código (09/12/2026). Índice: `../COMPONENT-INDEX.md`.

## Como todos funcionam (padrão lido no código)
- **Um triângulo que cobre a tela** (`[-1,-1, 3,-1, -1,3]`), mais leve que um quadrado de 2 triângulos.
- O desenho inteiro é o **fragment shader**: ruído (simplex/value noise), FBM, paletas por cosseno, campos de distância.
- **Uniforms padrão:** `uTime`, `uResolution`, `uPointer`/`uMouse` (com suavização), `uIntro` (abertura de 1,5 a 2,4 s), cores da marca em `vec3` (até 5 paradas), `uOpacity`, modo claro/escuro.
- Limite de **devicePixelRatio** (2 no máximo), `ResizeObserver`, pausa fora da tela, `webglcontextlost` tratado, `prefers-reduced-motion` = quadro parado.
- Os pesados usam **ping-pong** (duas texturas que se alternam) pra simular: fluido (LiquidEther, SplashCursor), molas (Ferrofluid, DotGrid).

## Mapa de uso: qual fundo pra quê

| Objetivo | Melhores escolhas | Por quê |
|---|---|---|
| **Hero de site comercial** (legível acima de tudo) | **Aurora**, **SoftAurora**, **Grainient**, **DarkVeil**, **LightRays** | Movimento lento e concentrado numa área, sobra espaço calmo pro texto |
| **Fundo de landing inteira** | **Grainient**, **DotGrid** (estático + reage), **RippleGrid**, **Noise** por cima de cor sólida | Baixo contraste, não cansa na rolagem |
| **Apresentação de produto** | **LightRays** (holofote no produto), **SideRays**, **GradientBlinds** (spotlight), **LightPillar** | Luz dirigida = palco |
| **Tecnologia / SaaS** | **Particles**, **Galaxy**, **Threads**, **FloatingLines**, **GridScan**, **FaultyTerminal**, **LetterGlitch**, **Scanner** | Linguagem "dados/rede" |
| **Luxo** | **Silk**, **LiquidChrome**, **DarkVeil**, **GradientWaves**, **Iridescence**, **MoltenMetal** | Tecido, metal, satin: materiais nobres, movimento lento |
| **Automotivo** | **Hyperspeed** (estrada de luz), **Lightfall**, **LightTunnel**, **Beams**, **LiquidChrome** | Velocidade e reflexo |
| **Portfólio / criativo** | **Balatro**, **Dither**, **PixelBlast**, **HoloMosaic**, **AcidSquares**, **Topography** | Personalidade forte |
| **Experiência cinematográfica** | **Ferrofluid**, **Topography**, **GhostFibers**, **NeonGlyphs**, **LineSpiral**, **Ballpit** | A cena é o site (o nível que o Davi pediu na Margarida) |
| **Médico / saúde** | **SoftAurora** em opacidade baixa, **Grainient** claro, ou nenhum | Calma > efeito |

## Fichas dos pedidos

| Pedido | Nome real | Técnica | Custo | Nota GuDev |
|---|---|---|---|---|
| Aurora | **Aurora** / **SoftAurora** | simplex noise em faixas no topo, até 3 camadas, puxa pro cursor, abertura de 2,4 s | médio | O "fundo seguro". Recriado no Lab (`GD.veil`) com as cores da marca |
| Particles | **Particles** | campo 3D de partículas com brilho, cintilar e linhas de constelação | alto | Tech; no celular reduzir a contagem |
| Animated Grid | **DotGrid**, **RippleGrid**, **GridMotion**, **GridDistortion**, **CursorGrid**, **ShapeGrid** | DotGrid = molas por ponto; RippleGrid = grade que ondula; GridDistortion = foto que quebra em blocos sob o cursor | médio | GridDistortion é ótimo **em foto real** de restaurante/obra |
| Waves | **Waves**, **LineWaves**, **GradientWaves**, **PatternWaves**, **PlasmaWave**, **SlicedWaves** | linhas que balançam como seda e desviam do cursor | médio | LineWaves é o mais elegante |
| Hyperspeed | **Hyperspeed** | three.js: estrada noturna com rastros de farol, vira hiperespaço segurando | alto | Automotivo; 3 presets de cor; pesado, só desktop ou versão vídeo no celular |
| Threads | **Threads**, **WebThreads**, **GhostFibers** | fios que desfiam em volta do cursor | médio | Costura, moda, tecnologia |
| Beams | **Beams** | fitas brilhantes no escuro, a luz segue o cursor | médio | Automotivo noturno, luxo |
| Silk | **Silk** | dobras de cetim com brilho que vira pro cursor, ondula no clique | médio | **Luxo, perfumaria, joalheria** |
| Galaxy | **Galaxy** | voo por campo de estrelas, saltos de dobra | médio | Evento, tech |
| Plasma | **Plasma**, **PlasmaWave** | dobras de luz cetim girando | médio | Música, bar |
| Light Rays | **LightRays**, **SideRays**, **LightPillar** | raios volumétricos de qualquer borda, com névoa; o cursor guia o feixe e **projeta sombra** | médio | **Produto e igreja/evento**; muito cinematográfico e leve |
| Gradients | **Grainient**, **ColorBends** (three), **GradientBlinds**, **Iridescence** | gradiente com grão que o dedo mexe | médio | Grainient é a melhor troca pra "gradiente de IA": tem grão e textura |
| Shader / interativos | **Ferrofluid** (recriado: `gudev/efeitos/ferrofluido-ima.html`), **LiquidEther**, **MagnetLines**, **Dither**, **Lightning**, **Heatwave**, **Orb**, **Prism** | ver índice | alto | Usar como **WOW**, não como fundo de leitura |

## Regras de fundo animado (GuDev)
1. **Texto nunca em cima da parte que mexe mais.** Deixar o movimento no topo/lado e o texto na área calma, ou pôr uma camada (`linear-gradient` da cor de fundo) entre os dois.
2. **Contraste medido**: texto sobre o ponto mais claro do fundo ≥ 4.5:1.
3. **Pausar fora da tela** e quando a aba some (todos do React Bits fazem; os nossos também têm que fazer).
4. **Celular:** DPR no máximo 1,5, metade da resolução se for shader pesado, e **versão parada** (1 quadro) em `prefers-reduced-motion` e `saveData`.
5. **Fallback sem WebGL**: gradiente CSS nas mesmas cores (nunca tela preta).
6. **Um fundo por página.** Outras seções em cor sólida ou foto.
7. **Cores da marca** nos uniforms; nada de roxo/azul neon padrão (o "padrão React Bits" é `#5227FF`, `#FF9FFC`, `#B497CF`: trocar sempre, é cara de template).
