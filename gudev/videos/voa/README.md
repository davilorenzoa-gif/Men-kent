# "ACORDA LÁ EM CIMA" (24/12/2026) · Wake Up in the Sky

TikTok/Reels, 9:16, 1080×1920, 24 q/s, 26 s, 9 planos. Loja 3D (Blender/Cycles) dentro de céu e cidade **filmados de verdade** (Mixkit) + a música que o Davi mandou (Wake Up in the Sky, versão acelerada, 143 bpm).

| Arquivo | Pra quê |
|---|---|
| `gudev-acorda-la-em-cima-com-musica.mp4` | Música + efeitos. **Fora do git** (música de terceiro). |
| `gudev-acorda-la-em-cima.mp4` | Só os efeitos: subir este e pôr a música pelo app, começando no mesmo ponto. |

| Batida (1,512 + 0,41958·n s) | Plano | Na tela |
|---|---|---|
| −3,6–5 | S1 | A porta de aço despenca e a luz apaga: "Sua loja fecha." No 1º grave tudo acende: "Seu site não." |
| 5–8,5 | S2 | A loja se arranca do chão com calçada, terra e cano. "Seu negócio não nasceu" |
| 8,5–13 | S3 | Vista de cima, sobe da cidade real e entra na nuvem (o grave some no "sky"). "pra ficar no chão." |
| 13–17 | S4 | Volta o grave: ela fura o mar de nuvens no nascer do sol. "Acorda lá em cima." |
| 17–21 | S5 | Volta em torno da loja |
| 21–29 | S6 | Barbearia, lanchonete e floricultura sobem, uma a cada 2 batidas. "Enquanto você dorme, seu site trabalha." |
| 29–41 | S7 | Sites reais funcionando no celular: Katraka "Ele mostra.", Andrade "Ele explica.", Péçaí "Ele vende." |
| 41–45 | S8 | As lojas passam por cima da câmera. "Só falta o seu." |
| 45–fim | S9 | Logo 3D nas nuvens; o "_" acende na última pancada. "Sites que vendem." @gudev.ofc |

**Fictício (encenação):** "SUA LOJA", a barbearia, a lanchonete e a floricultura. Só Katraka, Andrade e Péçaí são trabalho feito.
**Origem:** céu, cidade e efeitos do Mixkit (licença livre, inclusive comercial); modelos, texturas e HDRI do Poly Haven (CC0). Nenhum crédito de IA gasto. **Só a música é de terceiro: anúncio pago só com licença ou trocando a faixa.**

## Refazer (em `projeto/`)
`python3 baixar.py` · `npm i gsap@3.13.0` · `node capturar.js pecai|katraka|andrade` · `python3 seq.py` · baixar os vídeos do Mixkit 10095, 6805 e 44690 em `mk/` · `./render.sh <exr>` (retoma de onde parou) · `python3 comp.py <exr> <png>` (dá pra dividir: `- 4/0`, `- 4/1`...) · `python3 som.py <musica.wav> <pasta_sfx> <saida>` (ids no próprio arquivo) · `./montar.sh <png> <som>`.
Textos em `TX` (`comp.py`): trocar texto **não exige renderizar de novo**. Letreiro, cor da parede e do toldo: `ilha(...)` em `cenas.py` (serve pra fazer uma versão com o nome de um lead). `prova.sh` tira quadros soltos já compostos.
