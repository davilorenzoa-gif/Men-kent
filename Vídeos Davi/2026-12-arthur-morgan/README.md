# Arthur Morgan (31/12/2026)

Edit pessoal do Davi (não é GuDev). 17,5 s, 1080×1080, 60 q/s. Referência: "аура Морган!" do @dyxz__0 (tiktok.com/@dyxz__0/video/7634900018222091527).
Pedido: "lembra cópia mas n faz igual, cuidado com muitas cenas repetidas". Vídeo, música, clipes e modelos ficam fora do git.

## v3 (31/12/2026, versão principal)
O Davi achou o olho vermelho estranho. Agora **a própria íris acende** (seguida quadro a quadro por `iris.py`, que grava `olho.json`), cortada pela pálpebra, com halo pequeno. T3 e T7 trocaram de lugar: na T7 antiga o olho estava na sombra do chapéu e o vermelho manchava meio rosto. O resto é igual à v2.

## v2 (31/12/2026)
O Davi achou a v1 rápida no vai-e-volta e pediu "cenas que ele faz menos movimentos, cenas mais sérias", "mais clean" e o recorte das cenas coloridas arrumado.
- **Cenas:** closes sérios e quase parados no lugar de 9 cenas (S5, S6, S9, S11, T2, T3, T5, T6, T9) e ação mais lenta em quase todas (passo no `plano.py`).
- **Vai-e-volta:** zoom e giro com metade da força (`ZF`, `GF`), deslocamento de 150 → 60 px. Mudança média entre quadros 34% menor. Os cortes seguem nos mesmos quadros.
- **Clean:** sem retícula, nitidez bem menor, luz sem piscar, ARTHUR no peito (antes cobria o rosto).
- **Coloridas:** linha fina e lisa por fora, recorte sem buraco, chapéu inteiro, rostos de trás visíveis.
- Recorte: todas com `matte.py`; cavalo e C1 a C4 com `bi.py` (um processo só). Correlação da v2: movimento 0,87, brilho 0,82.

## O que foi medido
- 21 cortes: 0, 172, 223, 269, 317, 341, 362, 409, 455, 502, 525, 548, 597, 643, 691, 715, 736, 783, 829, 876, 899; letreiro do 926 ao 1052. **A metade 2 do original repete as cenas da metade 1 (374 quadros depois).**
- Zoom e giro de cada plano, achados casando os quadros dele com o pacote de fundo preto que ele usou (`mede.py`, SIFT): entra rápido, freia, sai acelerando. Curvas em `CV` no `edit.py`.
- Queda de luz de 2 quadros em cada corte, retícula nos cortes 4 a 6, olho vermelho no 7, contorno que muda de cor + quadro branco com cópias no 9, nome piscando no 548, letreiro com auréola no fim.

## O que é nosso
- **21 cenas diferentes** (a metade 2 não repete a 1), nenhuma igual à dele no mesmo ponto. Termina com o Arthur montando no cavalo.
- Fundo de cenário recortado pra preto (`matte.py`, Robust Video Matting; cavalo com BiRefNet, `bi.py`).
- Letreiros ARTHUR e MORGAN · 1863 — 1899 no lugar da marca do autor.

## Refazer
Pacotes do TikTok em `b.txt` → `ext.py` → `matte.py`, `bi.py T11` → `iris.py` → `ver.sh q,q,...` (prévia) → `edit.py q0 q1 parte.mp4` pelas linhas de `ch.txt` → juntar com o áudio da referência (`-c copy`) → `confere.py`.
Fontes: Boldonse (`b.ttf`) e Archivo (`a.ttf`). Do T11 só foram recortados os quadros ímpares, renumerados.

## Conferido
1052 quadros, nenhum parado, som idêntico ao da referência (MD5), brilho e movimento seguem os dele (correlação 0,87 e 0,86). **Som não ouvido.**

## Falta
O Davi ver e ouvir. Personagem e música são de terceiros: só edit pessoal.
