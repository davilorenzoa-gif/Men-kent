# "NAS NUVENS" (24/12/2026) · continuação do "Acorda lá em cima"

TikTok/Reels, 9:16, 1080×1920, 24 q/s, 46,4 s. Ideia do Davi: as nuvens passando no ritmo ("vum, vum, vum") e, atrás de cada uma, um site que a gente fez "só por fazer", virado em objeto 3D. Música: Wake Up in the Sky (versão acelerada, 143 bpm), do áudio maior que o Davi mandou.

| Arquivo | Pra quê |
|---|---|
| `gudev-nas-nuvens-com-musica.mp4` | Música + efeitos. **Fora do git** (música de terceiro). |
| `gudev-nas-nuvens.mp4` | Só os efeitos. |

**Atenção no app:** a música tem uma emenda aos 27,1 s (pula de 28,9 pra 42,3 s da faixa, 32 batidas exatas). Pôr a faixa inteira pelo app sai de sincronia depois disso; postar a versão com música.

| Batida (1,512 + 0,41958·n s) | Na tela |
|---|---|
| −3,6–17 | Abertura do "Acorda lá em cima": a porta cai, a loja se arranca do chão e fura as nuvens |
| 17–21 | Voo entre nuvens: "E olha o que tem nas nuvens." |
| 21–61 (4 batidas cada) | **Pingado** (café derramando), **Fornalha** (pão), **Faceira** (tampinha voa no tempo), **Sola** (troca de cor na batida), **Âncora** (relógio que se desmonta), **Varal** (lavadora de tênis), **Prensa** (frutas e suco), **Faceta** (pedra que estoura em gema), **Respiga** (cadeira que se monta), **Alva** (balão). Atrás de cada um, o site de verdade rolando |
| 61–64 | O grave some, fone da ORBIT no escuro: "Nenhum deles existe." |
| 64–70 | Túnel com 20 sites: "A gente fez só por fazer." |
| 70–77 | Coluna de sites girando: "Imagina quando é pra valer." |
| 77–94 | Uma loja a cada 2 batidas: barbearia, padaria, oficina, floricultura, pet shop, doceria, "a sua loja." → apaga: "Só falta o seu." |
| 94,5–107 | Logo 3D nas nuvens com tudo que passou em volta. "Sites que vendem." @gudev.ofc |

**Só conceitos nossos, todos marcados como "inventado(a)" na tela.** Ficaram de fora os de marca real (911, NOVANTA, KATSEYE, Homem-Aranha...). Nunca usar como case.
**Crédito na legenda (obrigatório):** `Tênis 3D: Shopify, CC BY 4.0`. O resto: céu e sons do Mixkit, modelos do Poly Haven (CC0), objetos exportados dos nossos próprios sites. Nenhum crédito de IA gasto. **Música de terceiro: anúncio pago só com licença ou trocando a faixa.**

## Refazer (em `projeto/`)
1. `exportar*.mjs`: abre o site no navegador e salva os objetos Three.js em `.glb` (`exp/`). `capturar.js`: grava a rolagem dos sites (`img/telas/`).
2. `nuvem.py`: 10 nuvens volumétricas com sol/céu/contraluz em canais separados (`nuv/`), então a cor de cada mundo muda na composição, sem renderizar.
3. `./render.sh <exr>` (retoma de onde parou; `PLANOS="faceta logo"` refaz só alguns) → `python3 comp.py <exr> <png> - 4/0` (… `4/3`) → `python3 som.py <musica.wav> <sfx> <saida>` → `./montar.sh <png> <som>`.
4. A abertura (`abre/`) são os quadros prontos do `../voa`.
Textos, paletas e velocidade das nuvens ficam no topo do `comp.py`: mudar **não exige renderizar de novo**. `prova.sh saida.jpg "plano batida" ...` tira quadros soltos.
