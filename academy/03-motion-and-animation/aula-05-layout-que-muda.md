# Aula 5 · Layout que muda

**Em uma frase:** quando algo muda de lugar de verdade (filtro, carrinho, página), animar o caminho entre o antes e o depois faz a interface parecer física.

## Flip (guia de motion §4)
```js
const estado = Flip.getState(grade.children); // 1. fotografa
filtrar();                                    // 2. muda o DOM de verdade
Flip.from(estado, { duration: .8, ease: 'expo.inOut', absolute: true }); // 3. anima a diferença
```
Usado: estoque do VEREDA que se reorganiza, filtro da biblioteca de efeitos. Ótimo em catálogo (`gudev/17` §7.4).

## Voo até o carrinho (MotionSites, `gudev/16`)
- Bézier quadrática em **1050 ms**, ponto de controle a 80% do caminho e 80 px acima
- O produto levanta 6% no começo, gira `14°·sen(πt)` e some nos últimos 10%
- O botão do carrinho amassa (1,14 × 0,84) e o contador pula

É a confirmação mais clara que existe de "adicionei". Usado no lab MotionSites e na vitrine de pinos.

## Troca de variação que cobre a tela
**Giro de acabamento** (ORBIT, `gudev/03` efeito 7): a cor nova cresce em círculo a partir do botão tocado e o nome gigante vira. **Mancha que tinge** (MotionSites): fotos alinhadas pixel a pixel e máscara em bolha com borda de senos em ~0,7 s. Serve pra sabor, cor, acabamento.

## Transição de página
- Multipágina: View Transitions nativas (`gudev/17` §6.6), com fallback.
- Página única com "página do item" (VEREDA `#carro/id`, NØR): a foto voa da lista até o topo da página nova.
- Sempre deixar o caminho direto (índice, lista) pra quem não quer o voo.

## Título que decifra (MotionSites, Soda)
Ao trocar de passo: o título some atrás de 2 barras borradas por 230 ms e se decifra da esquerda pra direita em 520 ms. Bom pra troca de passo, ruim em todo título.

## Regra de ouro
A mudança tem que ser **causada pelo usuário** (tocou, filtrou, escolheu). Layout que se mexe sozinho é distração.
