# "5 MUNDOS" (23/12/2026) · versão cinematográfica do "5 coisas que fazem o cliente desistir"

TikTok/Reels, 9:16, 1080×1920, 24 q/s, 43,75 s, 20 planos. Blender/Cycles + Borderline (Tame Impala). O Davi achou a 1ª versão (`../cinco-motivos/`) simples e pediu mais cenas e 3D: cada motivo virou um mundo.

| Arquivo | Pra quê |
|---|---|
| `gudev-cinco-mundos-com-musica.mp4` | Música + efeitos. **Fora do git** (música de terceiro). |
| `gudev-cinco-mundos.mp4` | Só os efeitos: subir este e pôr a Borderline pelo app, se silenciarem o áudio. |

| Batida (0,109 + 0,6123·n s) | Plano | Na tela |
|---|---|---|
| 0–8 | A1, A2 | Câmera atravessa o hambúrguer explodido, monta no 5, luz apaga no 7. "5 motivos que fazem o cliente desistir de você." "Nenhum deles é o lanche." |
| 8–15 | B1, B2 | Espaço → Brasil, pinos acesos, o seu apaga. **1** |
| 15–22 | C1, C2 | Rua molhada; a porta de aço bate no 17; neon ABERTO sobre a porta fechada. **2** |
| 22–29 | D1, D2 | Museu com lasers, lanche na redoma, placa "PREÇO: CHAMA NO DIRECT". **3** |
| 29–36 | E1, E2 | Balão de pedra "Oi! Vocês estão abertos?" no deserto, um dia inteiro passa. **4** |
| 36–43 | F1, F2 | Rios de luz entram no vizinho. **5** |
| 43–46 | – | Tudo rebobina (reaproveita os quadros) |
| 46–54 | H1, H2 | Celular 3D com o site funcionando; o hambúrguer sai da tela em camadas e monta no 53 |
| 54–64 | I1–I5 | Um conserto a cada 2 batidas: Te acham / Te veem aberto / Sabem o preço / Têm resposta / E compram de você |
| 64–70 | J | Logo 3D, "Sites que vendem.", "Qual é o seu? Comenta o número", @gudev.ofc |

**Fictício (encenação):** "Sua Hamburgueria", "Lanches do Vizinho", preço e conversa. Site: `gudev/efeitos/vitrine-de-pinos/`. Modelos e texturas Poly Haven (CC0); Terra: imagens da NASA empacotadas no npm `three-globe`; fotos do painel e do site: Unsplash. Nenhum crédito de IA gasto.

## Refazer (em `projeto/`)
`python3 baixar.py` · copiar `earth-*`, `clouds.png` do `three-globe` pra `tex/` · `node gravar.js` (site na tela; a barra de status e o `img/painel.png` foram montados à parte) · `python3 logo.py` · `./render.sh <exr>` (~2 h em 4 núcleos, retoma de onde parou) · `python3 pos.py <exr> <png>` (4 min) · `python3 som.py <borderline.wav> <som>` · `./montar.sh <png> <som>`.
Textos em `TX` (`pos.py`), tempos em `CORTES` (`cenas.py`): trocar só texto não exige renderizar de novo. Outro nicho: trocar o hambúrguer (`lib.py`), a placa e o letreiro.
`anima.py` lista 5 tempos por plano pra testar o movimento em miniatura antes do render longo.

## Pra postar
Legenda: `5 motivos pro cliente desistir de você sem avisar. Qual é o seu? Comenta o número 👇`
Falta: ouvir e ver no celular. Música de terceiro: anúncio pago só com licença.
