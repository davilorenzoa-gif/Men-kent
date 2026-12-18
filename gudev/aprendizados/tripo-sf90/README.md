# SF90 pro Tripo (18/12/2026)

Imagens de IA do Davi (chat), marca real: **só estudo, nunca case**.

- `folha-6-vistas.jpg`: original (1344×756, cada carro ~400 px).
- `vistas/*.jpg`: cada vista recortada, centrada num quadrado com o mesmo fundo (#ededed) e ampliada 4x pelo Real-ESRGAN (`gudev/ferramentas/nitidez_ia.py`, precisa `pip install onnx`), salva em 1024×1024.
  - Pro `tripo_multiview_to_model`: **front = `frente`, back = `tras`, right = `lado`** (o carro aponta pra direita da foto, então aparece o lado DIREITO do carro). Não temos a outra lateral; o carro é simétrico.
  - `tres_quartos_frente` serve sozinha pro `tripo_image_to_model` se a multivista der ruim.
- `referencia-pecas.jpg`: carro + peças no chão. Não vai pro Tripo; guia do "desmontar" (ordem das peças) e último quadro de vídeo no Flow.
- `conferencia.jpg`: as 6 lado a lado.

Cuidados: a placa branca vazia vira placa no 3D (esconder/trocar no Blender). Parts do Tripo (`generate_parts`) exigem `texture=false`; pra ter peças com textura, gerar com textura e depois `tripo_segment_model`.
