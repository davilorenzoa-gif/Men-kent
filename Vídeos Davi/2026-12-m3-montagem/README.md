# BMW M3 · a montagem (25/12/2026)

Edit de 16,3 s, 1080×1920, 60 q/s. O Davi mandou um edit do TikTok (**@akaryu.media**, M3 preta que se monta a partir do chassi) e pediu: "tenta fazer esse, com essa música de referência, lembra, não fica só soltando um monte de batidas aleatórias".

## O que acontece
1. **0 a 1,84 s:** chassi 3D nu gira no escuro e encaixa; chegam a frente, o teto, a lateral e as rodas, uma peça por batida; uma faixa de luz corre pela lataria.
2. **1,84:** capô e farol. **2,68:** contorno de luz corre em volta do carro e o emblema M3 Competition se monta.
3. **3,52 a 5,20:** frente com risco de luz no chão, corte mais fechado, traseira.
4. **5,20:** a lanterna acende correndo. **6,04:** vira janela com a frente dentro. **6,88:** a câmera atravessa.
5. **7,70:** recua e entra outra M3. **8,55:** entra a traseira. **9,40:** vai pra ela.
6. **10,24:** a traseira está dentro da roda, que se fecha com o aro girando. **11,08:** o aro abre no emblema. **11,50:** mergulho.
7. **11,92 a 15,28:** farol com clarão, escape, roda freando, traseira.
8. **15,28 (pancada mais forte):** faróis e contorno acendem inteiros e tudo apaga.

## Regra da batida (lição)
Grade medida na música: uma troca a cada **0,8403 s a partir de 1,84 s**, mais 3 meias batidas (4,78 / 8,13 / 11,49). Entre as trocas a câmera só **desliza devagar**. É isso que evita a sensação de batida aleatória: pouca troca, sempre no mesmo passo, e cada uma com um motivo (peça que encaixa, luz que acende, porta que abre).

## Como refazer
Pasta de trabalho com:
- `f/<plano>/NNNN.jpg` e `ui/<plano>.png`: um quadro de cada plano (tres, frente, perto, tras3, lant, tras, roda, farol, emb).
- `pm/<plano>.png`: recorte ISNet de tres, frente, tras e tras3.
- `q_out/`: Real-ESRGAN (`gudev/ferramentas/nitidez_ia.py`) só da faixa do carro; `up.py` junta (a nitidez vale só no carro, senão o asfalto fica liso em faixa) e continua a rua da frente pra esquerda pelas linhas de fuga (`frenteL`).
- `k/`: modelo do chassi. `cam.py` acha a câmera da foto (pontos da foto × medidas do carro), `exportar_chassi.py` tira só a estrutura, `chassi_blender.py` renderiza o giro na câmera da foto.
- `python3 edit.py INICIO 981 4` em 4 processos (0 a 3), `som.py`, ffmpeg, `sinc.py` pra medir.

## Créditos e limites
- Ideia do edit e música: vídeo do **@akaryu.media**. Imagens da M3: **@g80.sash** (TikTok).
- Chassi: modelo de elementos finitos do Toyota Camry 2012, **CCSA (George Mason University) e FHWA**. Não é o chassi real da M3; o entre-eixos é parecido e encaixou na foto.
- Emblema redesenhado; marca da BMW. **Uso pessoal: não serve pra anúncio pago nem pra divulgar a GuDev.** Clipes, música e MP4 ficam fora do repo.
