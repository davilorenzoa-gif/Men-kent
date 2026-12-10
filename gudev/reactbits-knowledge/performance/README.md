# Desempenho, celular e acessibilidade

O que o código dos 223 componentes ensina (medido pelo `reactbits_analisar.py` em 09/12/2026) e as regras da GuDev.

## Números da biblioteca
- **Custo:** 93 baixos (DOM/CSS/GSAP/Motion), 87 médios (Canvas 2D, WebGL leve, física), 43 altos (three.js, WebGPU, shaders grandes).
- **Celular:** 156 bons, 36 pedem cuidado (GPU), 29 têm parte interativa só no mouse, 2 dependem de WebGPU (AeroShards, ShapeWaves: **não usar** em site comercial ainda).
- **Reduzir movimento:** 209 de 223 respeitam `prefers-reduced-motion`. **Pausa fora da tela:** 146.
- **Dependências:** `motion` (28), `@hugeicons/*` (28), `gsap` (18 + `@gsap/react` 2), `ogl` (10), `three` (6), `react-dom` (5), `matter-js` (2), `vgpu` (2), `@react-three/*` (1), `@use-gesture/react` (1). **132 não têm nenhuma dependência** além do React.

## 8 padrões de engenharia pra copiar (ideia, não código)
1. **Laço que dorme.** `requestAnimationFrame` só enquanto algo mexe; um contador de quadros parados (`idleFrames`) desliga o laço; o próximo evento chama `wake()`. Celular parado = 0% de CPU.
2. **Escrever no estilo só quando muda.** Guardar o último valor por elemento e comparar antes de `el.style...` (TextPressure). Evita recalcular estilo de 40 letras por quadro.
3. **Pausar fora da tela e com a aba escondida.** `IntersectionObserver` + `visibilitychange`; ao voltar, zerar o `dt` (senão a física "pula" 30 s).
4. **Limitar a densidade de pixels.** `Math.min(devicePixelRatio, 2)`; nos shaders pesados, 1,5 no celular. Um iPhone em DPR 3 desenha 9× mais pixels que DPR 1.
5. **Molas calibradas pelo tempo.** `ω = 4,6 / tempo_desejado`, amortecimento 0,6–0,7. A animação chega no tempo certo mesmo se o alvo muda no meio (TargetCursor).
6. **Integrar com passos fixos.** Física em sub-passos de ~8 ms dentro do quadro (`steps = ceil(dt / 0.008)`), com `dt` limitado a 50 ms: estável em 30, 60 ou 120 Hz.
7. **Um triângulo de tela cheia + ping-pong** pra simulação na GPU; tratar `webglcontextlost`/`restored`.
8. **Medir antes de animar texto.** Esperar `document.fonts.ready`, medir largura de glifos, reservar espaço (sem salto de layout).

## Regras GuDev (somam às do `03`)
- **Só `transform` e `opacity`** em animação de DOM. `filter: blur` só em entrada curta (≤ 12 elementos). `backdrop-filter` no máximo 1 camada no celular.
- **WebGL:** no máximo 1 contexto de tela cheia por página (o navegador derruba contextos acima de ~16, e o celular sofre muito antes).
- **Fallback sem WebGL** sempre (gradiente CSS nas mesmas cores).
- **Toque:** efeitos de "aproximar" (Magnet, cursor) desligados em `(hover: none)`. Efeitos de "arrastar/tocar" ligados.
- **`prefers-reduced-motion: reduce`**: entradas viram fade de 150 ms ou nada; fundos param num quadro bonito; nada pisca.
- **Sem bloquear a rolagem** (nada de `preventDefault` em `wheel`/`touchmove` fora de componente de arrastar). Seção presa (pin) no máximo 1,5 tela de altura.
- **Leitura primeiro:** conteúdo e CTA visíveis em menos de 1 s, mesmo que o fundo ainda esteja abrindo.

## Teste obrigatório (QA do `06` + estes)
| Teste | Como |
|---|---|
| Console limpo | Playwright, 390/768/1024/1440 |
| Reduzir movimento | `page.emulateMedia({ reducedMotion: 'reduce' })` e conferir que nada fica invisível |
| Sem WebGL | Abrir com `--disable-webgl` e ver o fallback |
| Toque | `hasTouch: true`, `isMobile: true` e tocar nos elementos interativos |
| Teclado | `Tab` por todos os botões, foco visível, Enter/Espaço funcionam |
| Fora da tela | Rolar até o fim e conferir que o laço do fundo parou (contador de quadros) |
| Celular de verdade | O Davi abre o HTML único no celular (o WebGL daqui é por software e não mede FPS real) |
