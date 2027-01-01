# Red Tile Soda · Cherry Float (01/01/2027)

Estudo fiel do design **Redtile** do MotionSites (grátis, `cherry-float-build`), a partir do prompt que o Davi colou ("faz isso aqui, como está no motion"). Marca fictícia. **Estudo, nunca case nem venda como nosso.**

- **O gesto:** o copo é montado na rolagem (calda, gelo, soda, creme, cacau, colher, cerejas) e desmonta quando volta. Um vídeo em fundo verde, recortado ao vivo em WebGL2, 355 quadros.
- **Como roda:** `src/index.html` é o código; `python3 montar.py` embute as fontes e gera `index.html`. O vídeo é aberto no navegador (mp4box + WebCodecs, fora da tela principal), emendado de 2 clipes e guardado como JPEG.
- **Mídia:** fica nos links do MotionSites, **nunca no repo** (`16`). Prévia pro celular: `python3 montar.py --local <pasta fora do repo>` e publicar a pasta.
- **Mudamos do original:** recorte mais suave só na região das cerejas, senão o cabinho some; "cherries on top" sobe pra não cair em cima do cartão; no celular a nota fica mais à esquerda com contorno claro e a memória guarda 36 quadros em vez de 72; em celular baixo o texto desce pra não encostar no copo; "ORDER NOW" soma 1 no contador do topo.
- **Precisa:** navegador com WebCodecs (Chrome, Edge, Safari 16.4+). Sem ele, ou com movimento reduzido, mostra copo vazio e copo pronto.
- **Testado:** 390×664, 390×844, 768×1024, 1440×900, 1920×1080, movimento reduzido, ida e volta. **Falta ver no celular de verdade.**

- **Celular:** https://claude.ai/artifact/Nm5KCqkY7CXmmm5jPHD7Bj

## Pra usar num cliente
Trocar o vídeo por um nosso (produto sendo montado em fundo verde, câmera parada, ferramentas entrando por cima) e ajustar `MAP` (rolagem → tempo), `NOTES` (legendas) e a posição do copo em `layout()`. Serve pra açaí, drink, hambúrguer, café, milk-shake.
