# Nítido · gelo transparente para bar (conceito, nunca case)

Marca **fictícia** (01/01/2027). Pedido do Davi: "vê outro site no Motion... tem um cubo lá transparente que eu achei legal". O cubo é o **Glasscube** do MotionSites (grátis). O limite diário de prompts estava gasto, então foi recriado do zero só pela imagem. Nada do código, texto ou mídia deles entrou aqui. WhatsApp da GuDev, avisado no rodapé.

**Celular:** https://claude.ai/artifact/MoTw9pS3VUSR1G7SuNGSRk

## Os 3 WOWs
1. **Gelo que entorta o título.** Um raio por pixel entra, refrata, reflete por dentro até 4 vezes e sai (WebGL2 puro, `src/cubo.frag`). Arrastar gira com inércia; as setas transformam em esfera e bastão.
2. **Congela de cima pra baixo.** A rolagem limpa o ar preso, e a fatia turva é serrada e cai. Depois um cubo vira 8 (150 cm² contra 300 cm²).
3. **Seu nome dentro.** O nome digitado aparece gravado no gelo, dentro de uísque, negroni ou gim, e o pedido vai pro WhatsApp.

## Referências (vistas em imagem, não medidas no site)
Glasscube: fundo preto, título branco gigante atrás do cubo, arco-íris só na borda, setas. EVR: cubo com luz de estúdio lateral. Rimholt: peça de gelo clicável. KnowSugar: matéria dentro do cubo. Facet: reflexo neutro no vidro escuro.

## Mexer
`src/index.html` (bloco `TROQUE AQUI`: WhatsApp, formatos, bebidas) + `src/cubo.frag`, depois `python3 montar.py` → `index.html`, arquivo único de 125 KB.
Serve pra fábrica de gelo, bar, vidraçaria, joia e perfume: troca a forma, o título e o que vai gravado.

## Conferido
360, 390, 768 e 1440 sem estouro nem erro; arrasto, troca de forma, nome vazio e mensagem testados; sem WebGL aparece uma imagem do cubo. Lighthouse celular: acessibilidade 100, boas práticas 100, LCP 1,3 s; desempenho 71 não vale como medida (sem placa de vídeo aqui). SEO 60 é o `noindex`.
**2ª versão (mesmo dia, "tá muito pixelado, as cores quando transpassam"):** resolução cheia da tela (até 2x), arco-íris com 4 a 26 amostras conforme a abertura (sem degrau) e 2ª passada que refaz só as bordas com 4 raios.
Freio automático em 5 níveis: se baixar a nitidez não deixar mais rápido (celular em economia de bateria roda a 30 q/s), devolve a nitidez; no pior caso vira imagem parada.
**Não conferido:** celular de verdade.

## Se virar cliente
Confirmar medidas e pesos (aqui são conta de volume × 0,917), formatos, pedido mínimo, se grava nome, entrega e fotos. Fonte Red Hat Display (OFL).
