# BMW M3 · a montagem (25/12/2026)

Edit de 16,3 s, 1080×1920, 60 q/s. O Davi mandou um edit do TikTok (**@akaryu.media**, M3 preta que se monta a partir do chassi) e pediu: "tenta fazer esse, com essa música de referência, lembra, não fica só soltando um monte de batidas aleatórias".

## 5.0 (versão principal, "vá além dos seus limites", 25/12/2026)

O Davi amou a 4.1, mas achou o encaixe das peças ainda lento e pediu pra ir além. `edit5.py` (usa `edit4.py`) + `fundura.py`:

- **Montagem em rajada:** as peças já esperam suspensas no ar e batem em sequência: frente 0,31 · teto 0,465 · lateral 0,58 · rodas 0,78 s (cada voo 0,09 s). Pronto em 0,78 s (4.1: 1,10; 4.0: 1,42). Faróis em 1,095 e 1,425.
- **O carro arranca** a partir do ponto de fuga e passa pela câmera; ele mesmo leva pro 1º corte.
- **Profundidade nas fotos** (Depth Anything V2 Small, Apache 2.0): a câmera anda de lado e pra frente, com perto e longe se mexendo diferente. Planos que emendam em outro começam e terminam em zero pra não pular.
- **M3 andando** no lugar da 2ª roda (era repetida): o horizonte é firmado por fluxo ótico e o carro ultrapassa a câmera.
- **Fim que explode:** na pancada de 15,29 s o carro se abre no ar, sobra o chassi e some no escuro, que é o 1º quadro (loop).
- **Lição:** peça que fica parada no ar mostra recorte ruim que voando ninguém via. A roda levava um pedaço do para-lama; agora tem o contorno do pneu e o arco fica na lataria.

## 4.0 (versão principal, mesmo dia): `edit4.py`
O Davi gostou da 3.0, mas a montagem demorava e saía da batida, e algo ainda travava. Medido:

- **Montagem:** o começo da música é um ar cortado a cada **0,315 s** (ataques no médio, 200–1500 Hz: 0,155 · 0,465 · 0,78 · 1,095 · 1,42). Antes as peças encaixavam em 0,74 · 1,09 · 1,45 · 1,66, uma batida atrasadas (eu tinha seguido o pico de agudo e de grave). Agora: chassi, frente, teto, lateral, rodas, uma por ataque, cada peça voando 0,15 s. Carro pronto em 1,42; brilho na lataria até o corte em 1,84.
- **4.1 ("tem que ser um pouco mais rápido"):** montagem uma batida mais curta: frente 0,465 · teto 0,58 · lateral 0,78 · rodas 1,095, peças voando 0,115 s. Carro pronto em 1,1 s; luz na lataria e faróis acendendo nos dois graves (1,425 e 1,655) antes do corte.
- **Travando:** a câmera congelava de 24% a 36% do tempo na lanterna, nos dois carros, na traseira e na roda (`par.py` compara com a referência). Um movimento agora emenda no outro, com deriva por baixo: 0%.
- **Chegada em dois tempos** (`desvio`): freia forte e continua assentando por ~0,5 s; a saída começa devagar 0,22 s antes.
- **Clipe:** a nitidez pulsava 7–8% de um quadro pro outro. Causa: a compressão do TikTok alterna quadro nítido e mole. `nivela.py` junta cada quadro com os vizinhos alinhados (fonte 8% → 1%) e a mistura entre quadros é sempre meio a meio. No vídeo final: 4–5% (melhorou, não zerou).
- **Arquivo:** 14 → até 9 Mbps, pro celular não pular quadro.

**Lição:** batida de introdução sem bumbo se acha pelo ataque (subida) no médio, não pelo pico de volume.

## 3.0 (mesmo dia): plano por plano igual à referência
O Davi achou a 2.0 melhor, mas "muito tremida", e pediu "exatamente igual do vídeo de referência". `edit3.py` refaz a ordem dela com as nossas imagens. Medido na referência quadro a quadro (fluxo ótico):

- **Zero tremida.** A câmera chega correndo, freia sozinha (perde ~30% da velocidade por quadro a 30 qps, `TAU=.092` s), segura o carro e sai em ~0,1 s (`TS`). O impacto é o contraste entre correr e assentar.
- Viradas sem corte (lanterna, dois carros, roda) têm velocidade em forma de sino, ~0,45 s, em cima da batida.
- No fim, cada plano desliza e recua sem parar (de 2% a 0,5% por quadro).
- Corte seco com rastro dos dois lados, sem imagem sobreposta (o rastro nunca atravessa o corte).
- Lente grande-angular (`lente`) que curva as bordas só enquanto a câmera corre.
- Cor natural fria: céu branco, preto fundo, vermelho vivo. Som: só a música.
- Clipe `f/W`: só trechos contínuos, com o caminho da câmera alisado por parábola (`liso`). O que tremia na 2.0 eram os 34 trancos (`TR`) e as emendas entre trechos.

- Medido com `trem.py` (inversões de direção da câmera): referência 38, 2.0 153, 3.0 49. -11,0 LUFS, nenhum quadro parado.

**Lição:** quando ele manda referência, medir a câmera dela (escala e deslocamento por quadro) antes de inventar efeito. Tranco em toda batida vira tremedeira; usar no máximo em 1 ou 2 pontos.

## 2.0 (reprovada: tremida)
O Davi gostou dos efeitos da 1.0, mas achou "muito estático, meio travadão": pediu transição mais fluida e mais impacto. **Causa:** a 1.0 usava fotos paradas com a câmera deslizando, e cada troca durava 0,2 s e freava seco.

- **Tudo é imagem em movimento:** a volta contínua no carro na chuva (`f/W`, 12 s) e a M3 andando (`f/D`), que agora vem dentro da lanterna, sai dela e passa rente à câmera.
- **Velocidade dentro do plano:** rápida nas pontas e lenta no meio (`ramp`), nunca parada. Os saltos internos do clipe são costurados por alinhamento (SIFT só nos pontos do carro), o resto por fluxo ótico.
- **Troca:** o plano sai acelerando e o próximo entra na mesma direção. A imagem nova **empurra** a antiga (`passa`), de lado ou do centro pra fora. Esmaecer deixa duas imagens transparentes e fica com cara de slide.
- **Impacto:** tranco de câmera e clarão curto nas batidas fortes, tranco fraco nas meias batidas, vento em cada troca, grave nas pancadas e estalo de encaixe na montagem (`som2.py`).
- Ficaram da 1.0: montagem do chassi, contorno com emblema, lanterna-janela, dois carros e roda que abre. Entraram o lip de carbono e o interior vermelho.
- Refazer: `f/W` e `f/D` (ffmpeg, um JPG por quadro), `python3 edit2.py INICIO FIM 1` em blocos de 25, `som2.py`, `sinc.py`.

**Lição:** foto parada com zoom lento parece travada mesmo na batida. Procurar primeiro clipe com câmera em movimento de verdade.

## 1.0: o que acontece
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
