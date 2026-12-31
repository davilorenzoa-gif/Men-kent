# Arthur Morgan (31/12/2026)

Edit pessoal do Davi (não é GuDev). 17,5 s, 1080×1080, 60 q/s. Referência: "аура Морган!" do @dyxz__0 (tiktok.com/@dyxz__0/video/7634900018222091527).
Pedido: "lembra cópia mas n faz igual, cuidado com muitas cenas repetidas". Vídeo, música, clipes e modelos ficam fora do git.

## O que foi medido
- 21 cortes: 0, 172, 223, 269, 317, 341, 362, 409, 455, 502, 525, 548, 597, 643, 691, 715, 736, 783, 829, 876, 899; letreiro do 926 ao 1052. **A metade 2 do original repete as cenas da metade 1 (374 quadros depois).**
- Zoom e giro de cada plano, achados casando os quadros dele com o pacote de fundo preto que ele usou (`mede.py`, SIFT): entra rápido, freia, sai acelerando. Curvas em `CV` no `edit.py`.
- Queda de luz de 2 quadros em cada corte, retícula nos cortes 4 a 6, olho vermelho no 7, contorno que muda de cor + quadro branco com cópias no 9, nome piscando no 548, letreiro com auréola no fim.

## O que é nosso
- **21 cenas diferentes** (a metade 2 não repete a 1), nenhuma igual à dele no mesmo ponto. Termina com o Arthur montando no cavalo.
- Fundo de cenário recortado pra preto (`matte.py`, Robust Video Matting; cavalo com BiRefNet, `bi.py`).
- Letreiros ARTHUR e MORGAN · 1863 — 1899 no lugar da marca do autor.

## Refazer
Pacotes do TikTok em `b.txt` → `ext.py` → `matte.py`, `matteg.py S9`, `bi.py T11` → `ver.sh q,q,...` (prévia) → `edit.py q0 q1 parte.mp4` pelas linhas de `ch.txt` → juntar com o áudio da referência (`-c copy`) → `confere.py`.
Fontes: Boldonse (`b.ttf`) e Archivo (`a.ttf`). Do T11 só foram recortados os quadros ímpares, renumerados.

## Conferido
1052 quadros, nenhum parado, som idêntico ao da referência (MD5), brilho e movimento seguem os dele (correlação 0,87 e 0,86). **Som não ouvido.**

## Falta
O Davi ver e ouvir. Personagem e música são de terceiros: só edit pessoal.
