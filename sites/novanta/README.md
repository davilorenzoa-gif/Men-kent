# NOVANTA · "uma Ferrari, um mundo" (18/12/2026)

Conceito no estilo do Bayline (@genz.webdeveloper): **um canvas WebGL fixo, o carro 3D sempre na tela e o mundo trocando em volta dele** conforme a rolagem. Marca real (Ferrari SF90): **estudo, nunca case, sem preço**.

## Os 7 capítulos (rolagem em scrub que volta)
1. **Garagem**: porta de aço com "NOVANTA" pintado. Rolar ou **segurar** abre a porta e a câmera entra.
2. **O carro**: volta de 360° com os números contando (1000 cv, 2,5 s, 340 km/h). Dá pra arrastar e girar.
3. **A cor**: 8 tintas. A tinta corre do bico até a traseira (shader sobre a textura do Tripo) e a luz do estúdio muda junto.
4. **Raio-X**: uma linha de luz varre o carro e mostra 5 peças (V8, 2 motores da frente, motor traseiro, bateria, câmbio). As posições são ilustrativas.
5. **Largada**: o semáforo acende na rolagem e o 0–100 acontece em 2,5 s com a curva real (pista, postes e relógio).
6. **Noite**: túnel de arcos. Os botões eDrive e Qualify mudam a luz e o som.
7. **Seu passe**: nome escrito no chão, escolha do dia, cartão do passe e WhatsApp da GuDev.

## Dados reais usados (Ferrari, SF90 Stradale)
1000 cv no total; V8 4.0 biturbo de 780 cv; 3 motores elétricos; bateria de 7,9 kWh; 25 km no modo elétrico; 0–100 em 2,5 s; 340 km/h; câmbio de dupla embreagem de 8 marchas; 4,71 m de comprimento.

## O modelo 3D
- Feito no **Tripo** (conta Pro do Davi), a partir de 1 foto 3/4 (`gudev/aprendizados/tripo-sf90/`). O multivista pede o plano Max.
- Export original: 15 MB, 1,95 milhão de triângulos. Simplificado para 234 mil triângulos, com texturas webp em 2048 e meshopt, ficou com **2,06 MB**. Pipeline: `@gltf-transform` + meshoptimizer.
- Está em base64 em `modelo/sf90.js` (`window.NOVANTA_M`), porque o app não serve `.glb`.
- Limites:
  - É uma malha só, então **as rodas não giram**. Próximo passo: segmentar no Tripo (gasta crédito) ou separar as rodas no Blender.
  - Faróis acesos de verdade ficaram de fora: o modelo não tem o farol no lugar certo.

## Textura (2.0, 18/12/2026, "tá muito estranho essa textura")
A textura do Tripo vem com **luz e reflexo pintados** (manchas claras, retalhos com brilho diferente) e com o mapa de oclusão vazio. O que foi feito, sem gastar crédito:
1. **Malha alisada no Blender** (`ferramentas/liso.py -- 14 0.7`: junta vértices, Laplacian com volume preservado). Mantém as entradas de ar.
2. **Oclusão assada no Blender** (`ferramentas/ao.py`, Cycles, 1024) e posta no canal R do ORM como `occlusionTexture` (`ferramentas/poe_ao.mjs`).
3. **Shader:** a textura só serve de máscara. A tinta vira cor lisa com verniz; o neutro de cima vira vidro preto brilhante; o neutro claro de baixo vira roda de metal; o resto vira pneu/plástico fosco. O mapa de relevo do Tripo saiu (eram riscos).
4. **Normais recalculadas no navegador** (`normaisLisas`): o meshopt guarda normal em 8 bits e o reflexo ficava granulado.
Ordem: `liso.py` → `ao.py` → `poe_ao.mjs` → `gltf-transform optimize ... --compress meshopt --texture-compress webp` → base64 em `modelo/sf90.js`.

## Como mexer
- O bloco `TROQUE AQUI` no topo de `src/novanta.js` tem as cores (`CORES`), as peças do raio-X (`PECAS`) e o `WHATSAPP`.
- Build: `npm i three@0.170.0 esbuild` em qualquer pasta e depois `NODE_PATH=<essa pasta>/node_modules node build.mjs`. Gera `js/novanta.js`.
- Prévia (3,6 MB, várias partes): usar o artifact. Não cabe num arquivo único abaixo de 2 MB.

## Verificado
- No Playwright (swiftshader), em 1440×900 e 390×844, os 7 capítulos aparecem sem erro no console.
- Não testado: celular de verdade (fluidez e aquecimento), som e o botão de segurar no toque.

## Falta
- O Davi ver no celular.
- Rodas girando (segmentação).
- Se virar vitrine de cliente: trocar o carro por um de loja real, com foto e modelo próprios.
