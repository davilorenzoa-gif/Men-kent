# Michael Jackson (31/12/2026)

Edit pessoal, 13,05 s, 1080x1350, 60 q/s, com a música da referência (@musaedits_9, contínua, sem emenda). Vídeo, música e clipes ficam fora do repo.

**Pedido:** "uma edição muito semelhante à do Michael Jackson que eu te mandei", podendo pegar efeito dos outros vídeos. **Estado:** entregue, falta a opinião do Davi. O Claude não ouviu o som.

## O que foi medido na referência (e copiado, no quadro exato)
Grade de ~19,5 quadros a 60 q/s (0,325 s, ~92 bpm).
| Quadro | Golpe |
|---|---|
| 0–8 | redemoinho líquido riscado que gira e assenta (volta em 629, 671, 709) |
| 150–159, 308–316, 466–473, 508–514, 526–531, 622–629 | lavagem rosada crescendo, 1 quadro vermelho puro, a cena nova chega rosada e borrada |
| 182, 342, 539 | nome por 2 quadros, com outra cena dentro das letras |
| 197–199 | cortina vertical em P&B que puxa a próxima, a cor volta depois |
| 217, 227, 341, 374 | 1 quadro branco (entre 217 e 227 a cena fica apagada e desfocada) |
| 259, 280, 296 e 554, 571, 592, 604 | câmera empurra e inclina devagar, volta de uma vez na batida |
| 343–361 | separação vermelho/ciano que abre até o corte e fecha na cena seguinte |
| 740–782 | nome branco em fundo preto com poeira |

Acabamento: borda preta arredondada, poeira, sombra azul fria, nitidez forte.

## O que é nosso
- 15 cenas, 14 lugares/roupas diferentes, nenhuma repetida: Black or White, Bad Tour, Motown 25, Billie Jean ao vivo, Thriller, Smooth Criminal (a inclinada, com a câmera fechando nele), Moonwalker, etc.
- Emprestado das outras referências: letra gigante **atrás dele** na batida, KING / OF / POP (do Homem de Ferro), e fantasma espelhado curto em 571 e 604 (do Mustang).

## Refazer
Pacotes de cena do TikTok (`yt-dlp`) em `pk/`; `prep.py <cena>` recorta e tira quadro repetido, `npy.py` converte, `alfa.py` recorta a pessoa (RVM), `edit.py q0 q1 saida.mkv` rende um bloco (lista em `bl.txt`, `xargs -P4`, ~2 min), `junta.sh` monta, `conf.py` confere. As cenas e tempos estão no `plano.py`. O pontinho vermelho da cena do chapéu foi apagado à parte (inpaint, só no topo).
