# Três Homens-Aranha (01/01/2027)

Edit pessoal do Davi ("Faz exatamente igual o da referência"). Referência: "Who is the best spiderman?", de @parker.ap3. **44,2 s, 1440x1440, 60 q/s**, refeito do zero com as mesmas cenas achadas em outras fontes. Vídeo, música e cenas de terceiros ficam fora do repo.

## O que tem na referência (quadros de 60 q/s)
| Trecho | O que acontece |
|---|---|
| 0–463 | três apresentações (Tobey, Andrew, Tom): plano longo + 3 golpes, e a TV desliga (linha branca a 57% da altura) |
| 463–950 | diálogo escuro com a letra no meio da tela, palavra por palavra, com brilho |
| 950–955 | meia tela branca em 2 tempos (3 quadros cada lado), letra branca com halo escuro |
| 956–1713 | os três correm, pulam e voam até a lua; letreiro com risco de luz |
| 1713–2027 | drop: um golpe a cada 39 quadros (0,65 s) ou 19/20; 3 molduras num céu de estrelas, com deslize |
| 2027–2651 | golpes do Andrew e do Tom, cada entrada num chicote de 7 quadros |

Chicote de entrada (x em px de 1080, da entrada pro lugar): 620, 380, 140, 85, 40, com borrão na direção do movimento. Nos golpes a cena vai e **volta** no tempo.

## Como foi feito
1. `cenas.py` + `alin.py`: acha cada plano da referência nas fontes e casa quadro a quadro (SIFT).
2. `cam.py`: transforma o casamento em câmera (posição, zoom, giro).
3. `prep.py` + `borda.py`: limpa e amplia com IA de nitidez (`esr.py`).
4. `edit.py`: monta; cor por cena com transporte de cor (MKL) medido na referência.
5. **`fecha.py` (novo, vale pra todo edit):** registra o vídeo pronto na referência e corrige a câmera pelo erro. A semelhança de movimento foi de 0,951 pra 0,972, e em vários planos de 0,55 pra 0,80–0,95.
6. `diag.py` e `lado.py`: luz, movimento, contraste e comparação lado a lado.

Medido no final (nosso × referência): luz 0,991, movimento 0,972, contraste 0,997. Áudio idêntico ao da referência, sem emenda (MD5 igual).

## O que não é igual
- Letreiro: a assinatura do autor ("MADE BY PARKER.AP") virou "PARKER" → "THE THREE SPIDER-MEN".
- 5 planos com outro enquadramento ou instante, por falta de fonte limpa: as 3 mulheres na rua (1792–1870), o Andrew com a multidão (2225–2264) e o Tom no prédio (2597–2613).
- O sorriso do Andrew tinha legenda queimada na fonte; foi apagada e a gola ficou um pouco irregular.

Falta: o Davi ver e ouvir no celular.
