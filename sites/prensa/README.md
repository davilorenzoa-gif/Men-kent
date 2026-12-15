# PRENSA · sucos prensados a frio (conceito, 15/12/2026)

Pedido do Davi: "um site estilo os que viralizam no TikTok, use o que for necessário".
Marca **fictícia** (nunca case). Preços, prazos e sabores são de exemplo e estão marcados.

## A ideia
O formato que mais viraliza no TikTok de site (`07`, seção "TikTok: vídeos de site com animação": @webloved 965 mil, @wearebrand.io 785 mil, @webforge6, @steve8708; e os 10 estilos do @rashad.ashur) é **um produto 3D que se monta enquanto você rola**, preso na tela, com o texto trocando por capítulo. Lá eles usam vídeo de IA. Aqui **não tem vídeo de IA nenhum**: a cena foi renderizada no **Blender** (Cycles) com **frutas escaneadas de verdade do Poly Haven (CC0)**. Vantagem: o produto é sempre o mesmo em todos os quadros (sem o "fantasma" do Flow), a câmera é medida e dá pra re-renderizar qualquer sabor.

## Momentos (régua do 911)
1. **Abertura:** o nome PRENSA enche de suco com o carregamento real dos quadros e uma placa prensa as letras; a tela sobe.
2. **Sequência presa (o WOW viral):** 96 quadros 1000 px com fundo transparente. 7 frutas reais giram em volta da garrafa, uma por uma mergulham no gargalo, o suco sobe, a tampa desce rosqueando e a câmera aproxima. Scrub que volta, mistura entre quadros, mola de 0,18 por quadro. Contador "frutas na garrafa 0/7", ml e régua lateral seguem **o mesmo relógio do Blender** (`estado()` = `pose()` do `cena.py`). Painel creme varre da esquerda junto com a tampa (o "painel de cor" do X-Ray do rashad).
3. **Faixas** em duas direções, aceleram com a rolagem.
4. **Sabores (Verde, Rubi, Sol):** cortina da direita pra esquerda presa à rolagem; parallax por camada com os números do **Blendy** (MotionSites smoothie-slider: palavra 0,40, garrafa 0,15, fruta 0,55, canto 0,75), frutas boiando 3,6 a 5 s. Estrutura de "garrafa no centro, fundo e líquido trocam por versão" do **Taboa** (Profitize, só olhado, sem cópia).
5. **Como é feito:** trilho horizontal preso, frutas girando com a rolagem, barra de progresso.
6. **Monte o seu (interativo):** toca até 4 frutas, cada uma voa até o gargalo; **segura pra prensar** enche a garrafa (render em 2 camadas: vidro/rótulo + suco neutro tingido no canvas com a média das cores), com onda no topo e bolhas; pronto → pedido pro WhatsApp com as frutas.
7. **Fecho:** a placa desce e prensa a palavra PRENSA pela rolagem; o suco pinga das letras.

## Arquivos
- `index.html`: o site (JS puro, sem biblioteca).
- `img/q/`: 96 quadros da sequência (1000 px, WebP com alfa).
- `img/garrafa-*.webp`, `img/camada-*.webp`, `img/frutas/*.webp`: renders.
- `preparar.py`: converte os PNG do Blender nesses arquivos.
- `montar.py`: gera `prensa-arquivo-unico.html` (quadros em 520 px, qualidade 50: 1,8 MB).
- `blender/cena.py` (cena da garrafa: `seq` / `still`, camadas `CAMADA=vazia|suco`), `blender/fruta.py` (fruta recortada), `blender/rotulo.py` (rótulos kraft). Os modelos ficam fora do repo: baixar pela API do Poly Haven (`food_kiwi_01`, `food_lime_01`, `lemon`, `food_apple_01`, `food_pomegranate_01`, `food_ginger_01`, `food_pears_asian_01`, `food_lychee_01`, glTF 2k).
- Render: ~19 s por quadro de 1000 px / 40 amostras em 4 núcleos (96 quadros ≈ 30 min).

## Pra virar cliente de verdade
Trocar garrafa, rótulo (`rotulo.py`) e frutas pelos produtos reais (casa de suco, açaí, drinks, cosmético em frasco), cor do suco em `SABORES` do `cena.py`, re-renderizar e trocar textos, preços e WhatsApp (`WA` no `index.html`, hoje o da GuDev).
Celular (artifact em vários arquivos, quadros em 1000 px): https://claude.ai/artifact/AxruagnrMFeywCBFMLgf5Y
