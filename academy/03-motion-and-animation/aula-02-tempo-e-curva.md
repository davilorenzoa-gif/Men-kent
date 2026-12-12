# Aula 2 · Tempo e curva

**Em uma frase:** movimento premium é movimento **medido**: duração e curva escritas como números, não "mais ou menos".

## Tokens de duração (`gudev/reactbits-knowledge/DESIGN-SYSTEM.md`)
| Token | Valor | Uso |
|---|---|---|
| toque | 120–180 ms | feedback de clique |
| micro | 250–350 ms | chave, ícone, menu |
| entrada | 700–900 ms | bloco entrando |
| cena | 1,2–1,8 s | manchete, abertura |
| escalonado | 25–30 ms/letra, 50–60 ms/palavra, 80 ms/cartão | texto e grades |

## Curvas
- Padrão de entrada: `cubic-bezier(.2,.7,.2,1)`
- Deslocamento grande: `cubic-bezier(.16,1,.3,1)`
- `linear` só pra coisa contínua (faixa, rotação, scrub)
- Elástico (`back.out`, `elastic.out`) só onde faz sentido físico: suspensão do carro, botão que volta, comida "suculenta"

## Sai acelerando, entra freando
O método MotionSites (`gudev/16`, Cold Brew) mede isso:
- o que **sai** acelera: `x = −K·t^2,4`
- o que **entra** freia: decai exponencialmente, e a foto vem a 47% da distância do texto (camadas em velocidades diferentes = profundidade)
- **rastro** só acima de 750 px/s, com 3 cópias em opacidade 1, 1/2, 1/3 (sem `filter: blur`)

## Escreva os números no topo do código
Como no MotionSites: tempos, curvas e distâncias num bloco de constantes. Ajustar vira trocar número, e dá pra repetir o ritmo em outro site.
```js
const T = { entrada: 0.8, cena: 1.4, escalonaPalavra: 0.055 };
const EASE = { entra: 'power3.out', sai: 'power2.in' };
```

## O conteúdo nunca espera
- Texto legível em até 1 s.
- Uma transição "cinematográfica" por página no máximo (a abertura), com menos de ~2,5 s até o conteúdo (`gudev/06`).
- Loader só com progresso **real** (Prumo do NØR: conta imagens e fontes, nunca 100% antes de 1,1 s, desiste com 7 s).

## Reduzir movimento
Com `prefers-reduced-motion`: estado final parado **e bonito**, ou fade curto. Não desligar tudo e nunca esconder conteúdo. O que é conteúdo (pose ligada à rolagem) pode continuar; autoplay, rastro e Lenis saem.
