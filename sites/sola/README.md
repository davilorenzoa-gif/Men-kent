# SOLA · vitrine espacial de tênis (conceito, 13/12/2026)

Loja de tênis **fictícia**. Conceito da GuDev, nunca case. Pedido do Davi: "faz um do Vellum, mas só tome esse site como base, mude algumas coisas".

## De onde veio
- **Base: Vellum (`turntable-shop`, MotionSites, grátis).** Copiados só os números do método: giro de 0,42°/px, inércia 0,945, segue o cursor ±26° a 6% por quadro, volta de entrada de 1,5 s, painéis de vidro que flutuam (1,1 a 2,2 rem) e se arremessam (mola 0,09, amortecimento 0,82), quadro de 140 × 78,5 rem, tira de vistas e arco de luz no anel. Nada de código, imagem ou vídeo deles.
- **O que mudou:**
  - o vestido num vídeo de modelo virou um **tênis 3D de verdade**, que gira de qualquer ângulo;
  - em vez de uma cor só, **cada parte pinta separada** (cabedal, detalhes, sola, cadarço), com 6 cores cada;
  - **"Ver a sola"**: o tênis vira de barriga pra cima e o arraste gira a sola como um mostrador;
  - **abertura**: o anel de luz se desenha com o carregamento, o tênis cai, bate e quica;
  - a tira ganhou a vista da sola, e as miniaturas são renderizadas na cor atual;
  - a sacola monta o pedido parte por parte e fecha pelo WhatsApp;
  - paleta grafite quente com luz âmbar e a palavra gigante "SOLA" atrás, tingida pelo cabedal.

## Licenças
- Tênis: "Materials Variants Shoe", Shopify, Khronos glTF Sample Assets, **CC BY 4.0** (crédito no rodapé da página). As 3 variantes de textura viraram máscaras das partes (`ferramentas/preparar_tenis.py`).
- HDRI `studio` do Poly Haven (CC0). Fontes: Archivo (variável) e Geist Mono (OFL).

## Dados de exemplo
- Preço **R$ 389** marcado "preço de exemplo". O WhatsApp é o da GuDev (5511964650141). Se virar cliente, trocar em `LOJA` no topo de `src/app.js`; as cores ficam em `PARTES`.

## Como montar
```
npm i --prefix /tmp/sola-build three@0.170.0 esbuild
NODE_PATH=/tmp/sola-build/node_modules node build.mjs   # gera js/app.js
python3 montar.py                                      # gera sola-arquivo-unico.html (1,68 MB)
```
O modelo é refeito com `python3 -I ferramentas/preparar_tenis.py <MaterialsVariantsShoe.glb> modelo`.

## Conferido (Playwright, 13/12/2026)
- Testado em 1440×900, 1024×768, 768×1024, 390×844 e 360×640, sem erro no console.
- Funcionaram: pintar as 4 partes, arrastar com inércia, ver a sola, numeração, pôr na sacola, gaveta e mensagem do WhatsApp montada.
- **Não conferido:** giro do celular (deviceorientation) e toque num aparelho de verdade.
