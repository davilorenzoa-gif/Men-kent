# "ACENDE" (24/12/2026)

TikTok/Reels, 9:16, 1080×1920, 30 q/s, 22,6 s. Feito com o mesmo motor de neon do site `sites/gas-nobre/`. **Trilha original: pode virar anúncio pago.**

| Arquivo | Pra quê |
|---|---|
| `gudev-acende.mp4` | O filme pronto pra postar |
| `gudev-acende-efeitos.m4a` | Só efeitos, pra pôr música do app por cima (cortes em 120 bpm) |
| `exemplo-nome-do-lead.mp4` | 6 s gravados pelo próprio site, com nome inventado: modelo do vídeo de prospecção |

| Tempo | Na tela |
|---|---|
| 0–6 s | Letreiro tentando ligar e falhando: "Seu negócio / tá apagado / na internet" |
| 6–8 s | A batida entra: **"Acende"**, e a câmera mergulha na letra |
| 8–13 s | Chuva: padaria, OFICINA, salão, pizzaria, açaí, um por segundo |
| 13–17,7 s | A palavra **"site"** é dobrada no fogo sobre o desenho, vira e acende |
| 17,7–22,6 s | GuDev em neon, "_" piscando, "sites que vendem", @gudev.ofc. Desliga no fim |

Os letreiros são ofícios genéricos, não clientes.

## Refazer (em `projeto/`)
Precisa do `node_modules` do Gás Nobre. `node render.mjs prova 1,6.8,9.4` (folha de provas) · `node render.mjs filme 1080x1920 mudo.mp4` (uns 10 min) · `python3 som.py som.wav` · juntar com ffmpeg. Pra um lead: trocar `NOMES` e os textos `S1` a `S4` em `filme.js`.
