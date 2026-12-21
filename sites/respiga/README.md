# RESPIGA · marcenaria de encaixe (conceito)

**Marca fictícia, feita pela GuDev em 21/12/2026** para o pedido "faz um site usando tudo que você sabe: Profitize, Tripo, web, Instagram, Pinterest". **É conceito: nunca vira case.** O WhatsApp vai para a GuDev, e o site não mostra preço nem prazo.

Prévia: `respiga-arquivo-unico.html` (1,54 MB, abre offline); no celular: https://claude.ai/artifact/TAptJoQ4Pr8iAQuBCCqMUW. A direção completa (referências medidas, tokens e WOWs) está em `DIRECAO.md`.

## Capítulos
0. **Bater a linha** (abertura): uma linha de giz estica conforme o site carrega de verdade. Puxe o fio e solte: ele bate, solta pó de giz e a linha vermelha fica marcada como chão da cadeira. Se ninguém puxar, ela bate sozinha depois de 4,2 s. Enter também bate. Com "reduzir movimento" ou `?pronto`, essa etapa é pulada.
1. **Herói**: a cadeira Mecha em 3D sobre a linha. Arraste para girar (com inércia); no computador ela também segue o mouse.
2. **01 · Encaixes** (440svh, presa na tela): a cadeira se desmonta e a rolagem monta de novo em 5 passos (pernas → travessas → quadro do assento → encosto → braços). O desenho da respiga entrando na mecha acompanha cada passo. A rolagem volta, então dá para desmontar de novo.
3. **02 · Palhinha** (300svh): o assento e o encosto são tecidos em 6 passadas num shader (verticais, horizontais e diagonais) até sobrar o furinho em octógono.
4. **03 · Madeira e óleo**: 4 madeiras (freijó, pau-marfim, cumaru, imbuia) trocam com desfoque. Depois o dedo passa óleo na própria cadeira: a madeira escurece e ganha brilho onde passou, com uma porcentagem de quanto já foi oleado.
5. **04 · Na bancada**: processo de 01 a 04; a linha de giz de cada item acompanha a rolagem.
6. **05 · Encomenda**: digite as iniciais e segure o botão para gravar a fogo num bloco de madeira (brasa e fumaça). O resumo monta a mensagem do WhatsApp.
7. **Rodapé**: "Respiga" grande, com a cadeira pequena ao lado.

## De onde veio cada decisão
Tabela completa no `DIRECAO.md`. Fontes medidas:
- **Woodwrights** e **ekomia**: paleta, margens e tipografia.
- **Ravel/Knitwear** do MotionSites (grátis): um fio desenhado à frente do leitor, suavização τ = 0,1 e atraso de linha 0,18 × n.
- **Nook** do Profitize (já era nosso): troca com desfoque em 0,42 s / 0,8 s e 2,4 rad de arrasto por largura de tela.
- **Heritage Grove** (MotionSites): entrada do rodapé em 0,72 s com atraso de 0,08 s entre itens.

**Gasto:** 0 cópia do Profitize, 1 geração no Tripo e o export (grátis).

O Pinterest do Davi só tinha pastas de anime e desenho, nada de site. O token do Instagram (Meta) tinha expirado.

## Técnica
- **Cadeira**: modelo do **Tripo**, de texto para 3D com `generate_parts`, em 13 peças (model `01a296c1-3989-751a-a014-8031422e880d`). Foi de 15 MB para 527 KB com `ferramentas/slim.mjs` (weld → simplify 0,1 → quantize → meshopt). Não tem textura: madeira, palhinha e óleo são desenhados em shader, sobre `onBeforeCompile` do MeshStandardMaterial.
  - Veio da madeira em coordenada da cadeira, com anel, figura e poro diferentes em cada madeira.
  - Palhinha em 6 passadas que descartam os furos.
  - Óleo guardado numa grade 3D de 48³ pintada por raycast.
- Three.js 0.170 empacotado com esbuild: `NODE_PATH=<pasta com three e esbuild>/node_modules node build.mjs` (com `DEV=1` sai sem minificar).
- Prévia: `python3 montar.py`, que embute fontes, modelo e JS num arquivo só.
- **Desenha só quando algo muda** (rolagem, dedo, animação). Parada, a GPU descansa. Isso levou o bloqueio do Lighthouse de 141 s para 4,5 s.
- Fontes: Crimson Pro e Schibsted Grotesk (OFL, locais). Nenhum pedido externo.

## Verificado (21/12/2026, Playwright com swiftshader, sem GPU de verdade)
- `inspecao_visual.js` em 390, 768, 1024 e 1440: 0 erro, 0 arquivo falhando, sem estouro lateral. Depois disso, o texto de 9 px e os alvos de toque pequenos do rodapé e da abertura foram corrigidos.
- Interações testadas:
  - abertura: puxar, soltar e bater;
  - troca de madeira;
  - passar óleo (22% depois de alguns traços);
  - gravar "DLA" a fogo;
  - mensagem do WhatsApp.
- Tab percorre o menu, as madeiras e os botões de óleo com foco visível.
- "Reduzir movimento" abre direto, com a cadeira montada e tecida.
- Lighthouse:
  - **celular**: desempenho 45, acessibilidade 100, boas práticas 100, SEO 100 (FCP 1,8 s, LCP 5,5 s, TBT 4,4 s);
  - **computador**: desempenho 73, acessibilidade 96 → contraste corrigido depois, boas práticas 100, SEO 100 (LCP 1,0 s).
  - O peso é o 3D: o modelo de 700 KB em base64 mais a compilação de shader no processador emulado. O LCP é o texto do herói, que só aparece quando a linha bate.
- `taste_consistencia.sh` reprova "ar demais" e "duas seções na tela" nas seções presas à rolagem (440svh e 300svh). Isso é o próprio formato de rolagem presa, não defeito. Ficou registrado e não foi mudado.

## Não verificado
- Celular de verdade (giro, FPS, aquecimento) e GPU real.
- Som: o site não tem.

## Autocrítica
- A cadeira do Tripo é boa de longe, mas de perto as peças têm bordas moles, e as palhinhas vieram em 2 camadas (duas peças foram escondidas).
- Para cliente de verdade, a cadeira tem que ser foto ou escaneamento da peça real, e o 3D só entra se a marcenaria tiver o modelo.
- O desempenho no celular ainda é baixo. O próximo passo seria carregar o modelo depois da 1ª pintura num worker, ou usar Draco.
