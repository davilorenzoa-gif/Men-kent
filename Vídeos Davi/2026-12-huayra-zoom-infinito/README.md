# Edit Pagani Huayra · zoom infinito (25/12/2026)

Vídeo `huayra-zoom-infinito.mp4` (1080×1920, 60 qps, 12,4 s): entregue no chat, **fora do repo** (imagem e música de terceiros). Edição pessoal do Davi, não é GuDev.

**Ideia:** um mergulho só. Farol → castelo dentro da lente → roda → outro ângulo dentro da calota → emblema → traseira → lanterna → volta pra frente do carro. No fim a câmera desfaz o caminho todo em 1,4 s e para no quadro do começo (emenda em loop).

**Duas passagens que se alternam:** (1) o detalhe de longe vira o mesmo detalhe filmado de perto, encaixado em cima dele; (2) dentro de uma lente, do cubo ou do emblema aparece outro lugar.

**Arquivos:** `estabiliza.py` (trava cada plano no carro → `estab.json`) → `edit.py A B PASSO` (`SUB=2` pra prévia) → `sinc.py final.mp4`.
Trabalho: quadros do vídeo em `a/00000.jpg`…, música em `M.wav` (fora do repo).

**Créditos:** imagens de @cs_optics / @paco_visual (TikTok 7671710580234800406); música do vídeo de @yn_song8d (7653169812042026272), 80 bpm, grade 0,8225 s + 0,7495·k. Terceiros: não usar em anúncio pago.

## Lições
- Travar o plano **pelo carro** (máscara na região do portal), nunca pelo quadro todo: árvore e prédio têm outra paralaxe e o farol novo nascia ao lado do farol do carro.
- O vídeo de dentro da lente precisa ser **maior que a lente** quando aparece (escala ~0,2, não 0,1), senão a beirada retangular dele aparece.
- Fora do quadro: continuação borrada, nunca espelhar (o espelho mostra dois carros).
- O mesmo carro saía rosa num plano e vinho no outro: magenta puxado pro vermelho no HSV.
- Zoom exponencial com aceleração (`g^2,7`) que para seco na batida: a parada é que marca a batida, sem precisar de flash.

## Medido no MP4 pronto
746 quadros, -11,1 LUFS, pico -1,4 dBFS; 9 chegadas a no máximo 14 ms do bumbo; emenda fim→começo com diferença de 2,1 em 255. Não verificado: som ouvido, movimento no celular, opinião do Davi.
