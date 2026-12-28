# 911 · Corrida na chuva (28/12/2026)

Vídeo pessoal do Davi (nunca case da GuDev). Meta: o nível da referência do @rabbitchyy, em que o 3D guia e a IA de vídeo dá o realismo.

- `911-corrida-previa-3d.mp4`: prévia de 16 s, só 3D + som. **Não é o final.**
- `guias-pro-flow/1..5.mp4`: planos de 4 s que entram como vídeo guia no Google Flow (plano pago do Davi).
- `PROMPTS-FLOW.md`: passo a passo e os 5 prompts inteiros.
- **Próximo passo:** o Davi manda os clipes do Flow; salvar em `do-flow/N.mp4` e rodar `python3 montar.py QUADROS SAIDA.mp4`: cada clipe entra no lugar do 3D, nos mesmos cortes e com o mesmo som.

Como foi feito: `projeto/corrida.py` (Blender/Cycles, 480 quadros em ~1h10; precisa do `carro.blend` do vídeo anterior, fora do git) → `render.sh` → `mapa.py` → `mixar.py` → `montar.py`. Céu: `belfast_sunset_puresky`, Poly Haven, CC0.

Som: só gravação real, sem música. Motor principal: passagens em Nürburgring (domínio público, **modelo do carro não identificado: não dizer que é um 911**) + 1 s de um 911 GTS 991.2 (CC BY 3.0, crédito na legenda; origem em `sons.json` do vídeo anterior). Falta o ouvido do Davi.
