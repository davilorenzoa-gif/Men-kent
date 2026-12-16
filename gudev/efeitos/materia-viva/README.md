# Matéria Viva (16/12/2026)

Uma peça 3D (um "a" geométrico) que **troca de matéria na rolagem**: vidro → cromo → laca preta → metal jateado → cerâmica. A troca é uma **frente** que atravessa a peça, torta pelo ruído, com uma ondulação que levanta a malha onde a frente passa. A peça para em cada matéria (a frente só anda no miolo de cada trecho) e a rolagem volta junto.

**De onde veio:** reel da Active Theory "a study in transformation" (@activetheory, jun/2026), visto em quadros. Nada do código deles; tudo do zero.

**Como funciona:** um `MeshPhysicalMaterial` com `onBeforeCompile` que troca cor, metal, rugosidade, transmissão e verniz **por fragmento** (mistura "de" e "para" pela frente). Grão do jateado e ondulação são bump calculado por derivada de tela (`dFdx`/`dFdy`), sem textura. Malha tesselada (`TessellateModifier`) pra ondulação ter vértice. Luz: `RoomEnvironment` (estúdio de softboxes em código): o cromo com o HDRI `studio.exr` ficou preto, ele precisa de luz forte pra refletir.

**Trocar:** lista `MATERIAS` no topo de `src/app.js` (cor, metal, rug, trans, verniz, grão) e a forma (`fora`/`furo`, pontos com canto redondo). Para o logo do cliente, trocar os pontos pelo contorno do logo.

**Montar:** `npm i --prefix /tmp/mv three@0.170.0 esbuild && NODE_PATH=/tmp/mv/node_modules node build.mjs` → `index.html` (517 KB, arquivo único, abre offline).

**Nichos:** vidro (perfumaria, ótica, skincare), cromo (automotivo, relojoaria), laca (barbearia premium, bar), jateado (oficina, ferramenta), cerâmica (clínica, arquitetura, café). Bom de abertura com a **inicial do cliente**.

Testado em 1440×900 e 390×844 (Chromium/SwiftShader), sem erro no console. Falta ver num celular de verdade (desempenho da transmissão).
