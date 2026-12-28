# Biblioteca de efeitos
Tudo se liga pelo JSON da edição. **Status:** `testado` = renderizado e olhado aqui; `aprovado` = o Davi disse que gostou.

| Efeito | Como liga | Onde está | Status |
|---|---|---|---|
| **Speed ramp com Bézier** | `"velocidade": [[0, 320, [0.1,0.8,0.3,1]], [0.4, 45], [1, 260]]`: posição, %, alças até o próximo ponto (iguais às do After). Sem alça, curva suave. A fonte anda pela **integral**, então nunca salta nem volta | `preparar.py` `curva` | testado 28/12 |
| **Optical flow** (câmera lenta) | automático quando a velocidade cria quadro que não existe; conserta quadro repetido da fonte | `preparar.py` `entre`, `repetidos` | testado |
| **Motion blur temporal da filmagem** | plano `"obturador": 200` (graus). Soma até 15 instantes da própria filmagem: borra roda, asfalto e gente. Não usar em plano lento | `preparar.py` `exposto` | testado 28/12 |
| **Motion blur da câmera** | geral `"obturador": 200`. Soma até 40 instantes do movimento criado | `Palco.tsx` | testado |
| **Directional / radial blur** | `bx`, `by` / `br` dentro de uma transição | `cena.ts` | testado |
| **Pixel stretch (linha)** | transições `linhaLado`, `linhaBaixo`: uma linha varre e o que passou vira risco | `cena.ts` `uLinha` | testado 28/12 |
| **Pixel stretch (cortina)** | `pixelStretch`, `drop`: riscos verticais irregulares | `cena.ts` `uRisco` | testado |
| **RGB split / aberração cromática** | `rgb` na transição / `grade.aberracao` na borda | `cena.ts` | testado |
| **Impact shake** | plano `"tremor": 0.3 a 1` + `"golpes": [batidas]`. Ruído contínuo que morre em ~0,25 s. **Desligado por padrão: o Davi reprovou tremida 2 vezes** | `linha.ts` | testado 28/12 |
| **Pancada sem tremer** | plano `"golpes": [batidas]`: zoom 4,5% + luz | `linha.ts` | testado |
| **Whip pan / zoom** | ver transições | `transicoes/` | testado |
| **Máscaras** | `iris` (abre de dentro do objeto rastreado), `empurra`, `mascara`, `displacementMap`, `lumaFade`, `quadrinho` | `cena.ts` `uTipo` | testado |
| **Particle dissolve** | transição `particulas`: ~40 mil pontos com a cor do plano velho | `cena.ts` `PONTO_V` | testado 28/12 |
| **Glow, bloom, light rays, light leak, estrela no olho** | `grade.brilho`, `raio`, `leak`, plano `estrela` | `cena.ts` `FINAL` | testado |
| **Displacement** | `turb` (rasga), `liq` (líquido) | `cena.ts` | testado |
| **Camera tracking** | plano `"alvo": [x,y,larg,alt]` (0 a 1, no quadro `de`): segue roda, farol, placa ou carro (posição, tamanho, giro). Sem `alvo`, segue o rosto. Avisa se perder | `preparar.py` `alvo` | testado 28/12 em 3 clipes |
| **Câmera travada no objeto** | `"camera": {"trava": 0.75, "ancora": [0.5,0.5]}`: o carro fica, o mundo anda | `linha.ts` `crua` | testado 28/12 |
| **Letra na batida** | `"tipo": "batida"`, `palavras: [["SÓ",1],["MAIS",2]]`, `modo`: `troca` ou `empilha`, `fonte`: placa, bloco, grossa, alta. Legível em ~100 ms | `texto.ts` | testado 28/12 (`troca`; `empilha` ainda não) |
| **Letra colada no objeto** | texto com `"preso": true`; `dx`, `dy` em tamanhos do alvo. Anda, cresce e gira junto | `Palco.tsx` | testado 28/12 |
| **Letra em arco, brasa, metal** | `curva`, `brasa`, `marca` | `texto.ts` | testado |
| **Fundo desfocado, pele casada, preto e branco, cor seletiva** | `dof`, `casar`, `pb`, `seletivo` | `preparar.py`, `cena.ts` | testado |

## Fora do motor, prontos em outras pastas
Recorte de carro/pessoa (BiRefNet, ISNet: `../ferramentas/recortar.py`), parallax por profundidade (`../2026-12-jason-vida-nos-olhos/prof.py`), carro que se monta (`../2026-12-m3-montagem/`), câmera lenta por IA RIFE (`gudev/19`, seção 5), ampliar clipe (`../2026-12-911-troca-de-carro/amplia.py`).

## Ainda não existe aqui
- Letra **atrás** da pessoa dentro deste motor (precisa ligar o recorte). Já foi feita fora dele.
- Tracking 3D de câmera (posição no espaço). O de hoje é 2D: posição, tamanho e giro.

## Pálpebra (28/12/2026)
A tela abre ou fecha como um olho, com fio de luz na borda enquanto se mexe. No plano: `"palpebra": {"abre": [0.12, 1.15], "fecha": [38.36, 38.84]}` (segundos do vídeo; qualquer um dos dois). Exemplo: `configuracoes/clark.json`.
