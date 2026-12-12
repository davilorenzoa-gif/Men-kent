# Aula 3 · Física e mola

**Em uma frase:** a mola é o que dá peso às coisas: ela passa do ponto e volta, e o olho lê isso como objeto de verdade.

## A mola (guia de motion §3)
Por quadro:
```
velocidade += (alvo - posição) * k   // rigidez: 0.05 mole … 0.3 dura
velocidade *= c                      // amortecimento: 0.6 rápido … 0.9 balança muito
posição    += velocidade
```
`lerp` (`pos += (alvo-pos)*0.1`) só chega; a mola **passa e volta**.

## Mola por tempo (independe do FPS)
O kit tem `GD.spring(estado, alvo, dt, tempo, zeta)`: chega em ~`tempo` s em qualquer aparelho.
| Uso | tempo | zeta |
|---|---|---|
| Ímã seguindo | 0,25 | 0,85 |
| Ímã voltando | 0,45 | 0,5 |
| Inclinação de cartão | 0,3–0,35 | 0,7 |
| Chave (estica e amassa) | 0,38 | 0,55 |
| Mira do cursor | 0,12–0,2 | 0,62 |

## Botão magnético
O botão vai 35% da distância do mouse, o texto 20% (parece flutuar dentro). Volta com `elastic.out(1,.35)`. Use `gsap.quickTo` (uma tween reaproveitada, sem criar objeto por evento). **Só com `(pointer: fine)`.** Vale no CTA principal.

## Cursor customizado
Ponto (segue na hora) + anel (com mola), `mix-blend-mode: difference`. Só em site vitrine (estética, carro, estúdio). **Em cardápio atrapalha; em saúde, nunca.** Sempre manter o foco de teclado visível.

## Inércia e arrasto
- Arrastar com inércia + trava no fim com `back.out` (moedor da CURVA): `role="slider"`, setas/Home/End.
- **Gesto que disputa com a rolagem:** só vira "girar" se passar de 12 px e for 1,6x mais horizontal que vertical (Fusca Itamar, `gudev/05`).
- Física de verdade (letras que caem e são arremessadas): matter-js com arrasto próprio, porque o `MouseConstraint` trava a rolagem (ORBIT, `gudev/03`).

## Profundidade
- Inclinação de cartão: 8–10° no máximo (mais que isso enjoa)
- `perspective` 900–1200 px, filhos com `translateZ(20–30px)`
- Holofote: radial com várias paradas, raio 200–300 px, opacidade ≤ 0,2
