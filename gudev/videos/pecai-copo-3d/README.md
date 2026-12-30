# Péçaí: copo que se monta (3D, 29/12/2026)

`pecai-3d.mp4`: 10 s, 9:16, 1080x1920 (render em 540x960, ampliado), 24 q/s, **sem som**. Blender + simulação própria.
O açaí cai no copo → a calda desce em fio, gruda e escorre pela borda → 2 morangos → 2 bananas → granola em cima e na mesa.

Veio depois de o Davi reprovar o teste do PixVerse ("não estou gostando do resultado, faz em 3D"). Falta a opinião dele sobre este.

## Refazer
Na pasta `projeto/` (precisa de numpy, scipy, scikit-image, numba, opencv):
1. `blender -b -P sdf.py` (formato do açaí e do copo pra calda bater)
2. `python3 goo.py 214` (calda, ~4 min, gera `goo_npz/`)
3. `blender -b -P filme.py -- prepara` (granola; o `granola.json` já vem pronto)
4. `blender -b -P filme.py -- render 1 240 1 14 540 q` (~20 s por quadro sem placa de vídeo, 80 min; pula quadro que já existe)
5. `python3 montar.py`

Trocar rótulo: `rotulo.png`. Cor da calda: `mat_choc` no `base.py`. Tempos: `F_CALDA`, `QUEDA`, `F_GRA` no `filme.py`.

## Pra ficar mais real
Foto do copo de verdade (frente e cima), tamanho e tampa, vídeo da calda caindo, foto da granola, logo em vetor. As referências usadas são fotos de IA do Davi: **o copo ainda não é o produto real**. Depois: render em 1080 com placa de vídeo (Colab), som real e texto/preço.

Tripo: 4 gerações, só o açaí (`d_acai.glb`) foi usado.

## Luz nova (30/12/2026)
`antes-depois.jpg` e `realismo-depois.jpg`: só o quadro final, o vídeo ainda é o antigo. Pra renderizar com ela: `REAL=1` antes do comando do passo 4 (`realismo.py`), e `camera_pos.py` em cada quadro.
