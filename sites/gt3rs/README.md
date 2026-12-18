# 911 GT3 RS · The Art of Performance (18/12/2026)

Estudo de design (marca real: **nunca case, sem brasão, sem preço**). Pedido: "MISSÃO: PORSCHE 911 GT3 RS — DIGITAL EXPERIENCE". Pesquisa e direção em `DIRECAO.md`.

**Celular:** https://claude.ai/artifact/6HTx7q3Mwre7A5ZZjgL5Vj · arquivo único `gt3rs-arquivo-unico.html` (1,72 MB, abre offline; `python3 sites/gt3rs/ferramentas/montar.py sites/gt3rs sites/gt3rs/gt3rs-arquivo-unico.html`).

## Ideia
A barra de luz da lanterna traseira é a linha do site: a linha do carregamento pousa na lanterna, vira o progresso da rolagem e fecha o site esticada.

## Capítulos
1. **Ignição**: foto do Flow + profundidade (Depth Anything V2 Small) em WebGL2: revela pela luz, paralaxe de profundidade, dolly na rolagem. Título em Roboto Flex com o eixo de largura como velocidade.
2. **Exterior**: foto real (Commons), 5 pinos ligados à lista (radiador central, lâminas no para-lama, splitter, entradas, saídas); o 6º (aletas do teto) só na lista.
3. **Túnel de vento** (WebGL2 puro): asa de dois elementos com pescoço-de-cisne, endplates translúcidas, ~1.000 linhas de fluxo (520 no celular), modos Normal/DRS/Airbrake. A rolagem é a velocidade (até 296 km/h); carimbos 409 kg a 200 e 860 kg a 285. Aviso: fluxo ilustrativo.
4. **Motor**: rpm até 9.000 com 7 marchas, luzes de troca, som sintetizado (botão Som).
5. **Freios**: desenho em escala dos discos (408×36 / 380), pistões.
6. **Cockpit**: painel com botão Track Screen que limpa as telas laterais.
7. **Nordschleife**: traçado real (OpenStreetMap, ODbL), cronômetro até 6:49.328, nomes das curvas.
8. **Galeria**: fita horizontal (computador) / deslizar (celular), lightbox com teclado e gesto; cada foto diz se é IA ou real.
9. **Ficha técnica**: só números oficiais, cada grupo com o link da fonte.
10. **Fim**: comunicado oficial, Ligar de novo, "Quero um site assim" (WhatsApp da GuDev).

## Escolhas
- **Sem carro 3D:** os "992 GT3 RS" grátis do Sketchfab parecem extraídos de jogo e o download pede login. O briefing pedia "não invente um veículo deformado": as fotos fazem o papel do carro, e o 3D fica com a asa, que dá para modelar com precisão.
- Three.js ficou de fora (670 KB para uma cena só). GSAP 3.13 + ScrollTrigger + Lenis (desligado no movimento reduzido).
- Instagram ficou de fora da pesquisa (token da Meta vencido).

## Licenças
- Fotos de rua: OWS Photography, Wikimedia Commons, CC BY 4.0, reduzidas.
- Imagens de estúdio: Google Flow (Davi), emblema desfocado.
- Traçado: © colaboradores do OpenStreetMap (ODbL).
- Fontes: Roboto Flex e JetBrains Mono (OFL).
- Profundidade: Depth Anything V2 Small (Apache 2.0).

## QA (18/12/2026, Playwright/SwiftShader)
- 390, 768, 1024 e 1440: sem estouro lateral e console sem erro.
- Funcionam: modos do túnel, Track Screen, índice, lightbox (setas/Esc), pinos e Ligar de novo; movimento reduzido também.
- Arquivo único testado em file://.
- **Não verificado:** celular de verdade (GPU real, giroscópio, som) e desempenho medido do túnel num aparelho fraco.

## Falta
- O Davi ver no celular.
- Se virar peça pública, trocar as imagens de estúdio de IA por fotos licenciadas.
