# Prato na mesa: o lanche em 3D e em realidade aumentada (24/12/2026)
A pessoa gira o lanche com o dedo e toca em **"Ver na minha mesa"**: a câmera abre e o lanche aparece na mesa dela, em **tamanho real** (12 cm). O pedido no WhatsApp fica sempre na tela. Hamburgueria fictícia ("Chapa").

- **De onde veio:** @neural.scales vende isso de porta em porta (TikTok 7706665276363771156 e 7704727768646323477). Refeito do zero.
- **Celular:** https://claude.ai/artifact/D33xzXEBNvUp76QTr2Zfu6 (privado do Davi). Ali dá pra ver o 3D. **A câmera deve precisar do link do Netlify**: o visualizador do Android baixa o arquivo por um endereço público, e o artifact é privado.
- **Câmera ainda NÃO testada em celular nenhum.** Testado daqui: 3D, giro, medida do modelo, aviso sem câmera, 360/390/768/1440 sem erro nem sobra de tela.
- **iPhone:** o `model-viewer` cria o arquivo da Apple (USDZ) na hora do toque; não precisa de arquivo separado. **Dentro do Instagram** a câmera costuma ser bloqueada: a página avisa pra abrir no Safari/Chrome.
- **Peso:** foto de espera 47 KB; depois da página pronta vêm o motor (1 MB, ~300 KB comprimido), o lanche (1,4 MB) e a luz (107 KB).

## Fazer com o prato de um cliente
1. **Uma foto boa**: em 3/4, prato inteiro, luz da janela, fundo liso. O lado que não aparece na foto é **inventado** pela IA. Pra cliente de verdade, melhor várias fotos em volta ou escanear com o Scaniverse, e o dono aprova antes de ir pro ar.
2. Tripo, foto → 3D (v3.1, textura e PBR), exportar GLB. Uma geração por prato. O GLB vem comprimido: `npx @gltf-transform/cli dequantize m.glb d0.glb`.
3. **Medir o prato com régua** e rodar `blender -b -P preparar.py -- d0.glb 0.12 modelo 100` (largura em metros; giro que deixa o lado bonito na frente).
4. Tirar a foto de espera (`modelo/cartaz.webp`, no console: `document.querySelector('model-viewer').toDataURL('image/webp', .86)`) e trocar o bloco `TROQUE AQUI`.

**Serve pra:** hambúrguer, bolo, açaí na barca, móvel, vaso, luminária: coisa em que **tamanho** é dúvida. **Não serve pra:** líquido transparente, fio de macarrão, vidro, e cardápio inteiro (1 a 3 campeões de venda bastam).
**Vende mais?** Não prometer. Um estudo mostra mais desejo e intenção de compra; um teste em restaurante na Holanda não achou aumento no valor do pedido (links em `gudev/aprendizados/pesquisa-profunda-2026-12-24.md`).

**Créditos:** `@google/model-viewer` 4.4.0 (Apache 2.0), foto de origem Unsplash (a do king-carnivoro da King Lanches), 3D no Tripo (1 geração), luz `comfy_cafe` do Poly Haven (CC0), Mona Sans (OFL).
