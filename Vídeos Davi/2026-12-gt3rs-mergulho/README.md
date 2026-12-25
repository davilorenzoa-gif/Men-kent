# Edit GT3 RS · mergulho (25/12/2026)

Pedido do Davi: "só o zoom infinito ficou enjoativo; junta com o estilo do primeiro vídeo da Porsche". 13,4 s, 1080×1920, 60 qps, entregue no chat, **fora do repo** (clipes e música de terceiros). Pessoal, não é GuDev.

**Como junta:** a linguagem é a do `2026-12-gt3rs-edit` (carro recortado entrando sobre o plano borrado, farol que estoura, lanterna que corre, brilho no escudo, giro) e o mergulho do `2026-12-huayra-zoom-infinito` aparece só **3 vezes em 12 trocas**, cada uma de um jeito:
1. roda de longe → a mesma roda de perto (1,6 s);
2. entra no clarão do farol e a traseira sai de dentro da luz (6,8 s);
3. entra no aro do escudo do volante e o carro inteiro do final está lá dentro (11,7 s).

**Refazer:** pasta de trabalho com `fr/` (quadros do clipe do @villaky), `mt/` (recortes, `matte.py` do 1º edit) e `edit.py` daqui: `edit.py quadros | matte.py`, `SAIDA=out edit.py frames K 9999 4` (K 0–3, ~5 min), `sinc.py final.mp4`. Mergulhos na tabela `MER`.

**Créditos:** clipes @villaky (TikTok 7281634001192897824); música da referência @yonatan_raymond, 110 bpm, grade 23,7 + 16,35·k quadros de 30. Não usar em anúncio pago.

## Lições
- **Efeito forte é tempero:** 3 vezes, longe uma da outra, e nunca igual. O resto é linguagem variada.
- No 1º edit os cortes caíam no contratempo; aqui todos foram pra grade do bumbo.
- Pra entrar numa luz: branco toma a tela primeiro e o plano novo nasce por uma **oval menor que ele**; esfumar pela borda do quadro deixa um retângulo flutuando.
- Fusão entre dois planos escuros de 7 quadros vira fantasma; 4 bastam.

## Medido no MP4 pronto
804 quadros, -12,7 LUFS, pico -3,3 dBFS, 14 pontos de batida a no máximo 13 ms do bumbo. Não verificado: som ouvido, movimento no celular, opinião do Davi.
