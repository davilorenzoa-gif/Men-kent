# Aula 1 · Escolher a ferramenta

**Em uma frase:** começa no CSS, sobe pro GSAP quando precisa de sequência ou rolagem, e só usa WebGL quando o efeito **é** o 3D.

## A escada (`gudev/aprendizados/guia-motion-premium.md` §1)
| Ferramenta | Use quando | Não use quando |
|---|---|---|
| CSS (`transition`, `@keyframes`) | hover, foco, abrir/fechar, entrada de 1 elemento, estados | sequência longa ou amarrada à rolagem |
| CSS moderno (`animation-timeline: view()`, View Transitions, `clip-path`) | revelar e parallax leve sem JS, sempre com fallback | precisa de controle fino |
| GSAP (timeline) | várias coisas em ordem, pausar, inverter | um hover simples |
| ScrollTrigger | qualquer coisa amarrada à rolagem | efeito que não depende de rolagem |
| Flip | o layout muda de verdade e você anima do antigo pro novo | dá pra fazer só com transform |
| SplitText | texto por linha/letra com máscara | parágrafo longo |
| Canvas 2D | partículas, pó, apagar, gráfico | |
| WebGL/Three.js | objeto ou luz são o produto, ou a cena é a página | comida, foto de produto, o que 2.5D resolve |

## Regras fixas
- **Uma biblioteca de animação por site:** GSAP **ou** Motion, nunca as duas. Anime.js não entra.
- **Versão fixa + SRI**, nunca `@latest`. As versões conferidas (com hash) estão no guia de motion §1. Padrão: **GSAP 3.13.0** (todos os plugins grátis desde 2025), no `03` desde 12/12/2026. Sites antigos em 3.12.5 podem ficar como estão. **Nunca misturar plugin 3.13 com core 3.12.5.**
- **Lenis só no computador** (`pointer: fine` e largura > 900). No celular a rolagem nativa é melhor. O Renan 4.0 provou que sem Lenis também é premium.
- Antes de escrever do zero: olhar `gudev/biblioteca-efeitos/` (21 efeitos de interface), o kit `gudev/reactbits-knowledge/examples/kit/gudev-motion-kit.js` (16 efeitos) e `gudev/efeitos/`.

## Um relógio só
Lenis e ScrollTrigger com relógios separados = scrub que treme (bug nº 1 da rolagem macia):
```js
if (matchMedia('(pointer: fine)').matches && innerWidth > 900) {
  const lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
```

## Todo movimento tem motivo
Do `DESIGN-SYSTEM.md` do React Bits: guiar o olho, explicar o produto, confirmar uma ação ou dar presença à marca. Se não faz nenhum dos quatro, sai. E ninguém pode reconhecer "isso é o componente X": cor, ritmo e forma vêm do cliente.
