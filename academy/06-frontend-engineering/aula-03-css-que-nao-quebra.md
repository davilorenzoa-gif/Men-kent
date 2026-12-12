# Aula 3 · CSS que não quebra no celular

**Em uma frase:** meia dúzia de regras evitam 90% dos bugs de celular que já tivemos.

## O kit de abertura
```css
[hidden]{display:none!important}   /* hidden perde pra classe com display (King Lanches) */
html{overflow-x:clip}              /* SÓ no html */
img,video{max-width:100%;height:auto}
.grade{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
```

## Página mais larga que a tela
Causas reais: grid sem `minmax(0,1fr)`, `input type=date`, radio escondido com `width:100%`. Remédio: `minmax(0,1fr)` em todo grid + `html{overflow-x:clip}`.

## Sticky que some
- `overflow-x` no `html` **e** no `body` juntos: o body vira caixa de rolagem e o sticky morre (Âncora). Só no `html`.
- `overflow:hidden` também quebra sticky; `clip` não.
- **Sticky + `scroll-padding-top`:** o link do menu para a seção 68 px abaixo e o palco preso só engata no 0, cortando os controles (AUREON). Na seção presa: `scroll-margin-top: calc(var(--nav) * -1)`.
- **Nada interativo preso por cima de conteúdo tocável** no celular (Silvani Vaz).
- **Lista com rolagem própria dentro de sticky prende o dedo** (Fusca Itamar): lista inteira, sem `overflow:auto`.

## A barra do navegador do celular
Ela muda a altura da tela o tempo todo:
- `100svh` pros palcos (não `100vh`)
- Recalcular só quando a **largura** muda
- Sem pin do GSAP

## Camadas e cliques
- Carrossel 3D: com `preserve-3d`, o trilho no z=0 fica na frente dos cards de trás e rouba o clique; `z-index` não vale ali. Contêiner com `pointer-events:none`, itens com `auto`. Testar com `document.elementFromPoint`.
- Logo fixo por cima dos botões ao rolar: fundo em degradê no topo depois de 40 px.

## Máscaras e observadores
- Reveal com `clip-path` no próprio elemento nunca "entra na tela" pro IntersectionObserver. Recortar um filho.
- Acento escapando de máscara `overflow:hidden` (Mestre das Motos): esconder a frase inteira com `opacity:0`.

## Títulos e textos
`clamp()` no tamanho, `text-wrap:balance`, linhas < 80 caracteres, testar o texto que não cabe no botão em 320/360/390 (`gudev/ferramentas/testes/texto.js`).
