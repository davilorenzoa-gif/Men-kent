# GUDEV × MÃE SOLTEIRA — "Quem faz acontecer merece ser visto."

Edição de marca da GuDev na faixa "Mãe Solteira" (03/12/2026), no estilo do vídeo de referência do Davi (palavra gigante por batida, serifa pesada, fundos alternando preto/branco/cinza) + vermelho e cromo.

| Arquivo | O que é |
|---|---|
| `gudev-mae-solteira.mp4` | **Principal.** 1080×1920, 30 q/s, 41,98 s, áudio da faixa original |
| `projeto/` | Código: `film.html` + `film.js` (2D + Three.js, quadro a quadro), `render.js`, `juntar.sh`, `capturar-sites.js` |

## Música
- A faixa é a do vídeo de referência, **sem alteração**: só cortada em 41,98 s (logo depois começa a vinheta do TikTok) com 20 ms de saída pra não estalar.
- Análise: 92 bpm (batidas medidas com librosa, lista `BT` no topo do `film.js`); tempo de cada palavra da letra lido do vídeo de referência (5 quadros/s). Refrão "ela pede bença pro papai" de 28,4 a 39 s.
- **Música de terceiro**: pra anúncio pago, só com licença.

## Roteiro (tempo da música)
| Tempo | Cena | Texto na tela | Gancho com a letra |
|---|---|---|---|
| 0–2,1 s | 01 · Entrada: linhas de "EMPREENDEDOR" se apagam do centro pra fora até sobrar uma (**Appear Text do Originkit**, recriado) | EMPREENDEDOR... | |
| 2,1–4,1 s | Cortes secos no fundo branco/preto | ...NÃO TEM / TEMPO / A PERDER. | |
| 4,1–6,6 s | Rotina por batida com ✓ vermelho e relógio | ABRE A LOJA. ATENDE. ENTREGA. FECHA AS CONTAS. | "preço do leite… dá quase pra comprar uma van" (as contas) |
| 6,6–9,2 s | 02 · A brincadeira | ELA FAZ ACONTECER. / ELE TAMBÉM. | |
| 9,2–12 s | Pergunta acumulando, "?" vermelho no tranco | MAS / SEU NEGÓCIO / JÁ TEM / UM SITE? | |
| 12–14,4 s | **Quebra:** busca por "seu negócio" → 0 resultados → carimbo | Ninguém te achou. / PREJUÍZO | o carimbo cai exatamente quando ele canta "prejuízo" (13,2 s) |
| 14,4–15,6 s | 03 · Linha vermelha → logo GuDev com brilho | SITES QUE VENDEM. | |
| 15,6–20,3 s | Katraka (celular), Andrade (notebook abrindo), Péçaí (celular), sites rolando de verdade, zoom rápido | 01/02/03 + o que cada site faz | |
| 20,3–23,1 s | Carrossel 3D dos 3 → mergulho em velocidade | NO AUGE. | "vivendo meu auge" / "o pai te leva de nave" |
| 23,1–25,4 s | Recortes editoriais virando página | LISO NO CELULAR. PEDIDO NO WHATSAPP. FEITO SOB MEDIDA. NADA DE TEMPLATE. | |
| 25,4–27,2 s | Fundo vermelho | CHAMA O / **DAVI.** + (11) 96465-0141 | a letra fala "chama o … Davi" (26,6 s) |
| 27,2–28,4 s | Barra de endereço digitando | SEU NOME / seunegocio.com.br / na internet. | "que eu vou batizar" |
| 28,4–32,4 s | 04 · WOW: grade 3×4 de sites trocando e pulando na batida; a câmera atravessa | (palavras nos quadrados) | entra o refrão |
| 32,4–35,6 s | Túnel triangular de palavras deslizando a cada batida (**Triangle Type Tunnel do Originkit**, recriado) | SE É PRA / FAZER ACONTECER... | |
| 35,6–39 s | Telão gigante GUDEV com máscara de LED, câmera recua; depois o telão troca de site a cada meia batida | ...FAÇA SER / VISTO. | |
| 39–42 s | 05 · Final grafite com faixa cromada, logo com brilho | SEU NEGÓCIO MERECE MAIS. · gudev-sites.pages.dev · @gudev.ofc | |

## Originkit (o trecho escolhido)
- **Triangle Type Tunnel** (`triangle-type-tunnel`): estudado na prévia ao vivo e recriado do zero em Three.js: 3 paredes formando um túnel triangular, palavras em Anton com granulado pontilhado, deslocando na batida. Trocamos o azul/verde deles por vermelho, branco e cinza, e as palavras pelas da GuDev.
- **Appear Text** (`appear-text`): linhas repetidas que entram, dão zoom e se apagam até sobrar a palavra central. Recriado em canvas 2D na abertura.
- Nenhum código do Originkit foi copiado (repo público).

## Projetos usados
- **Trabalho feito (como case):** só Katraka, Andrade e Péçaí (regra do `08`).
- Na grade e no telão também aparecem conceitos fictícios da própria GuDev (Névoa, Âncora, Fio, Lume, Retícula, Margarida), sem nome de cliente. Nada de lead sem autorização.
- `gudev-sites.pages.dev` **não abre daqui** (rede do ambiente bloqueia): as telas vieram dos sites do repositório. Se o portfólio tiver outros projetos autorizados, dá pra trocar em `GRID` no `film.js`.

## Refazer
```
cd projeto && npm i
node capturar-sites.js                     # telas dos sites → assets/sites/
# colocar a faixa em assets/musica-referencia.m4a (áudio do vídeo de referência, não fica no repo)
for k in 0 1 2 3; do node render.js seq $((k*630)) $((k*630+630)) 60 & done; wait
bash juntar.sh ../gudev-mae-solteira.mp4
```
`node render.js stills 11.2,26.7` tira quadros soltos pra conferir.

## Falta
- Ouvir no celular (o Claude não ouve: o sincronismo foi feito pela medição das batidas e pelo tempo das palavras no vídeo de referência).
- Confirmar o endereço `gudev-sites.pages.dev`.
