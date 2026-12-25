# Edit GT3 RS (25/12/2026)
Pedido do Davi: edição igual à de uma referência (@yonatan_raymond, GT3 RS vermelho) com clipes "twixtor" grátis e a mesma música. Serve de modelo pra ideia de vender vídeo pra loja de carro.
**Só o código no repo** (clipes e música são de terceiros). Vídeo final: 13,4 s, 1080×1920, 30 qps, entregue na conversa.

- **Clipes:** pacote do @villaky no TikTok (`/video/7281634001192897824`, "FREE CLIPS", 1080p, 13 planos do mesmo 991 GT3 RS preto; parece render/jogo, não carro filmado). Baixado com `yt-dlp`. Achado pela busca "porsche 911 gt3 rs twixtor clips free".
- **Cortes:** os mesmos quadros da referência (0, 19, 35, 51, 67, 84, 99, 115, 146, 195, 243, 276, 295, 312, 328, 345, 360).
- **Efeitos:** curva de velocidade (entra rápido, segura, sai rápido); carro recortado que entra sobre o plano anterior ampliado e borrado e, uns 16 quadros depois, o cenário dele cai de cima por trás; carro que cresce do centro; escudo com reflexo passando; farol que pisca e estoura com a cena a 38%; lanterna que acende correndo; giro de 17° a −17°.

## Refazer
Na pasta de trabalho: `ffmpeg -i clipe.mp4 -fps_mode passthrough -q:v 2 -start_number 0 fr/%05d.jpg`; ISNet em `bgr/medium.onnx` (`gudev/ferramentas/recortar_fundo.py --montar`); `python3 edit.py quadros | tr ' ' '\n' | xargs -P4 -n45 sh -c 'echo "$@" | python3 matte.py' _`; `python3 edit.py frames K 402 4` com K de 0 a 3 em paralelo (~4 min); juntar com ffmpeg. Prévia rápida: `SUB=2`. Trocar de carro = trocar a lista `P` (tempos, escala, centro) e `POS` (posição do farol).

## Lições
- Recorte por quadro treme em peça fina (aerofólio). Solução: `trava`, segura o quadro do recorte perfeito enquanto o carro entra e só depois solta o vídeo.
- Borrão de movimento: 16 amostras nas entradas e 7 no resto; com menos aparecem linhas repetidas.
- O borrão nunca pode misturar dois planos: encurtar a janela no quadro do corte.
