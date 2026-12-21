# "Desculpa, mas o Claude Code não consegue fazer isso 😅" (21/12/2026)

Vídeo de TikTok/Reels (9:16, 15 s, 30 q/s) no formato que viralizou com o **@wearebrand.io** (4,5 mi de views, 395 mil curtidas,
17/08/2026, música **bye (slowed) – Altare**): câmera de celular atrás de um monitor na mesa, sol da janela riscando a mesa,
um site imersivo rolando sem corte, e a legenda irônica "Sorry but Claude Code can't do that 😂" no topo.

## O que tem aqui
| Arquivo | Pra quê |
|---|---|
| `claude-nao-faz-sem-legenda.mp4` | **Pra postar:** sem legenda e sem música. No app, põe o som *bye (slowed) – Altare* e o texto nativo. |
| `claude-nao-faz-com-legenda.mp4` | Mesma coisa com a legenda queimada (se preferir não usar o texto do app). |
| `*-com-musica.mp4` | Prévia com a música, só pra ver a sincronia. **Fora do git** (música de terceiro). |
| `projeto/` | Código pra refazer com outro site. |

## Sincronia com a música
- A referência usa o som **desde o 0 s** (conferido por correlação: 99,5%). No app, deixa o início do som no padrão.
- 0–3,0 s: intro calma → rolagem leve. **3,0 s: drop** → a mão acelera.
- A rolagem anda em "puxões" de roda do mouse a cada 2 batidas (0,606 s), com inércia (τ = 0,16 s).
- Roteiro do site: herói do kiwi → frutas entrando na garrafa (0/6 → 6/6, 0 → 300 ml) → "Verde Nº1" → sabores girando (Verde → Rubi → Sol) → "Da feira à geladeira".

## Como foi feito (tudo em código, sem IA de vídeo)
1. `projeto/mesa.py` (Blender, Cycles): mesa, monitor **genérico sem marca**, teclado, mouse, caneca, janela com caixilho
   (o sol baixo de trás faz as listras na mesa), vista da janela = HDRI `park` do Poly Haven (CC0). Renderiza duas placas:
   `base` (tela preta de vidro, guarda o reflexo) e `glow` (tela branca acesa → quanto a tela ilumina a mesa) + `cantos.json`.
   `blender -b -P mesa.py -- <dir> 64 base` e `... 48 glow`.
2. `projeto/gravar-site.js` (Playwright, relógio da página controlado): grava o PRENSA (`sites/prensa`) em 1920×1080,
   450 quadros, rolagem pela curva da música. `node gravar-site.js <dir>`.
3. `projeto/compor.py`: encaixa cada quadro na tela por homografia, soma o reflexo, joga a cor média da tela na mesa
   (a mesa fica verde/vermelha/amarela junto com o site), tremida de mão, vinheta, grão e legenda.
   `python3 compor.py <cena> <site> saida.mp4 [--sem-legenda]`.
4. Música (só prévia): `ffmpeg -i video.mp4 -i bye.mp3 -t 15 -map 0:v -map 1:a -c:v copy -c:a aac -af afade=t=out:st=14.4:d=0.6 saida.mp4`.

## Pra trocar de site
Mudar `SITE` e a curva `C` (pixels de rolagem por tempo) no `gravar-site.js`. Os sites com rolagem presa (scrub) rendem mais.

## Regras
- PRENSA é **conceito fictício**: o vídeo não diz que é cliente. Não usar como case.
- Música de terceiro: postar usando o som do próprio TikTok/Instagram; anúncio pago só com música licenciada.
- Falta: o Davi ver no celular. Sem mão no mouse (a referência tem); se quiser mais real, gravar a mão dele por cima no CapCut.
