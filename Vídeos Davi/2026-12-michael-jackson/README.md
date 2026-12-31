# Michael Jackson (31/12/2026)

Edit pessoal, 13,05 s, 1440x1800, 60 q/s, com a música da referência (@musaedits_9, contínua, sem emenda). Vídeo, música e clipes ficam fora do repo.

**Pedido:** "uma edição muito semelhante à do Michael Jackson que eu te mandei", podendo pegar efeito dos outros vídeos. **Estado:** v3 entregue, falta a opinião do Davi. O Claude não ouviu o som.

**v1 reprovada:** "tá com baixa qualidade" (sobretudo o começo), efeitos "não estão muito igual" e o nome DAVI "não combinou". **v2:** cenas trocadas por fontes nítidas (quase tudo Smooth Criminal 1080p, como na referência), IA de nitidez em todos os quadros, cada golpe comparado lado a lado com a referência, curva de cor das cenas azuis tirada da mesma cena de lá, nome MICHAEL e nada que não exista na referência (saíram KING / OF / POP e o fantasma).

**v3:** da v2 ele disse "tá legal, mas tá faltando alguma coisa" e pediu diagnóstico. Medido com `diag.py` (movimento, luz e contraste por quadro, nosso × referência): faltava a **curva de velocidade**. Lá a cena corre no golpe, quase congela e acelera pro próximo; na v2 o movimento era constante. Corrigido: tempo da cena curvado por batida (`BT` e `tempo`), tranco com borrão de movimento (14 instantes por quadro), luz que sobe no golpe (`pulso`), nome que pisca em 743 e 747, cor menos saturada e azuis mais claras. Três trancos (496, 651, 693) não existem na referência: caem em ataques fortes da música.

## O que foi medido na referência (e copiado, no quadro exato)
Grade de ~19,5 quadros a 60 q/s (0,325 s, ~92 bpm).
| Quadro | Golpe |
|---|---|
| 0–8 | redemoinho líquido riscado que gira e assenta (volta em 629; em 672 e 710 é risco reto, sem onda) |
| 150–159, 308–316, 466–473, 508–514, 526–531, 622–629 | lavagem rosada crescendo, 1 quadro vermelho puro, a cena nova chega rosada e borrada |
| 182, 342, 539 | nome por 2 quadros, com outra cena dentro das letras |
| 197–199 | cortina vertical em P&B que puxa a próxima, a cor volta depois |
| 217, 227, 341, 374 | 1 quadro branco (entre 217 e 227 a cena fica apagada e desfocada) |
| 259, 280, 296 e 554, 571, 592, 604 | câmera empurra e inclina devagar, volta de uma vez na batida |
| 343–361 | separação vermelho/ciano que abre até o corte e fecha na cena seguinte |
| 740–782 | nome branco em fundo preto com poeira |

Acabamento: borda preta arredondada, poeira, sombra azul fria, nitidez forte.

## Refazer
Pacotes de cena (`yt-dlp`) em `pk/`, na pasta acima do código. `prep.py <cenas>` tira quadro repetido e passa a IA de nitidez (Real-ESRGAN, ~4 s por quadro, ~35 min em 2 processos), `cores.py` mede a cor da referência, `edit.py q0 q1 saida.mkv` rende um bloco (`bl.txt`, `xargs -P4`, ~5 min), `junta.sh` monta com a música, `conf.py` confere. Cenas, tempos e enquadramento no `plano.py`; chegada de cada cena em `ENT` e viradas líquidas em `V`, no `edit.py`.
