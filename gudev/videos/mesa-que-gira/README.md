# "Seu cardápio em PDF: / E se ele girasse?" (24/12/2026)
13 s, 9:16, 1080p, 30 q/s. 1º vídeo no formato que a pesquisa das redes apontou: **uma câmera, zero corte, notebook dentro do tipo de loja do cliente, uma ideia só** (formato do @rashad.ashur, refeito do zero).

| Arquivo | Pra quê |
|---|---|
| `mesa-que-gira.mp4` | pronto pra postar |
| `mesa-que-gira-sem-legenda.mp4` | pra pôr o texto nativo e uma música do app |

**Roteiro:** 0 a 2,5 s, o cliente dá zoom e se perde no PDF → a mesa chega girando → mexilhão, pizza (põe no pedido), milho, salada (põe no pedido) → abre o pedido com o botão do WhatsApp.
**Legenda sugerida:** "Restaurante que ainda manda cardápio em PDF: olha isso. 🍕 O Meia-Volta é inventado, a mesa funciona de verdade. Quer testar com os seus pratos? Chama a GuDev."
**Direitos:** tudo livre, pode virar anúncio. Som sintetizado; restaurante do fundo = HDRI `warm_restaurant` e madeira `dark_wood` do Poly Haven (CC0); fotos dos pratos do StockSnap (CC0); fonte Instrument Sans (OFL).
**Regra:** Meia-Volta é fictício. Nunca dizer que é cliente.

## Refazer com outro site
1. `projeto/cena.py` (Blender): `base` e `glow` + `cantos.json`. Trocar o HDRI muda a loja (Poly Haven tem bar, café, barbearia não). ~4 min cada, 1 vez só.
2. `projeto/gravar.js <saida>`: trocar `SITE`, `MOUSE` (caminho do cursor) e `AP` (cliques). ~50 s.
3. `projeto/som.py <saida>/log.json som.wav`: a mesa ronca na velocidade real do giro.
4. `projeto/compor.py <cena> <saida> parte.mp4 <ini> <fim> [--sem-legenda]`: dá pra rodar em partes ao mesmo tempo e juntar com ffmpeg.

Falta: o Davi ver e ouvir no celular.
