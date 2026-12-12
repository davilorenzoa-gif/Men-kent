# Exercícios · Módulo 03

## 1. Subir a escada (aula 1)
Para cada efeito, diga a ferramenta mínima: (a) botão que muda de cor no toque, (b) título que entra por linha, (c) cardápio que se reorganiza no filtro, (d) fumaça que o dedo mexe, (e) foto que se revela ao entrar na tela.

## 2. Números no topo (aula 2)
Abra um efeito de `gudev/biblioteca-efeitos/` e reescreva os tempos e curvas como constantes no topo. Mude só os números pra deixá-lo "luxo" (lento) e depois "hamburgueria" (elástico).

## 3. Mola (aula 3)
Implemente a mola em 10 linhas e compare com `lerp` lado a lado num quadrado que segue o mouse. Ache um `k`/`c` que pareça "pesado" e um que pareça "nervoso".

## 4. Seção presa (aula 4)
Monte uma seção de 300vh com palco `sticky` e uma timeline de 3 capítulos com `scrub: 0.6`. Role pra cima e confira que tudo desfaz. Teste em 390 px sem pin.

## 5. Voo até a comanda (aula 5)
Implemente o voo com os números do MotionSites (1050 ms, controle a 80%/80 px, giro `14°·sen(πt)`, botão 1,14 × 0,84).

## 6. Caça ao engasgo (aula 6)
Abra um site nosso com Performance gravando 5 s de rolagem. Ache 1 layout forçado ou 1 repintura cara e conserte.

---

## Gabarito comentado: CURVA, torra na rolagem
- **Ferramenta:** Three.js só porque o grão **é** o produto (200 grãos instanciados mudando de cor pela temperatura); curva e RoR em canvas/SVG; GSAP pra timeline.
- **Estrutura:** seção alta + palco `sticky` + timeline pausada dirigida pelo ScrollTrigger (`sites/curva/src/torra.js`), sem pin no celular.
- **Ida e volta:** subir a página "destorra".
- **Momento físico:** o 1º crack estala (som sintetizado, desligado por padrão).
- **O gesto vira pedido:** o moedor (anel com inércia, teclado, `back.out`) define a moagem que vai pro rótulo.
- **O que criticar:** são 3 WebGL/canvas pesados na mesma página. Qual você deixaria em CSS/Canvas 2D pra respeitar "1 momento pesado + 2 leves" (`gudev/17` §8)?
