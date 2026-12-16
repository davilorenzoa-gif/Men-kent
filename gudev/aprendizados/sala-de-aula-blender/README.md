# Sala de aula antiga · render de teste no Blender (16/12/2026)

Pedido do Davi: "você consegue fazer isso no Blender?" (print de uma sala de aula antiga em Cycles, vídeo que o Gu mandou).
Feito **por código** no Blender 4.5 sem tela da nuvem (`blender -b`), sem placa de vídeo.

![render](sala-de-aula-render.jpg)

## O que é de onde
- **Poly Haven (CC0, baixado pela API):** `SchoolDesk_01`, `SchoolChair_01`, `wall_clock`, `hanging_industrial_lamp`, `metal_office_desk`, `painted_wooden_cabinet`; texturas `old_wood_floor`, `painted_plaster_wall`, `distressed_painted_planks` (2K).
- **Em código (`cena.py`):** sala, janelões com caixilho, persiana, radiadores, canos, vigas, lousa com sujeira de giz, texto a giz (Kalam), faixa do alfabeto e números (Caveat, fontes OFL do npm @fontsource convertidas pra TTF), murais com papéis, mapa procedural, porta, cabideiro, sol (Nishita) + poeira em volume pros raios de luz.

## Rodar
```
python3 -I baixar.py ph <ids>      # API /files/<id> → gltf 1k + include (precisa User-Agent, senão 403)
blender -b -P cena.py -- <pasta_modelos> <pasta_texturas> <pasta_fontes> saida.png 1600 96
```
Prévia 640 px / 16 amostras: ~25 s. Final 1600×900 / 96 amostras + OIDN: **7min40 em 4 núcleos**.

## Lições
- Caminho relativo de textura quebra depois do `save_as_mainfile` (fica tudo rosa): usar `os.path.abspath`.
- Texto em parede com `rotation=(90°,0,0)` fica de costas pra sala (lê espelhado): usar `(90°,0,180°)` e inverter o x.
- Câmera olhando pra −y: a direita da imagem é −x.
- Os modelos baixados e as fontes não entram no repo (CC0/OFL, baixa de novo).

## Pra virar site
Escola/curso/reforço: quadros da câmera entrando na sala presos à rolagem (receita da PRENSA), nome da escola escrito a giz na lousa. ~100–150 quadros em 960 px dá umas 2–4 h de render aqui.
