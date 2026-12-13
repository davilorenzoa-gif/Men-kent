# Placa de prismas / persianas (13/12/2026)

Efeito nº 28 do `gudev/18-MAPA-130-EFEITOS.md` (Image Shutter Reveal, era ❌, agora ✅). Página de estudo da **Seis em Ponto** (padaria fictícia): a tela é uma placa de vitrine feita de **prismas de 3 faces**, como os outdoors que giram. A rolagem gira os prismas um a um, da esquerda pra direita, e troca a foto em fatias: cesta de pão francês → vitrine → pão na chapa → cesta de novo. Sem fade: é cada fatia girando em 3D.

- Abrir: `index.html` ou `persianas-arquivo-unico.html` (1,17 MB, offline). Celular: https://claude.ai/artifact/BQyCNtavREouEEySMBk2Zh
- Refazer o arquivo único: `python3 gudev/efeitos/persianas/montar.py`.

## Como funciona (CSS 3D + JS puro, zero biblioteca)
- A tela vira N fatias (7 no celular, 9 no tablet, 12 no computador). Cada fatia é um prisma: 3 faces com `rotateY(k·120°) translateZ(apótema)`, apótema = largura / (2·tan 60°). O prisma fica em `translateZ(−apótema)` pra face da frente ficar no plano da tela.
- Cada face mostra o pedaço certo da foto: `background-size` em "cover" da tela inteira e `background-position` deslocado pela posição da fatia.
- Por passo de rolagem: 12% parado (a foto fica inteira pra ler), depois cada prisma gira 120° com atraso por posição (curva que sai acelerando e chega freando) e "sai" um pouco da placa no meio do giro. A face que vira escurece pelo cosseno do ângulo (luz).
- Legendas com letras que viram como plaquinhas (rotateX) e relógio que anda das 6h às 8h30, tudo em scrub: rolar pra cima desfaz. Pontos na direita levam a cada placa.

## Trocar pra outro cliente
3 fotos em `FOTOS` (≥ 1920 px, com `fx`/`fy` do ponto que não pode ser cortado) e as legendas em `LEGENDAS`. Bom pra: cardápio de padaria/lanchonete, antes/depois de estética automotiva (sujo → limpo em fatias), coleção de loja de roupa, obras de construtora. Também dá pra horizontal (persiana de verdade): trocar `rotateY` por `rotateX` e fatiar na altura.

## Fotos (Commons, crédito no rodapé)
Cestas: Rosino, CC BY-SA 2.0 · Vitrine (“Pão francês carioca”): Gabriel Del Cima, CC BY-SA 4.0 · Chapa (“Pão na chapa 1”): Melsj, CC BY-SA 4.0. Fotos de fachada com nome de padaria real foram descartadas (pareceria a loja de alguém).

Testado no Playwright em 390/768/1440 (`index.html` e arquivo único): sem erro, sem estouro lateral. Falta o Davi ver no celular (FPS não medido aqui).
