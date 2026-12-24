# "100 clientes querem comprar de você. Quantos chegam?" (24/12/2026)
Reels/TikTok, 9:16, 1080×1920, 30 q/s, 31 s. Corrida de obstáculos com física de verdade: 100 bonequinhos tentam chegar na loja.

| Arquivo | Pra quê |
|---|---|
| `cem-clientes-com-musica.mp4` | Pra ver e postar direto. **Fora do git** (música de terceiro) |
| `cem-clientes-so-efeitos.mp4` | Pra pôr o som oficial dentro do app. É a que está no repo |

**Música:** *PIXEL PAISAGEM - Slowed*, de **A1lex** (som oficial no TikTok; vídeos com ela em dezembro/2026: 2,2 mi, 1,4 mi e 627 mil). **Começar em 12,2 s da música.** Antes dos 7 s ela tem palavrão; no trecho usado a transcrição não achou voz. Anúncio pago: só com outra trilha licenciada.

**Legenda sugerida:** "Não é falta de cliente. 👀 Em qual desses 5 a sua loja perde mais gente? #pequenosnegocios #comerciolocal #googlemeunegocio"

## Roteiro
| Tempo | Na tela | Música |
|---|---|---|
| 0–2,6 s | 100 clientes, "Quantos chegam?", o alçapão abre | batida desde o 0 |
| 2,6–15,4 s | 1 Perfil sem foto (−32) · 2 Horário errado (−30) · 3 Cardápio em PDF (−19) · 4 Vácuo no WhatsApp (−11) · 5 "Preço? Chama no direct" (−5) | cada golpe cai no tempo |
| 15,4 s | um boneco bate no vidro da câmera e escorrega | |
| 16–20,4 s | **3 de 100.** O dono: "O movimento tá fraco…", bola de feno | silêncio |
| 20,4–23,1 s | a câmera sobe e as 5 coisas são arrumadas | subida |
| 23,1–31 s | os 100 caem de uma vez, soterram o dono ("CALMA, GENTE!"), "Qual desses 5 é o seu?", logo | drop |

**Por que esse formato:** boneco se ferrando em obstáculo está em alta (3,7 mi e 10,7 mi em vídeos medidos no TikTok), contador segura até o fim, e "movimento fraco" já é meme de lojista.
**Regra:** é uma simulação de brincadeira. Os números saem da física deste vídeo, **não são estatística**: nunca escrever "97% dos clientes desistem".

## Refazer (em `projeto/`)
`npm i three @dimforge/rapier3d-compat esbuild` e depois:
1. `node sim.mjs` → `dados.bin` e `dados.json` (2 s). `seed=` muda quem morre; `EV` no `mundo.js` são os golpes, em tempos da música.
2. `node render.mjs prova 1,5.7,17.8` (folha de provas em `$TMPQ`) · `node render.mjs filme 1080x1920 mudo.mp4` (~4 min).
3. `python3 som.py <pasta> [musica.wav]` e juntar com ffmpeg.

Pra outro nicho: trocar `FASES`, `FALAS`, a placa e os produtos em `filme.js`. Falta: o Davi ver e ouvir no celular.
