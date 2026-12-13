# ORBIT One · animações do Pinterest (13/12/2026)

Laboratório de 6 movimentos estudados em vídeos do Pinterest (3 buscas, 48 vídeos, 12 vistos quadro a quadro com ffmpeg). Vídeos do Pinterest **não** entram no repo: só os números anotados. JS puro, sem biblioteca. Marca fictícia, fotos do Flow do Davi. Conceito, nunca case.

| # | Movimento | Referência | Números |
|---|---|---|---|
| 01 | Letras espalhadas se juntam e o cartão vira o site | Ario (preloader) | letras 1,1 s, 0,06 s entre cada; cartão 1,2 s; cubic-bezier(.7,0,.2,1); fonte em `cqh` pra escalar com o cartão |
| 02 | Produto chega no centro com ondas de som e desliza pro lado | Bang & Olufsen | 280svh; chega 5–30%, desliza 38–62% (24vw), texto 55–68% |
| 03 | Título cortado ao meio abre e a foto entra no vão | Sunny's + Driftime | vão = largura da janela + 40 px; janela por `clip-path: inset`; zoom 125→100% |
| 04 | Tela cheia encolhe até um card e os vizinhos sobem | Transition designs | recorte 15–60%; 6% de atraso por distância do centro |
| 05 | Card tocado cresce até virar o fundo (FLIP) | Cards opening | 0,9 s; título troca em 55%; cantos 40→0 px |
| 06 | Arraste e compare, lado "sem" com chiado animado | Earpod | clip-path pela posição; chiado 320×180 ~20 q/s |

Tudo de rolagem é scrub (volta ao subir). `orbit-animacoes-arquivo-unico.html` = fotos em base64 (294 KB).
Celular: https://claude.ai/artifact/Gb6Bkvwv4m4SpDmfAkczAk
