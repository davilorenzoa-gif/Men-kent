# Mercedes-AMG C63 S · troca de pele (25/12/2026)

Edit de 17,2 s, 1080×1920, 60 q/s. Pedido do Davi depois da BMW M3 5.0: "eu quero que você faça mais edição assim, eu gostei demais desse estilo".

**Ideia:** a C63 monta **prata, de dia**. A música sobe, as peças se soltam no ar, escurecem uma por uma e o dia vira noite. No drop ela fecha **preta**, com o farol aceso.

| Tempo | O que acontece |
|---|---|
| 0,00–0,78 | chassi chega (0,13) e as peças batem em rajada: frente 0,345 · teto 0,455 · lateral 0,61 · rodas 0,78 |
| 0,99 e 1,43 | farol pisca nas batidas |
| 1,44–1,85 | o carro arranca e passa pela câmera |
| 1,85–5,28 | prata: volta da câmera, grade, volta, roda (um plano por batida) |
| 5,38–6,03 | peças se soltam nos graves da subida (5,38 · 5,60 · 5,81 · 6,03) e anoitece |
| **6,99** | **drop:** as quatro peças batem juntas, já pretas; contorno de luz e farol |
| 7,85–14,71 | garagem: farol que vira roda, traseira acesa, lateral, capô, frente, porta, 3/4 |
| 14,71 e 15,57 | risca de luz troca a pele: noite/preta → dia/prata → noite/preta |
| 16,43 | explode no ar, sobra o chassi e apaga (emenda no 1º quadro) |

Uma troca por pancada: `G(k) = 0,13 + 0,8578·k`, medida na música. Entre elas a câmera só desliza.

## Como foi feito
- `edit.py`: o edit inteiro. Usa o motor da pasta `2026-12-m3-montagem/edit.py`. `LISTA="10 20" SUB=2 python3 edit.py 0 0 1` tira quadros de teste.
- `cam.py`: acha a câmera da foto; `chassi_blender.py`: renderiza o chassi nela (28 quadros, HDRI `studio.exr`).
- `limpa.py`: junta cada quadro do clipe com 4 vizinhos alinhados (tira bloco de compressão) sem atravessar corte.
- **Preto a partir do prata** (`preto()`): a lataria escurece e só o reflexo forte continua; farol fica de fora.
- **Noite a partir do dia** (`fundos()`): tudo cai pra azul escuro, menos o que já era claro e quente (o saguão e os troncos).
- **Preto no preto some:** peça solta à noite ganha um filete de luz na borda de cima (`recorte`).
- **Fiapo no ar:** quando duas máscaras suaves se encostam, a terceira peça herda um risco fino. Cada peça tem que ser cortada pela máscara cheia da vizinha, não pela já descontada.

## Material (fora do repo)
Trabalho: `st/` (foto ampliada 4x e recorte), `dep/`, `k/`, `f/`, `s.wav`. Clipes do TikTok @ecombynico: 7601774197903297823 (prata), 7709544084616056095 e 7719021046958968078 (preta na garagem). O prata e o preto podem não ser o mesmo carro. Música: vídeo 7456547740730805537 (faixa não identificada). Chassi: Toyota Camry 2012 de elementos finitos, CCSA/George Mason University e FHWA (não é o chassi real da C63).

Clipes e música são de terceiros: **não usar em anúncio pago**. Edição pessoal do Davi, não é case da GuDev.

## Conferido no MP4 final
1.032 quadros, 0 parados, 8,9 Mbps, -12,0 LUFS, pico -1,6 dBFS. Trocas de plano a até 16 ms da grade (`sinc.py`, menos de 1 quadro). **Falta ver e ouvir no celular.**

**Lição:** risca diagonal que varre a tela tem que ir além dos cantos (o ponto mais inclinado sai por último) e precisa de muitos subquadros, senão aparece tripla.
