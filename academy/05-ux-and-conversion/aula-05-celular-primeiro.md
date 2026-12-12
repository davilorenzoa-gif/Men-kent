# Aula 5 · Celular primeiro

**Em uma frase:** o cliente do comércio local chega pelo Instagram, no 4G, com uma mão, e o site tem que funcionar assim antes de tudo.

## O polegar manda
Lei de **Fitts**: alvo grande e perto é fácil.
- Tudo que se toca: **mínimo 44×44 px**, com espaço entre um e outro.
- O botão de ação fica **embaixo** no celular, onde o polegar alcança.
- WOW interativo testado com o dedo, não só com o mouse.

## Nada preso por cima do que se toca
Silvani Vaz (`gudev/05`): a bandeja ficava `sticky` pra pessoa ver enchendo e **cobria os botões do formulário**. Reprovado pelo print.
**Regra:** no celular, nada interativo fica preso por cima de conteúdo tocável. Os controles ficam logo embaixo da prévia, num cartão só. Sticky ao lado do formulário só no computador.

## Não travar a rolagem
- Sem scroll hijacking, sem `pin` no celular (master §8).
- Seção alta e parada parece "travado". Se nada acontece por uma tela inteira, encurte.
- Duas contas de rolagem diferentes discordam quando a barra do navegador some e aparece: use uma só (Açaí Happy, `gudev/05`).
- O que muda com a rolagem e a pessoa pode não ver (preço), anima sozinho quando aparece.

## Velocidade é conversão
- Primeira tela em menos de ~2,5 s; **o texto antes do 3D** (master §7).
- Imagem no tamanho que aparece, WebP, < 300 KB quando dá, `width`/`height` no HTML.
- WebGL dorme fora da tela.
- Primeira tela **visível mesmo sem JS** (a prévia do app às vezes não roda o JS).

## Página mais larga que a tela
O bug mais comum: rolagem lateral no celular. Causas já vistas: grid sem `minmax(0,1fr)`, `input date`, radio escondido com `width:100%`. Remédio padrão: `html{overflow-x:clip}` + `minmax(0,1fr)` em todo grid.

## Movimento reduzido
Com `prefers-reduced-motion`, o site mostra o **estado final parado e legível**. O pedido tem que funcionar igual.

## Teste de verdade
390, 768, 1024 e 1440 no Playwright é o mínimo; o que não deu pra ver (FPS no celular real, iPhone, som) **se escreve** como não verificado. Ver `quality-control/`.
