# "O PRIMEIRO TOQUE" (22/12/2026)

Filme de marca da GuDev, 40,7 s, 16:9 em 4K. Uma peça de dominó laranja (que é o "_" do logo) derruba peças cada vez maiores, até uma do tamanho de um prédio. O impacto derruba um campo de ~16 mil peças, cujo verso escreve GuDev; a laranja cai por último e vira o "_".

**Texto:** "Ninguém começa grande." → "Mas todo grande começou." → "Sites que vendem." + @gudev.ofc

| Quadros (24 q/s) | Plano | Música (90 bpm, 1 tempo = 16 quadros) |
|---|---|---|
| 0–48 | A gigante cai em cima da câmera, corte seco no preto | subida + pancada |
| 60–168 | Miniatura laranja; a esfera de aço rola e toca | silêncio, notas soltas, o toque no 160 |
| 168–224 | Pecinhas em fila | semicolcheias |
| 224–352 | Espiral de 3 braços, câmera sobe girando | rufar + arpejo |
| 352–416 | Nogueira, latão, mármore, preto | colcheias |
| 416–480 | Concreto, do tamanho de uma casa | semínimas |
| 480–544 | Do tamanho de um prédio, postes como escala | mínimas |
| 544–608 | Contraluz: a gigante parada; o encosto no 592 | silêncio |
| 608–672 | Ela cede e cai; destampa o sol | subida, 3 quadros de vazio |
| 672–720 | Impacto e poeira | refrão |
| 720–976 | A onda escreve o logo; a laranja cai no 896 | refrão, vazio, último toque em ré maior |

**Como foi feito:** Blender/Cycles (`projeto/filme.py` + `planos.py`), 1600×900 por quadro, finalizado em 4K (`pos.py`: ampliação, raios de sol, poeira, cor, grão, texto). A física é conta exata de contato entre peças vizinhas, então o choque cai no quadro que a música pede. Trilha e efeitos 100% originais (`trilha.py`), sem direito de terceiros: **pode usar em anúncio pago**. Texturas Poly Haven (CC0). Nenhum crédito de IA gasto.

**Refazer:** baixar as texturas 2K do Poly Haven em `projeto/tex/` (`concrete_floor_worn_001`, `concrete_wall_008`, `walnut_veneer`: `_d` cor, `_r` rough, `_n` nor_gl), `render.sh <pasta> 1600 900 10 A B C D E F G H I J K` (~2h40 em 4 núcleos, retoma de onde parou), `python3 trilha.py <som>`, `montar.sh <pasta> <som> <temp>`.
