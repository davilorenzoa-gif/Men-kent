# CÍRCULO (17/12/2026)

Conceito, nunca case. Pedido do Davi: "site de 2 páginas, carros 3D num círculo que gira na rolagem; na outra muda drasticamente pra roupa: camisas no cabide, passando na rolagem e dizendo do que são feitas". Ideia: clube privado de alto poder aquisitivo; o membro compra o carro e ganha direito ao guarda-roupa (roupas e tênis).

- `index.html` (garagem): 3 carros 3D (Ferrari 458, Conceito Nº 4, Fusca) num anel. Abre vista de cima (o círculo inteiro), a rolagem desce a câmera até a altura dos olhos e gira o anel com pausa em cada carro. Ficha com dados, troca de pintura (Rosso Corsa, Nero, Bianco, Giallo) e arrastar pra girar.
  - **Realismo (2ª rodada, "tá muito irreal"):** fotos reais da 458 do Commons como referência. Estúdio com softboxes compridas como mapa de reflexo (as faixas brancas na lataria), piso espelhado de verdade (Reflector) com véu escuro, sombra do holofote + oclusão embaixo do carro, pintura sólida com verniz (Rosso Corsa sem metal), vidro fumê, rodas escuras, interior escuro, lente longa e baixa (22°), AgX, bloom leve, vinheta e grão.
  - Bug resolvido: com meshopt (quantização), `Box3.setFromObject(m)` erra a caixa do CarConcept (o carro flutuava). Usar `setFromObject(m, true)`.
- `guarda-roupa.html` (página 2, creme/linho, Newsreader): arara de latão, 5 peças em cabide de madeira, **tecido simulado (Verlet)** preso no cabide, trama desenhada em código (malha, piquet, linho, oxford, flanela) com relevo e brilho de tecido (sheen), sombra na parede. Rolar passa pelas peças (o vento da passagem balança), o cursor empurra o pano, a etiqueta conta fibra, trama, peso, toque e cuidado e "liberada com" qual carro. Cortina creme/preta entre as páginas.
- Dados no bloco `TROQUE AQUI` de `src/carros.js` e `src/roupas.js`. WhatsApp da GuDev. Coleção e textos ilustrativos (avisado no rodapé).
- Modelos: `modelo/*.js` (GLB em base64, porque o app não serve .glb). Ferrari dos exemplos do three.js (vicent091036, **licença a confirmar**), CarConcept da Khronos (base CC0), Fusca de soujagah (CC BY 4.0, crédito no rodapé).
- Build: `npm i --prefix /tmp/clube-build three@0.170.0 esbuild && NODE_PATH=/tmp/clube-build/node_modules node build.mjs`. Recomprimir modelo: `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024 --simplify false --palette false` (sem `--palette false` a Ferrari perde os materiais).
- Pesado demais pro arquivo único (~7,6 MB): no celular, usar o artifact.
- Falta: o Davi ver no celular; tênis na página 2 (dá pra usar o modelo do `sites/sola`).
