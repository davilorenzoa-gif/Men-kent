# Péçaí: copo que se monta (3D, 29/12/2026)

`pecai-3d.mp4`: 10 s, 9:16, 1080x1920 (render em 720x1280, ampliado), 24 q/s. **`pecai-3d-com-som.mp4` é o de postar**; `pecai-3d.mp4` é o mesmo sem som. Blender + simulação própria.
O açaí cai no copo → a calda desce em fio, gruda e escorre pela borda → 2 morangos → 2 bananas → granola em cima e na mesa.

Veio depois de o Davi reprovar o teste do PixVerse ("não estou gostando do resultado, faz em 3D"). Falta a opinião dele sobre este.

## Refazer
Na pasta `projeto/` (precisa de numpy, scipy, scikit-image, numba, opencv):
1. `blender -b -P sdf.py` (formato do açaí e do copo pra calda bater)
2. `python3 goo.py 214` (calda, ~4 min, gera `goo_npz/`)
3. `blender -b -P filme.py -- prepara` (granola; o `granola.json` já vem pronto)
4. `REAL=1 blender -b -P filme.py -- render 1 240 1 20 720 q` (~32 s por quadro sem placa de vídeo, 2h10; pula quadro que já existe. Tarefa em segundo plano para em 2 h: rodar de novo que continua)
5. `python3 montar.py`

Trocar rótulo: `rotulo.png`. Cor da calda: `mat_choc` no `base.py`. Tempos: `F_CALDA`, `QUEDA`, `F_GRA` no `filme.py`.

## Pra ficar mais real
Foto do copo de verdade (frente e cima), tamanho e tampa, vídeo da calda caindo, foto da granola, logo em vetor. Depois: render em 1080 com placa de vídeo (Colab), som real e texto/preço.

Tripo: 4 gerações, só o açaí (`d_acai.glb`) foi usado.

## Luz nova (30/12/2026)
`antes-depois.jpg` e `realismo-depois.jpg`: comparação da luz no quadro final. (Aplicada no vídeo atual.)

## Copo de verdade (30/12/2026, versão que vale)
O Davi: "o maior problema é o copo, tá como se fosse transparente". O transparente era invenção das fotos de IA. Agora é o **copo G de papel "não é só açaí"**, do cardápio (`copo-real.jpg`, comparação em `copo-antes-depois.jpg`). `estampa.py` planifica a foto (`foto-copo-g.jpg`, `copo-g.webp` ampliado 4x); `copo_papel()` no `base.py` faz papel, borda enrolada e fundo.
Mudou o formato do copo: **refazer `sdf.py` e `goo.py` antes de renderizar**. Render com `REAL=1`.
Pra gráfica ou close: pedir a arte do copo em PDF (o @ pequeno embaixo veio da foto e está borrado).

## Vídeo refeito: folhinhas, morango e granola (30/12/2026, versão principal)
`pecai-3d.mp4` e `quadro-final.jpg` já são com o copo G, a luz nova e:
- **Cálice do morango** (`calice()` no `pecas.py`): morango cortado ao meio tem o cálice cortado junto, então as sépalas só saem pros lados e pra trás, nunca na frente do corte. Nervura, ponta fina, base mais clara, cabinho, e a folha deita por cima da fruta sem atravessar.
- **Granola** (`floco`, `pedaco`): floco de aveia com vinco e borda rachada, torrão colado com mel, amêndoa e passa; muita variedade de tom por pedaço.
- Morango, banana e açaí com as texturas do Astra (`../pecai-coreia/texturas-astra/`); calda e açaí escurecidos (com a luz nova estavam caramelo e cinza).
Falta: o Davi aprovar e texto/preço.

## Som (30/12/2026)
Só gravação real, sem música: massa de pão batendo na bancada (açaí e bananas), líquido sem o agudo (calda), pousos molhados (morangos), **um grão de cereal seco pra cada um dos 74 pedaços de granola**, no quadro em que ele encosta (`granola.json`), e cozinha baixinha ao fundo. −18 LUFS (é detalhe, não anúncio gritado).
Licenças em `som/sons/sons.json` (domínio público e Mixkit): pode anúncio, sem crédito. Os áudios não estão no git (Mixkit não deixa redistribuir solto): baixar pelo id com `buscar_som.py`.
Refazer em `som/`: `python3 mapa.py`, depois `mixar.py` e `avaliar.py` da skill `real-world-sound-design`.
O Claude não ouve: passou na medição e no segundo ouvido; falta a ficha `AVALIACAO-AUDITIVA.md`.
