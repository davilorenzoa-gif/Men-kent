# CURVA · torrefação de café de montanha (conceito GuDev, 11/12/2026)

**Conceito, nunca case.** Marca, lotes e textos são fictícios. Feito na "masterclass" (missão prática): escolher um segmento com potencial visual, estudar referências premiadas reais e construir um site completo com animação de verdade.

Prévia que abre offline no celular: `curva-arquivo-unico.html` (1,33 MB, fontes e fotos dentro).
No celular: https://claude.ai/artifact/41Msp1UoVziyT6gMZSfjpP

## Por que torrefação
Café tem processo com começo, meio e fim que dá pra **mostrar** (o grão muda de cor, estala, vira pó) e um gesto de prova que dá pra **fazer** (quebrar a crosta da xícara). É o mesmo motivo do Spyker ("um dia com o carro") e do Delta Cafés ("do grão à xícara") no Awwwards de nov/dez 2026.

## Referências (dados do Awwwards; sites ao vivo não abrem daqui)
| Referência | O que veio dela |
|---|---|
| Delta Cafés (SOTD 13/11/2026) | Storytelling do grão à xícara e o marrom profundo (#35221A) |
| Dialed Coffee (HM 15/11/2026) | Produto em WebGL e um gesto com líquido; aqui virou a crosta da xícara |
| Spyker Cars (SOTD 30/10/2026) | Narrativa presa ao tempo (manhã → noite); aqui é a torra de 0:00 a 11:20 |
| Agrumea Farm (SOTD 05/11/2026) | Hero 3D + Lenis só no PC, página de produto clara |
| Casa Momo (SOTD 02/12/2026) | Duas cores e calma nas seções de texto (lotes, dúvidas) |
| Curva de torra (gráfico de torrefador real) | A linha de temperatura e a taxa de subida (RoR) como protagonistas, igual ao software de torra |

## Direção
- **Paleta vem do próprio grão:** cru `#d3d4b4` → amarelo `#e3d4a3` → canela `#c99862` → marrom `#7a4a2c` → escuro `#1f140e`; papel kraft `#f2ece0`; brasa `#b93d17` só em ação (botão, marco, crack).
- **Tipografia:** Big Shoulders Display (condensada de cartaz industrial, cara de etiqueta de saca) + Hanken Grotesk (leitura).
- **Sem gradiente decorativo:** a única transição de cor é o fundo da seção da torra, que é o próprio grão mudando.

## Os 3 WOWs
1. **A torra na rolagem** (`src/torra.js` + `src/graos.js`): 200 grãos 3D (Three.js InstancedMesh, HDRI "studio" do Poly Haven) giram no tambor e mudam de cor pela temperatura real; a curva de temperatura e a RoR se desenham pelo tempo; o fundo inteiro torra junto (verde → canela → escuro); o 1º crack estala (som sintetizado opcional) e a descarga derruba os grãos. O mouse empurra os grãos.
2. **O moedor** (`src/moedor.js`): anel arrastável com inércia e trava (ou setas do teclado) escolhe a moagem de 8 métodos; o pó cai em partículas e faz monte com avalanche; ficha compara com algo da cozinha ("areia de praia", "sal grosso") e dá a receita.
3. **A prova da xícara** (`src/prova.js`): arrastar a colher quebra a crosta de verdade (o canvas mede quanto foi quebrado); passou de 30%, sobe o aroma e as notas do lote voam pra ficha.

Fecha no **pedido** (`src/pedido.js`): lote + moagem + peso montam o rótulo do pacote kraft, o carimbo "TORRADO PRA VOCÊ" bate, e o botão monta a mensagem do WhatsApp (sem preço inventado: pergunta preço e frete).

## Stack
JS puro + esbuild. GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG), Three.js 0.170, Lenis 1.1.13 (só PC), Canvas 2D, Web Audio. HDRI embutido em base64 e lido com `EXRLoader.parse` (sem fetch: lição do Fio).

## Como gerar
```
cd sites/curva && npm install && node build.mjs          # src/ → index.html
python3 gudev/ferramentas/arquivo_unico.py sites/curva /tmp/curva.html
python3 gudev/ferramentas/embute_google_fonts.py /tmp/curva.html sites/curva/curva-arquivo-unico.html
```
`DEV=1 node build.mjs` gera sem minificar (foi assim que acharam os erros de TDZ).

## Fotos e créditos
- Cafezal: "Carmo de Minas Cafezal" (panoramio), Josué Marinho, CC BY 3.0 (cortada pra tirar a data)
- Torrador: "A Toper coffee roasting machine", Robert-brook, CC0
- Prova: "Coffee Cupping-1", Visitor7, CC BY-SA 3.0
- Luz 3D: HDRI "studio" do Poly Haven, CC0
Créditos completos em `img-orig/creditos.json` e no rodapé.

## O que foi verificado
- Playwright 390 (celular com toque), 768, 1024, 1440: sem erro de página, sem rolagem lateral.
- Movimento reduzido: estados parados, tudo legível, sem erro.
- Interações: arrastar o anel, teclado (End, setas), quebrar a crosta, escolher lote/peso, mensagem do WhatsApp correta, FAQ.
- Arquivo único offline (`file://`, rede bloqueada): zero pedido externo, fonte e fotos carregam.

## O que NÃO foi verificado
- FPS num celular real (o Chromium daqui renderiza WebGL por software).
- Som de verdade no ouvido, Safari do iPhone.

## Autocrítica
- A crosta da xícara ainda é chapada perto do resto; dava pra ter relevo (normal map) e brilho.
- O gráfico da torra fica pequeno no celular; o texto foi aumentado, mas a leitura da RoR ali é só decorativa.
- Os dados dos lotes (altitude, notas) são plausíveis, mas inventados: num cliente real, tudo isso vem do produtor.
- O WhatsApp vai pro número da GuDev (conceito).
- Spline, Rive, React Three Fiber e Motion não foram usados: a cena pedia JS puro.
