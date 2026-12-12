# Aula 1 · Quando usar 3D

**Em uma frase:** 3D entra quando o objeto ou a luz **são** o produto; no resto, foto real e 2.5D resolvem melhor e mais leve.

## A pergunta
> "Uma foto ou camadas 2.5D mostram isso igual?" Se sim, não é 3D.

## Condiz
- Metal, vidro, joia, relógio, carro, fone, garrafa (o reflexo vende)
- Processo que só existe em 3D (grão torrando, peça explodida, maquete cortada)
- Cena de tela inteira que **é** o site (Margarida, Poente, Dioptria: o nível que o Davi pediu depois do Lacre)

## Não condiz (`gudev/03`)
- **Comida feita em código:** parece "bolacha recheada". Sempre foto real.
- **Carro desenhado em código:** "desenho animado" (Poente v1). Carro é foto real recortada ou modelo 3D de verdade.
- Produto real do cliente: foto dele.
- Site que não pede 3D: não forçar.

## Nível 1 primeiro: 2.5D (guia de motion §5)
`perspective` + `rotateX/rotateY` com mola (máx. 9° e 5°) + camadas + brilho especular num `radialGradient` recortado pelo alfa do PNG. Pesa quase nada, liso em qualquer celular. **É o que a GuDev deve usar em 90% dos casos.**

## Os níveis
| Nível | O que é | Exemplos |
|---|---|---|
| 1 · 2.5D | camadas CSS + foto recortada | Fusca Lab, VEREDA |
| 2 · Shader de tela | WebGL puro, um plano, efeito no fragment shader | Névoa (fluido), vidro fosco, cromo, Dioptria |
| 3 · Three.js com modelo | GLB/geometria + HDRI | Fusca Itamar, Âncora, CURVA, ORBIT, Fio |
| 4 · Ray tracing/SDF próprio | objeto analítico no shader | frasco de vidro da Névoa |

## O orçamento (`gudev/17` §8)
- **1 canvas WebGL por página** (no máximo 2). Mais de ~16 contextos trava o celular (lição do Soda: trocar `<model-viewer>` por objeto por poucos canvas).
- O LCP nunca é o canvas: texto e imagem primeiro, 3D depois do 1º quadro, com pôster.
- Sempre **plano B em imagem** se o WebGL falhar.
- O `03` ainda pede o **OK do Gu** pra 3D de verdade em site de cliente. Conceito livre não precisa.
