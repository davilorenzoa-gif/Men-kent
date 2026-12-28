# Biblioteca de transições

Número = posição no catálogo (`node ferramentas/render.mjs catalogo saida/catalogo.mp4 4 4`, ~1 min, uma por segundo, com nome na tela). No JSON: `"entra": "<nome>"`.
Duração em quadros de 30 q/s, antes | depois do corte (o motor encurta a volta em 30%, `assenta`). **Negrito = novas de 28/12/2026.** Todas renderizam; nenhuma foi aprovada uma a uma ainda: anotar aqui quando o Davi disser o número.

**Regras de escolha** (do `ESTILO-EDITS.md`): corte seco na maioria; transição só na virada ou quando algo na cena pede; o gesto segue o movimento que já existe no plano; nunca a mesma duas vezes seguidas; `drop` e `particulas` uma vez por vídeo.

| Nº | Nome | O que faz | Antes/depois | Status |
|---|---|---|---|---|
| 0 | `corte` | corte seco. O padrão: na dúvida, este | 0/0 | |
| 1 | `zoomIn` | aproximar continua no plano seguinte | 4/9 | |
| 2 | `zoomOut` | aparece perto e afasta | 3/10 | |
| 3 | `impactZoom` | bate no golpe e volta | 2/9 | |
| 4 | `zoomBlur` | mergulho borrado | 5/8 | |
| 5 | `whipDireita` | câmera joga pra direita | 5/10 | |
| 6 | `whipEsquerda` | câmera joga pra esquerda | 5/10 | |
| 7 | `swipeVertical` | câmera sobe | 5/10 | |
| 8 | `giro` | gira nos olhos, mesmo sentido | 5/11 | |
| 9 | `zoomGiro` | mergulha girando | 4/11 | |
| 10 | `borraoDirecional` | só o borrão de lado | 5/7 | |
| 11 | `borraoRadial` | só o borrão radial | 5/7 | |
| 12 | `crossZoom` | atravessa pelo olho | 6/9 | |
| 13 | `estica` | estica de lado e solta | 4/9 | |
| 14 | `pixelStretch` | cortina de riscos verticais | 6/6 | |
| 15 | `liquido` | derrete | 5/15 | |
| 16 | `turbulento` | rasga em ruído | 5/11 | |
| 17 | `displacementMap` | queima com borda em brasa | 6/12 | |
| 18 | `fatias` | glitch em fatias | 4/8 | |
| 19 | `fatiasForte` | glitch até quase o preto | 6/4 | |
| 20 | `rgbSplit` | tranco de cor, 2 quadros | 2/5 | |
| 21 | `aberracao` | lente estoura na borda | 3/9 | |
| 22 | `flashBranco` | clarão seco | 1/8 | |
| 23 | `flashExposicao` | superexpõe e volta | 5/10 | |
| 24 | `lightLeak` | vazamento de luz, momento calmo | 9/12 | |
| 25 | `lightBurst` | raios saindo do olho ou do alvo | 7/11 | |
| 26 | `lente` | olho de peixe | 5/10 | |
| 27 | `fantasma` | cópias que assentam | 3/13 | |
| 28 | `mascara` | círculo de borda orgânica | 0/11 | |
| 29 | `matchCut` | olhos no mesmo ponto e tamanho | 0/0 | |
| 30 | `quadrinho` | vira página de gibi | 5/12 | |
| 31 | `linhaLado` | **risco de lado**: linha come a tela e o novo se solta dela | 6/9 | |
| 32 | `linhaBaixo` | **risco pra cima**: igual, na vertical | 6/9 | |
| 33 | `iris` | **a cena nova abre de dentro do objeto rastreado** (roda, farol, lente). O plano anterior precisa de `alvo` | 0/14 | |
| 34 | `empurra` | **o novo empurra o velho**, borda inclinada, nada transparente | 0/13 | |
| 35 | `particulas` | **o velho se desfaz em pontos**. Uma vez por vídeo | 0/26 | |
| 36 | `lumaFade` | o escuro some primeiro | 0/13 | |
| 37 | `congela` | segura o quadro, estilo foto | 5/5 | |
| 38 | `flicker` | pisca como lâmpada | 5/6 | |
| 39 | `speedRamp` | só a velocidade e um zoom leve | 5/8 | |
| 40 | `painel` | painéis brancos varrem | 2/7 | |
| 41 | `drop` | a virada: riscos, branco, volta em preto e branco. Uma vez | 7/14 | |

## Qual usar
| A cena tem | Usar |
|---|---|
| roda, farol, lente, janela | `iris` com `alvo` nela |
| carro ou pessoa indo pro lado | `whip…`, `linhaLado` ou `empurra` no mesmo sentido |
| rosto parado olhando | `matchCut`, `crossZoom` |
| luz forte entrando | `lightLeak`, `lightBurst` |
| última palavra antes do drop | `drop` |
| despedida, memória, fim | `particulas`, `lumaFade` |
