# 911 branco → GT3 RS prata (letra na batida)

Edit pessoal do Davi (27/12/2026). 20 s, 1080×1920, 60 q/s. **Só o código está no repo:** vídeo, clipes, quadros e música são de terceiros.

**Pedido:** "quero que você use esse mesmo áudio, as mesmas fontes do vídeo, com as letras exatamente parecidas. Tente ser o mais fiel possível à referência."
**Referência:** @quentin.fx1, "Probably my best edit yet" (TikTok `7673600070226349345`). Música: "MONTAGEM URANIUM (Slowed)", ZAYLO.

Mesmos cortes, tempos, transições e letras; a filmagem é outra e o letreiro 3D virou **DAVI.FX**.

## Fontes (medidas quadro a quadro)

| Letra | Fonte |
|---|---|
| I'ma **kick** back | Impact ("kick" em contorno vermelho com miolo escuro) |
| When you fake like that (em volta do farol) | Archivo Expanded Black |
| Head out / the game | Times New Roman |
| of | Neonderthaw |
| I DON'T PLAY THAT | B612 Mono Bold Italic, estreitada a ~0,6 |
| Once you let me | B612 Mono Bold, estreitada a ~0,5 |
| NO | Eczar 660, estreitada a 0,5 |
| YOU / NEVER / COME | Archivo Expanded Black, estreitada |
| I'MA BE THE BEST THAT HAD (contorno) | Archivo Expanded Black esticada na vertical, traço de ~10 px |
| NEVER vermelho | IBM Plex Serif Italic em contorno |
| FACT. / GO / BACK | à mão: traços redesenhados por cima do quadro (`mao()` em `letras.py`) |
| DAVI.FX | Impact em bloco 3D |

Impact e Times são da Microsoft: não entram no repo (variável `MS` aponta a pasta). As outras são do Google Fonts (`GF`).

## Filmagem (creditar na legenda)

911 branco: @blake.carspots e @craigtheporscheguy. GT3 RS prata: @motorcarsofjackson. Detalhes: @porscheforeverbro / @knightsbridgeqatar, @d.hague04, @r3motorcars. Os IDs e os tempos de cada trecho estão no `CL` do `clipes.py`.

## Refazer

Pasta de trabalho com `v/` (os .mp4) e os scripts em `ed/`:
1. `python3 ed/clipes.py fonte <nomes>`: extrai, recorta (ISNet) e amplia.
2. `sh ed/um.sh <nomes>`: um quadro por 1/60 s, com cor, e o rastro do carro.
3. `python3 ed/lado.py folha.jpg 10 20 30`: referência em cima, nosso embaixo.
4. `EDIT=ed/edit.py sh ed/blocos.sh f 1 0 1199`; refazer só uns quadros: `sh ed/refz.sh g 300 301`.
5. ffmpeg junta com o áudio da referência.

`cenas.py` tem o roteiro (câmera por quadro-chave, em quadros de 1/30 s); `edit.py` é o motor; `letras.py`, a tipografia.

## Lições

- **"Mesma fonte" se prova sobrepondo:** comparar altura, largura e lugar das barras com o quadro. A maioria era fonte comum **esticada**; largura e altura separadas resolveram o que parecia fonte rara.
- **Medir a câmera da referência em pontos** (centro e tamanho do carro a cada golpe) e usar os mesmos pontos na outra filmagem: o ritmo fica igual mesmo com outro carro.
- **Letra branca em carro branco some.** A referência escurece a cena uns 25% quando a letra entra. Olhar isso antes de mexer no brilho da letra.
- Recorte por IA em close extremo pega só o farol. Conferir a máscara; aqui o `GrabCut` + 3 polígonos resolveu.
- Corte seco dentro de uma cena precisa entrar em `CORTES`, senão o motion blur mistura as duas tomadas num quadro.
- Giro muito rápido (o anel de texto) precisa de 56 amostras; com 24 a letra vira "pente".
- `pgrep -f nome` dentro de um laço acha o próprio laço e nunca termina.
