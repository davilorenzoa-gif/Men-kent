# PRENSA · sucos prensados a frio (conceito, 15/12/2026) · versão 2.0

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

## 2.0 (mesmo dia, "faz uma 2.0 ainda melhor")
- **Cena nova, 144 quadros:** abre num close do kiwi (teleobjetiva 100 mm, f/2.2) e recua até a garrafa; 6 frutas diferentes (a 1.0 tinha kiwi e limão repetidos, parecia duplicado); cada fruta que entra **espirra 12 gotas de suco** com física (gravidade, 6 s de "tempo de filme"); no fim a garrafa **sua de gelada** (650 gotinhas no vidro) e dá uma volta inteira enquanto a tampa rosqueia.
- **Etiquetas presas às frutas:** o Blender exporta a posição de cada fruta na tela em todos os quadros (`blender -b -P cena.py -- json pos.json verde` → `img/posicoes.js`); o site prende "Kiwi", "Limão"... com ponto e linha, que somem quando a fruta mergulha. No computador nunca ficam por cima do texto.
- **Sabores com giro 360°:** 24 vistas por sabor (lente 72 mm, 900 px), arrastar gira com inércia e a rolagem também gira a garrafa da vez.
- **Seu nome no rótulo:** o rótulo da garrafa do "Monte o seu" tem uma faixa vazia; uma 2ª renderização com a faixa em magenta vira a máscara. O nome digitado é escrito num papel reto e **enrolado no cilindro coluna por coluna** (`asin`), com as frutas escolhidas embaixo, e vai junto no pedido do WhatsApp.

## Arquivos
- `index.html`: o site (JS puro, sem biblioteca).
- `img/q/`: 144 quadros da sequência (1000 px, WebP com alfa). `img/posicoes.js`: posição das frutas por quadro.
- `img/giro/<sabor>/g00..g23.webp`: as 24 vistas de cada sabor.
- `img/garrafa-*.webp`, `img/camada-*.webp`, `img/frutas/*.webp`: renders.
- `preparar.py`: converte os PNG do Blender nesses arquivos.
- `montar.py`: gera `prensa-arquivo-unico.html` (1 quadro a cada 2, 460 px, e 12 vistas por sabor, pra caber em ~2 MB).
- `blender/cena.py` (modos `seq`, `still`, `giro` (com `LENTE=72`) e `json`; camadas `CAMADA=vazia|suco`, rótulo `ROTULO=label_nome.png|label_mascara.png`), `blender/fruta.py` (fruta recortada), `blender/rotulo.py` (rótulos kraft). Os modelos ficam fora do repo: baixar pela API do Poly Haven (`food_kiwi_01`, `food_lime_01`, `lemon`, `food_apple_01`, `food_pomegranate_01`, `food_ginger_01`, `food_pears_asian_01`, `food_lychee_01`, glTF 2k).
- Render: ~22 s por quadro de 1000 px / 40 amostras em 4 núcleos (144 quadros ≈ 55 min); giro ≈ 12 s por vista.

## Pra virar cliente de verdade
Trocar garrafa, rótulo (`rotulo.py`) e frutas pelos produtos reais (casa de suco, açaí, drinks, cosmético em frasco), cor do suco em `SABORES` do `cena.py`, re-renderizar e trocar textos, preços e WhatsApp (`WA` no `index.html`, hoje o da GuDev).
Celular (artifact em vários arquivos, quadros em 1000 px): https://claude.ai/artifact/AxruagnrMFeywCBFMLgf5Y
