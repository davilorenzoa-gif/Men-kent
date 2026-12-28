# 911 · Corrida na chuva (28/12/2026)

Vídeo pessoal do Davi (nunca case da GuDev). Meta: o nível da referência do @rabbitchyy, em que o 3D guia e a IA de vídeo dá o realismo.


**Versão principal: `911-corrida-realista-so-corrida.mp4`** (18,25 s, 1080x1920): as imagens que o ChatGPT Astra deixou com cara de foto, postas em movimento. A versão com *Do I Wanna Know?* (Arctic Monkeys) foi entregue no chat e **fica fora do git** (música de terceiro).

Como: as imagens batem com o quadro 3D, então `projeto/mascaras.py` exporta máscara dos carros e câmera, e `projeto/animar.py` projeta a foto no corredor da pista (a mata e os postes andam em ciclos de 32 m, a distância entre postes), prende o reflexo à câmera, corre a textura do asfalto e move cada carro numa camada. A passagem na frente da câmera (14,9 a 15,4 s) é o 3D puro no borrão. Ordem: `mascaras.py` → `limpa5.py` → `animar.py` → `mapa_musica.py` → `mixar.py` → `juntar_musica.py` → `montar_musica.py`. Imagens em `imagens-astra/`.

Som: 911 GTS 991.2 de verdade (Armytrix, CC BY 3.0) em 7 aceleradas + corrida em Nürburgring (modelo não identificado: não dizer que é 911). Cortes na batida, passagem em 15,1 s. **Melhorar depois:** duas gravações longas de 911 GT3 RS no Wikimedia Commons (YouTube `otznJ2rBoks` e `1t2wz1iLHJ4`, licença Creative Commons conferida na página do YouTube em 28/12); o Commons recusou o download 3 vezes (limite do IP da nuvem).

Legenda do post: crédito "Som: Porsche Carrera GTS with Armytrix exhaust, ARMYTRIX, CC BY 3.0" e rótulo de conteúdo de IA. Falta o Davi ver e ouvir no celular.

- `911-corrida-previa-3d.mp4`: prévia de 16 s, só 3D + som. **Não é o final.**
- `guias-pro-flow/1..5.mp4`: planos de 4 s que entram como vídeo guia no Google Flow (plano pago do Davi).
- `PROMPTS-FLOW.md`: passo a passo e os 5 prompts inteiros.
- **Próximo passo:** o Davi manda os clipes do Flow; salvar em `do-flow/N.mp4` e rodar `python3 montar.py QUADROS SAIDA.mp4`: cada clipe entra no lugar do 3D, nos mesmos cortes e com o mesmo som.

Como foi feito: `projeto/corrida.py` (Blender/Cycles, 480 quadros em ~1h10; precisa do `carro.blend` do vídeo anterior, fora do git) → `render.sh` → `mapa.py` → `mixar.py` → `montar.py`. Céu: `belfast_sunset_puresky`, Poly Haven, CC0.

Som: só gravação real, sem música. Motor principal: passagens em Nürburgring (domínio público, **modelo do carro não identificado: não dizer que é um 911**) + 1 s de um 911 GTS 991.2 (CC BY 3.0, crédito na legenda; origem em `sons.json` do vídeo anterior). Falta o ouvido do Davi.
