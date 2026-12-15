# GuDev — Digital Experience 2.0

Demo institucional da própria GuDev (15/12/2026), pedida pelo Davi pra mostrar o nível com Blender + Three.js + GSAP. **Não é o site oficial** (o oficial continua sendo decidido entre `sites/gudev/` e `sites/tv-gudev/`).

## O que tem
1. **Herói:** o logo da GuDev em 3D (Gu em cromo, Dev em laranja anodizado, `_` aceso e piscando). Entra como **pôster renderizado no Blender (Cycles)** e troca sozinho pela peça **ao vivo em Three.js** no 1º gesto ou com a página parada. Mesmo enquadramento nos dois, então não pula. O mouse gira a luz (os reflexos escorregam no cromo); a rolagem aproxima a câmera.
2. **Estúdio:** manifesto que acende palavra por palavra com a rolagem (volta ao subir).
3. **Serviços:** índice que abre (Site sob medida, Google em Dia, Plano mensal, Experiências 3D). Sem preço.
4. **Trabalhos:** no computador, **rolo curvo em WebGL2** (as telas dos sites numa parede côncava; números do design grátis "Norro" do MotionSites, recriado do zero). Rolagem presa, assenta em cada trabalho, arrastar funciona, clique no centro abre o WhatsApp com o nome do trabalho. No celular, cartas com rolagem lateral (layout próprio). Clientes: Katraka, Andrade, Péçaí. O resto é **Conceito**, rotulado.
5. **Tecnologia:** painel com medidas lidas ao vivo (quadros por segundo, triângulos do modelo, tempo de carregamento, densidade de pixels, como o 3D carregou).
6. **Laboratório:** a mesma peça volta; arrastar gira, rolar desmonta (Gu recua, Dev avança, cursor sobe) com rótulos; acabamento do Gu (cromo, ouro, grafite, osso), malha do Blender (wireframe) e girar sozinho.
7. **Contato** e **rodapé** (marca vazada que enche de laranja na rolagem, relógio de São Paulo).

## Performance e acessibilidade
- Three.js (574 KB) fica em `js/cena3d.js`, **separado**: só baixa no 1º gesto, com a página parada (~1,8 s depois do load) ou ao chegar no laboratório.
- Modelo: 984 KB no Blender → 268 KB com meshopt. DPR até 1,5 (1,25 no celular); cai pra 1 se ficar abaixo de 40 fps por 2 s; para de desenhar fora do herói/laboratório e com a aba escondida.
- Movimento reduzido ou economia de dados: fica o pôster; o 3D só com o botão "Ativar o 3D interativo". Sem WebGL: pôster no herói e no laboratório, com aviso.
- Fontes locais (Instrument Serif, Inter Tight, JetBrains Mono), sem pedido externo. JSON-LD `ProfessionalService` só com dados reais.

## Montar
```
npm i --prefix /tmp/gd three@0.170.0 gsap@3.13.0 esbuild
NODE_PATH=/tmp/gd/node_modules node build.mjs     # js/main.js e js/cena3d.js
python3 montar.py                                  # gudev-experience-arquivo-unico.html
```
Blender (modelo + pôsteres): `blender -b --python blender/logo3d.py -- <logo-paths.svg> <saida> 64 gudev/efeitos/hdri/studio.exr 0` e depois `npx @gltf-transform/cli@4 meshopt logo.glb modelo/gudev-logo.glb`. O SVG é `gudev/videos/beyond-digital/projeto/assets/logo-paths.svg`.

## Evidências
Capturas de QA em `qa/` (390, 430, 768, 1024, 1440, 1920). Relatório do Lighthouse e do axe no fim da conversa de 15/12/2026 e no `gudev/00`.

## Falta
- Ver no celular de verdade (o QA daqui roda sem GPU: o fps medido aqui é de renderização por software).
- Decidir se vira o site oficial; se virar, trocar `canonical`/`og` pro domínio final.
