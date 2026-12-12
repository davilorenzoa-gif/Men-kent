# Aula 4 · Storytelling por rolagem

**Em uma frase:** a rolagem vira um progresso de 0 a 1, e o processo do negócio acontece nesse intervalo, indo e voltando com o dedo.

## A estrutura padrão (sem pin)
Seção alta + palco preso + timeline pausada dirigida pelo progresso:
```html
<section class="torra" style="height:320vh">
  <div class="palco" style="position:sticky;top:0;height:100svh">…</div>
</section>
```
```js
const tl = gsap.timeline({ paused: true });
// … cada capítulo num trecho: tl.to(..., i * 1.4)
ScrollTrigger.create({ trigger: '.torra', start: 'top top', end: 'bottom bottom',
  scrub: 0.6, animation: tl });
```
- **Pin do GSAP no celular: não.** A barra do navegador muda a altura e o pin pula. `sticky` resolve.
- **Uma timeline, um ScrollTrigger.** Nada de um trigger por capítulo brigando.
- `scrub: 0.6` (não `true`): atraso macio atrás do dedo.
- Valores em função (`x: () => …`) + `invalidateOnRefresh: true` pra recalcular no resize.

## Ida e volta
Rolar pra cima **desfaz**. É o que separa storytelling de "animação que roda uma vez" (MotionSites: as "batidas" ligam e desligam por estado).

## Troca de conteúdo pela rolagem (`gudev/03`, Técnica)
- Uma fonte de progresso só
- **Folga de ~8%** perto da troca (senão fica trocando sem parar quando a pessoa para no meio)
- Uma animação por vez, em fila
- Recalcular só quando a **largura** muda (a barra do celular muda a altura o tempo todo)

## Padrões que já funcionaram
| Padrão | Onde |
|---|---|
| Processo no tempo (torra, forja) | CURVA, Fio |
| Vídeo/quadros pela rolagem, estilo Apple | Pingado (96 quadros), Vértice |
| Objeto-herói preso mudando de pose por seção | ORBIT, lab MotionSites |
| Vista explodida que abre e remonta | ORBIT, Âncora |
| Estrada/jornada na página | VEREDA |
| Câmera que dá zoom numa foto (`scale + x + y`) | guia de motion §4 (limite ~2,4x da foto) |

Vídeo por rolagem (MotionSites, Pancake): guardar os quadros e misturar o seguinte com alfa fracionário, assim não dá degrau.

## Parallax
3 camadas em velocidades diferentes (fundo lento, objeto 1x, chão 1,25x/1,6x). A diferença de velocidade é que cria profundidade. Movimento coerente: roda gira exatamente `distância ÷ raio`, senão "patina".

## Cuidado
- Seção alta onde nada acontece parece "travado": encurte.
- Scroll hijacking é modismo e mata acessibilidade (`gudev/17` §10).
- Em saúde: parallax de no máximo 28 px, só com mouse (Renan 4.0).
