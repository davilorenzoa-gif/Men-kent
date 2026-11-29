# Ferrari · speed ramp com o carro recortado (estilo do tutorial de CapCut)

Pedido do Davi (28/11/2026): reproduzir o estilo de um tutorial de CapCut ("trending edit style": speed ramp + carro recortado entrando
por keyframe) no vídeo de uma Ferrari LaFerrari, em 9:16, com a música do tutorial. Ele pediu para editar *dentro do CapCut*; a sessão
roda na nuvem sem acesso à tela do computador dele, então a edição foi feita por código (mesmas técnicas do tutorial).

- `ferrari-edit-v2.mp4`: 22 s, 1080×1920, 30 fps, H.264 (crf 16) + AAC 320k. **Versão atual.** (A v1 foi apagada; está no histórico do git.)

## v2 — revisão (29/11/2026)
O Davi achou a v1 muito abaixo. Problemas achados no vídeo exportado e o que mudou no `edit_car.py`:
| Problema da v1 | Correção |
|---|---|
| Rampa 6x→0,1x esticava 1,5 s de take por ~2 s: abertura, lateral, escudo e traseiras praticamente congelados (16 quadros repetidos) | rampa só nas pontas (entra a ~3x e assenta; acelera nos últimos 0,2 s); no meio 0,5–0,84x com mistura de quadros vizinhos, nunca para |
| Volta de ré deixava o tremor da câmera estranho | sem ré |
| Carro inteiro minúsculo colado em cima do close do escudo; entradas viravam borrão | só 2 entradas, onde a escala combina (farol sobre a frente aberta, placa sobre a traseira), 3 subquadros curtos, sem imagem dupla |
| Exposição de 55 a 155 entre takes; saturação extra deixava o vermelho pesado | exposição por take (gama, 55 % rumo ao alvo), joelho nas altas, S leve, sem aumento de saturação; vermelho fica 193–224 como no original |
| Duas aberturas parecidas em sequência (traseira aberta → frente aberta) e a frente aberta repetida | 11 planos, sem repetir: frente → farol → frente 3/4 → escudo → lateral → porta → motor → traseira → placa → traseira aberta → letreiro |
| Vinheta escura e nitidez forte | vinheta quase imperceptível, nitidez leve |
| Abertura parada com o carro pequeno | empurrão de câmera 1,00→1,08 centrado no carro; traseira aberta 1,00→1,10 no carro; demais sem zoom ou ≤3 % |
QA no arquivo final: 0 quadros congelados, preto só nos 4 quadros do fade, os 10 cortes até 1 quadro da batida.
- `projeto/edit_car.py`: a edição inteira (ordem dos planos, rampa, entradas, cor, música).
- `projeto/recortes/`: o carro recortado do 1º quadro de cada plano (rembg `isnet-general-use`).

## O que o tutorial ensina e como ficou
| CapCut | Aqui |
|---|---|
| Velocidade > Curva: 1º ponto ~6x, último 0,1x | cada plano entra rápido e desacelera até quase parar (`smap`), com borrão de movimento juntando os quadros que passam no mesmo quadro de saída |
| Duplicar, inverter o gráfico e o clipe | depois da pausa o plano volta de ré acelerando |
| Clipe seguinte no overlay, remover fundo, 2 keyframes, "ease out" | o carro recortado do próximo plano entra deslizando (direita, baixo, esquerda) ou crescendo do centro, desacelerando, e cai exatamente no lugar onde está no plano seguinte |
| Cortes na música | todo corte cai numa batida (101 BPM, batida 0,5925 s) |

Ordem: frente aberta → farol → frente 3/4 → escudo lateral → lateral aberta → retrovisor/escudo → motor pelo vidro → traseira na tenda →
placa → traseira aberta → frente aberta → letreiro FERRARI (fecha com escurecida).
Nos closes sem carro inteiro (escudo, retrovisor, motor, letreiro, traseira aberta) o recorte não funciona; ali a troca é só pela rampa.

Cor: curva em S leve, +6 % de saturação, vinheta suave e nitidez leve. O vermelho não estoura.

## Música
O áudio do tutorial é narração por cima da música, e a música só toca nos primeiros ~8,5 s.
1. Separação com Spleeter 2 stems do sherpa-onnx (modelo das releases do GitHub `k2-fsa/sherpa-onnx`, `source-separation-models`).
   O UVR MDX deixou a voz vazar; o Spleeter limpou (conferido com Whisper: "upbeat music").
2. Compasso de 2,37 s achado por autocorrelação; a trilha é 0–7,837 s + 3 repetições do trecho 3,097–7,837 s (emendas no compasso, 12 ms de crossfade), fade no fim.

## Não feito
- Projeto editável do CapCut: sem acesso ao CapCut, não há `.capcut`/draft. O `edit_car.py` é o "projeto" (refaz o vídeo inteiro).
