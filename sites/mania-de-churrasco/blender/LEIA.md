# 3D a partir de foto (em andamento, 26/12/2026)
O Davi achou o hambúrguer feito em código irreal: trocar por foto real -> Tripo -> Blender.
- Fotos de entrada em `fotos/` (Angus Crispy e short-rib com osso, do cardápio da própria rede, recortadas em fundo cinza).
- Tripo v3.1, 1 geração cada: burger `01a2b4c4-08dc-7ed0-878f-15f14e892907`, carne `01a2b4c3-964e-7e1c-b67d-e27312f92616`.
- O Cloudflare do Tripo bloqueia o download daqui (403, até a miniatura): o Davi baixa o GLB no tripo3d.ai e manda no chat.
- Depois: reduzir a malha, cortar o burger em camadas, animar no Blender e trocar `src/burger.js` e a carne pronta.
