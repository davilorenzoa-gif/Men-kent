# Aula 6 · 60fps

**Em uma frase:** um quadro tem 16,6 ms, e no celular metade disso é seu; quem passa disso engasga.

## As 10 regras (guia de motion §2)
1. **Anime só `transform` e `opacity`** (pulam layout e pintura)
2. `will-change` só em quem anima, só durante
3. **Separar leitura de escrita:** mede no `resize`/`scroll`, guarda; no quadro, só escreve
4. **Um laço só** (`gsap.ticker` ou um `requestAnimationFrame`); nunca `setInterval` pra animar
5. `scroll` e `pointermove` **só guardam números**; quem desenha é o laço
6. `blur`, `box-shadow`, `backdrop-filter` animados são caros: no máximo 2–3 pequenos
7. Imagem no tamanho que aparece
8. Sem pin no celular
9. `prefers-reduced-motion` respeitado
10. Medir: DevTools Performance, "Paint flashing", `?fps` no celular real

## Os bugs que já custaram caro (`gudev/05`)
- **Laço que nasce duas vezes:** IntersectionObserver que chama `requestAnimationFrame(laco)` toda vez que fica visível cria um 2º laço, os dois dividem o tempo e tudo congela. Guardar `rodando`.
- **`dt` negativo:** o 1º quadro pode vir antes do `performance.now()` guardado. Sempre `clamp(dt, 0, máx)`.
- **Suavização com o `dt` limitado da física** chega atrasada em aparelho lento: câmera e opacidade usam o tempo real (até 0,25 s).
- **Duas animações de opacidade no mesmo elemento se anulam:** entrada com `opacity`, sumiço com `filter: opacity(var(--vis))` (Lume).
- **`backdrop-filter` em card por cima de canvas que redesenha** repinta a cada quadro: card sólido.
- **GSAP + `transform` no CSS:** o GSAP lê o transform do CSS e **soma** ao `xPercent`/`yPercent` (Jimmy Neutron, King Lanches): o elemento nunca chega. Posição inicial no `gsap.set`, nunca no CSS; se o CSS precisa esconder antes do JS, zerar no set: `gsap.set(el, { y: 0, yPercent: 110 })`.
- **Linha com DrawSVG por comprimento desalinha** do ponto "agora" quando o tempo não é proporcional ao comprimento (curva da CURVA): montar o `d` até o tempo `t` a cada atualização.
- **Reveal com `clip-path` no próprio elemento nunca dispara:** o IntersectionObserver conta o recorte. Recortar um filho ou usar cortina `::after`.

## Custo só onde aparece
Efeito fora da tela ou com a aba escondida **para de desenhar**. WebGL dorme pelo IntersectionObserver.

## Teste no container
Aqui o CDN não abre: servir a biblioteca local com `page.route` (`npm pack` dá o mesmo arquivo, mesmo SRI). WebGL por software é lento: esperar o resultado (`waitForFunction`), não tempo fixo.
