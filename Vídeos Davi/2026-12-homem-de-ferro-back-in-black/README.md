# Edit Homem de Ferro · "Back in Black" (31/12/2026)
Edit 1:1 (1920×1080, 60 q/s, 22,08 s) recriando um edit do TikTok escolhido pelo Davi entre dois que ele mandou. Pedido: "exatamente igual, o que não precisa ser igual é os vídeos". **Pessoal, não é GuDev, nunca case.** Filme e música são de terceiros: aqui só código e medidas, nenhuma mídia.

- **Referência:** @ollytoxic111 (`tiktok.com/@ollytoxic111/video/7722509987586641191`). Cenas: pacote do @shin.scps (`video/7703629716661505313`), o mesmo que o autor usou. A marca do autor no centro virou "DAVI", no mesmo estilo de vidro.

## O que a referência faz (medido quadro a quadro)
- **Transição:** sempre **1 quadro de branco puro**, 21 em tela cheia e 15 só no retângulo da janela. Nada de zoom, giro ou borrão. Os clipes tocam em velocidade normal, sem câmera acrescentada.
- **Janelas:** no fim de vários planos, a próxima cena aparece antes, num retângulo parado, e depois toma a tela.
- **CC:** uma curva só, igual nos 3 canais e no vídeo inteiro: 0→6, 20→18, 45→37, 90→80, 150→141, 210→204. É preto levantado com meio-tom mais fundo, mais nitidez leve.
- **Letra pequena:** palavra por palavra na voz, branca ou vermelha (255,0,0), sombra preta dura de 7×6 px, brilho da própria cor. "BLACK" é preta com sombra branca.
- **Entrada:** desliza de fora e freia. Metade do caminho nos primeiros 5% da duração, resto deslizando até o corte. **A palavra anda num plano 3D:** o lado perto da câmera anda mais, então ela gira um pouco enquanto entra (inclinação ±0,45 em todas).
- **Letra de vidro:** 882 px de altura, mostra o vídeo clareado por dentro, sombra preta de 7×5 px. "9 LIVES" é vidro vermelho.
- **Fonte:** não achada. Alfabeto redesenhado em polígonos por cima dos quadros (`glifos.py`).

## Refazer
Rodar numa pasta com `rp/` (quadros da referência), `pl3/` e `pl2/` (máscaras das letras, geradas por `track2.py` e `glifos.py`), `pl/placas.json` (`placas.py`) e `cl/` (clipes de `planos.py` cortados do pacote em 1080×608, `crop=1080:608:0:656`).
`caminhos.py` → `entrada.py` → `junta.py` → `python3 edit.py 1 1325 saida.mp4` (dividir em 4 pedaços) → juntar com o áudio → `confere.py saida.mp4`. Trocar de cena: só `planos.py`.

## Conferido
1.325 quadros, os 21 brancos no quadro exato, as 15 janelas no lugar, nenhum quadro congelado, letras vermelhas a 1–3 px do original (até 10 px nos 2 primeiros quadros de LONG, ABUSIN e ONE), áudio idêntico ao da referência.

## Diferenças de propósito
- Cenas diferentes das dele, menos a do raio vermelho: o clarão da tela faz parte do filme.
- "CAT'S EYES'S" está escrito assim no original e ficou igual.

## Status
**Aprovado pelo Davi em 31/12/2026** e virou o padrão de toda edição. Música e filme de terceiros: só uso pessoal.
