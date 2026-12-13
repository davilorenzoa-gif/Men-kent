# MÁRMORE VIVO (13/12/2026)

Filme da GuDev, 9:16, **38 s**, na música do vídeo de referência do Davi (slowed, ~108 bpm). Proposta e direção em `PROPOSTA.md`.

- `gudev-marmore-vivo.mp4`: final 1080×1920, 30 q/s (renderizado a 60 e misturado de 2 em 2 = desfoque de movimento), −14 LUFS.
- `gudev-marmore-vivo-mix.m4a` (mix) e `-efeitos.m4a` (só efeitos, pra trocar a música se virar anúncio).

## Roteiro
| Tempo | Plano |
|---|---|
| 0–3,6 | Busto romano 3D sai do escuro quando a luz de cima acende; câmera orbita. "Há 2.000 anos, quem queria ser *lembrado*" |
| 3,6–7 | Travelling entre colunas (3D) até o filósofo lendo (2.5D); "virava *estátua.*"; câmera entra no livro, que acende roxo |
| 7–9,75 | Clarão roxo → estátua escura digitando com a luz da tela. "Hoje, precisa ser *encontrado.*" |
| 9,75–11,97 | Estoico no celular: a tela acende laranja e sobe "Oi! Achei vocês pelo site." |
| 11,97–14,2 | David de terno com o jornal (dolly na foto com profundidade). "Quem é *visto,* é *lembrado.*" |
| 14,2–16,4 | Filósofo no notebook com Katraka, Andrade e Péçaí girando na frente e tingindo o rosto. "FEITOS PELA GUDEV" |
| 16,4–18,65 | Mãos com o cérebro, luz laranja varrendo. "Uma boa ideia precisa de *vitrine.*" |
| 18,65–21 | **Respiro da música:** close no busto, a rachadura nasce na testa e brilha laranja por dentro |
| 21–27,5 | Estilhaça (núcleo laranja aceso), lente abre, os 3 sites passam entre os estilhaços. "Pare de ser *estátua.*" / "Seja *encontrado.*" |
| 27,5–32 | Os pedaços voltam e as rachaduras viram **veios laranja (kintsugi)**. "Feito pra *durar.* Feito pra *vender.*" |
| 32–38 | Busto com kintsugi + logo GuDev, "Sites que vendem.", @gudev.ofc · (11) 96465-0141 |

## Como foi feito (`projeto/`)
- `film.html` + `film.js`: Three.js; `seek(t)` desenha qualquer quadro. `render.js` grava os quadros pelo Playwright (WebGL por SwiftShader, ~1,4 q/s por processo; 4 processos ≈ 12 min).
- **Busto:** `marble_bust_01` do **Poly Haven (CC0, scan real)** + HDRI `studio`. Estilhaços: 56 células de Voronoi na superfície, cada triângulo vai com a célula (gira e voa no vertex shader); rachadura e kintsugi = borda das células no fragment shader, crescendo a partir da testa. Face de trás dos cacos brilha laranja (núcleo).
- **Estátuas dos pins:** `prep.py` = Real-ESRGAN 4x (`gudev/ferramentas/nitidez_ia.py`) → recorte BiRefNet (+ chroma com despill no fundo verde) → **Depth Anything V2** (ONNX do onnx-community) com a profundidade estendida pra fora do recorte (sem espinho na borda). No filme viram malha deslocada pela profundidade, com normal tirada do mapa e 3 luzes coloridas de verdade.
- Feixe volumétrico falso (cone aditivo com ruído), poeira que só brilha dentro do feixe, névoa, granulação e vinheta.
- `audio.py`: música + efeitos em numpy/scipy (vento nas aproximações, pancadas nos cortes, ping da mensagem, estalos da pedra, estilhaço, cacos voltando, tilintar do kintsugi); a música abafa nos 2 respiros.

## Material e direitos
- Imagens das estátuas: 5 pins da pasta "uyyy" do Davi no Pinterest + 2 que ele mandou no chat. **De terceiros (provavelmente IA), fora do repo.** Post orgânico ok; anúncio pago só trocando.
- Música: de terceiro (vídeo de referência). Anúncio pago só com licença (efeitos separados no `-efeitos.m4a`).
- Busto e HDRI: CC0. Telas dos sites: prints dos nossos sites (Katraka, Andrade, Péçaí).

## Pendências
- Ouvir no celular (o Claude não ouve: volume conferido só por medição).
