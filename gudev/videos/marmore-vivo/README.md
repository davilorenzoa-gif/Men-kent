# MÁRMORE VIVO (13/12/2026) · 5.0 (14/12/2026, versão principal)

## 5.0 — Sete jeitos de mostrar o site, só bustos vestidos (14/12/2026, versão principal)
Pedido do Davi depois da 4.0: algumas estátuas tinham nudez (risco de o post ser derrubado) e os sites "só rodando no celular" ficaram repetitivos. Ele pediu algo mais dinâmico usando as referências da pasta **uyyy** do Pinterest.
- `gudev-marmore-vivo-5.mp4` (38 s, 9:16), `-5-15s.mp4` (multidão → holofotes → TVs → túnel → logo), `-5-mix.m4a`, `-5-efeitos.m4a`.
- **Sem nudez:** saíram Mercúrio, Vênus, Marte e Hermes. Ficaram só bustos e cabeças vestidos: o busto do Poly Haven, Platão (herma) e Afrodite (busto drapeado).
- **Referências da pasta uyyy usadas** (todas recriadas em 3D, nada da pasta entra no vídeo):
  1. **Relógio de bolso de ouro** → abertura: o relógio pendurado na frente do busto, os ponteiros correndo pra trás, e o foco passa do relógio pro busto ("Há 2.000 anos...").
  2. **Multidão cinza com uma pessoa dourada** → 1.200 bustos iguais vistos de cima. Na batida um vira ouro, ganha luz e a câmera mergulha nele ("Hoje, todo mundo parece igual. Quem é lembrado é encontrado.").
  3. **iPhone girando + fotógrafos com flash** → o celular dá uma volta por batida e a cada volta é outro site (911, Fornalha, Curva, Oleira, SOLA). Os flashes dos fotógrafos estouram nas batidas, com Afrodite atrás ("Os holofotes vão pra quem aparece.").
  4. **TVs antigas ligando** → parede de 15 TVs com a versão de computador de 12 sites: ponto, linha, chiado e site, em cascata na batida. A câmera recua e entra na TV do 911 pelo chiado ("Sites que ninguém passa reto.").
  5. **Busto de David com a faixa de ouro nos olhos** → Platão com uma venda de ouro gravada "SEM SITE" ("Sem site, ninguém te vê."). Na batida a venda parte em duas e a luz sai dos olhos.
  6. **Túnel de sites** → a câmera freia na frente de cada site e atravessa na batida: Atelier NØR, VEREDA, King Lanches e Andrade, com outros sites passando pelos lados.
  7. **A pedra** → o busto racha ("Quem não aparece, vira pedra. Pare de ser estátua."), estilhaça na batida e os cacos viram o logo.
- Também na pasta, mas **não usado**: o DiCaprio com a nota (pessoa real), a coroa, o dinheiro, a mão apontando e o homem com tarja nos olhos. Ou deixavam o vídeo com cara de "coach", ou eram imagem de terceiro sem licença.
- **Sites gravados:** os de celular continuam os da 4.0 (`capturar-sites4.js`). Os de computador são novos: `projeto/capturar-desk5.js`, 1440×1080 (4:3, formato de TV), 12 q/s, relógio da página controlado; 911, Fornalha, Curva, Oleira, NØR, SOLA, Katraka, Andrade, Péçaí, King Lanches, VEREDA e Tribunal. Os quadros não entram no repo. Os conceitos aparecem como "conceito GuDev"; Katraka, Andrade e Péçaí são os clientes reais.
- **Multidão:** o busto do Poly Haven reduzido (`fast-simplification`) pra 4 mil e 1,2 mil triângulos, em 3 níveis de detalhe (perto, meio, longe). Pra refazer: `trimesh` + `fast_simplification.simplify` no `marble_bust_01_2k.gltf` (alvo 4000 e 1200), salvos como `bust-lo.glb` e `bust-xlo.glb`.
- **Som** (`projeto/audio5.py`): só efeitos reais do Mixkit, presos aos tempos:
  - fita rebobinando nos ponteiros (1092, 1095);
  - repórteres com flashes (432) e cliques de câmera em cada flash (1133, 1430);
  - chiado curto em cada TV que liga (1456), energia ligando (2602) e chiado pra entrar na TV (1457, 1454);
  - os mesmos chicotes, mergulhos e o impacto da 4.0.

  Sem estalo de pedra. Respiros da música em 18,4–20,6 s e 28–29,5 s. −14 LUFS. As batidas foram medidas na própria música (picos em 3,92 / 7,81 / 8,37 / 8,93 / 11,7 / 13,36 / 15,03 / 16,99 / 20,58 / 22,26 / 23,93 / 25,03 / 26,7 / 29,48 s), e cada corte cai numa delas.
- **Render:** `projeto/film5.js` (Three.js, `seek(t)`), `render5.js` com 4 renderizadores em paralelo (`node render5.js seq <de> <até> 30`), cada um usa 1 núcleo, e `encode5.sh`.
- **Direitos:** as referências do Pinterest só inspiraram, nada delas está no vídeo. A música continua sendo de terceiro: anúncio pago, só trocando.


## 4.0 — Os sites com as estátuas (14/12/2026; substituída pela 5.0 por ter estátuas nuas)
Pedido do Davi (o Gu achou que a 3.0 "não apresentou muito o site, ficou enrolando nas imagens"): mostrar os sites que a GuDev faz, não só Katraka, Andrade e Péçaí, um atrás do outro, com estátuas gregas interagindo com eles.
- `gudev-marmore-vivo-4.mp4` (38 s, 9:16), `-4-15s.mp4` (toque → Fornalha → Curva → roda → logo), `-4-mix.m4a`, `-4-efeitos.m4a`.
- **Roteiro:** busto na luz ("Há 2.000 anos, quem queria ser lembrado virava estátua.") → chicote → **Mercúrio sentado segura o celular**: o site do 911 está em mármore e uma rachadura de ouro o acende ("Hoje, quem é lembrado é encontrado.") → mergulho na tela → **um site atrás do outro**, cada um na frente de uma estátua, nascendo em mármore e ganhando vida, com a luz da tela pintando a pedra na cor do site (Fornalha + Vênus e Cupido; Curva + Platão, que vira a cabeça pro site; Oleira + Afrodite, que também vira; Atelier NØR + Marte; SOLA + Hermes amarrando a sandália) → **os seis sites giram em volta do busto** ("Quem não aparece, vira pedra.") → o busto estilhaça e os sites voam junto → "Pare de ser estátua." → logo.
- **Sites gravados funcionando** (`projeto/capturar-sites4.js`, relógio da página controlado, 30 q/s, celular 390 px @2x): cada um no trecho que se mexe na rolagem (911 dando a volta e trocando de cor, Fornalha das 23:40 às 6:00, Curva torrando, vaso subindo no torno, túnel de obras do NØR, tênis do SOLA trocando de cor). Os quadros não entram no repo: regravar com o script.
- Cada site aparece com "conceito GuDev" na legenda: são demos, nunca case. **O 911 é estudo de design com marca real (Porsche)**: em post orgânico ok; pra anúncio pago, melhor trocar por outro conceito.
- **Estátuas: Three D Scans (Oliver Laric, threedscans.com), scans de peças de museu em domínio público, "sem restrição de direitos"**: Mercury (Lincoln), Venus kissing Cupid (Lincoln), Herm of Plato, Aphrodite (Lincoln), Mars (Lincoln), Hermes fastening his sandals (Viena). Baixar pelo site, reduzir com `projeto/estatuas-reduzir.py <arquivo> <saida>.glb 200000` e pôr em pé com `projeto/estatuas-preparar.py`. Mármore com veios procedurais no shader. O Netuno saiu (faces invertidas no scan); Acteão e Aion têm cabeça de bicho, ficaram de fora.
- Som (`projeto/audio4.py`): os mesmos efeitos reais do Mixkit da 3.0, presos aos novos tempos (chicote, toque, mergulho em cada tela, brilho quando cada site acende); sem estalo de pedra. −14 LUFS.


## 3.0 — Cada cena leva à outra (14/12/2026, versão principal)
Pedido do Davi depois da 2.1: tirar o som da estátua rachando, o livro estava longo demais, "uns sons estranhos" e faltava dinamismo e "um encaixe mais coerente entre os clipes, como se um levasse ao outro".
- `gudev-marmore-vivo-3.mp4` (38 s, 9:16), `gudev-marmore-vivo-3-15s.mp4`, `-3-mix.m4a`, `-3-efeitos.m4a`. O final alternativo continua o da 2.x (`-2-final-alternativo.mp4`).
- **Transições motivadas** (`projeto/film3.js`):
  1. A câmera **mergulha no olho** do busto (desfoque radial) e o livro **abre a partir desse zoom** (sai de 1,9x pra 1x).
  2. Livro com **3,1 s** (era ~5 s): 1º plano das páginas, virada rápida com desfoque lateral pro macro, e **mergulho na dobra escura** entre as folhas.
  3. Do escuro da dobra **acende o estoico** (a câmera recua com o mesmo desfoque radial).
  4. **Chicote** (whip pan com desfoque direcional) do estoico pro cérebro, que entra no mesmo movimento.
  5. A câmera **mergulha nas dobras do cérebro** e **sai da testa do busto**, onde a rachadura começa.
  6. Pequeno tranco de câmera nos acentos (9,75 / 14,2 / 21 s).
- **Som novo** (`projeto/audio3.py`): nada sintetizado, nada de estalo de pedra nem clique de caco. Efeitos reais do **Mixkit** (licença grátis, inclusive comercial; os arquivos não entram no repo), presos às transições: túnel no mergulho do olho (1486), whoosh na abertura do livro (1492), páginas correndo e folha virando (1102, 1105, 1101), sucção de ar nos mergulhos (2608), impacto grave quando o estoico acende (563), swoosh no chicote (1464), crescendo sem racha até a quebra (786) + impacto grave (1143), swooshes no voo pelos cacos (1481, 1482, 1468), brilho nas partículas (2350) e impacto de logo (2900). Cama de vento grave (1177) bem baixa. −14 LUFS.


## 2.0 — Reconstrução cinematográfica (brief "PROJETO GUDEV 2.0")
- `gudev-marmore-vivo-2.mp4`: principal, 38 s, 1080×1920, 30 q/s com desfoque de movimento, ~−14 LUFS.
- `gudev-marmore-vivo-2-15s.mp4`: corte de 15 s (abertura → estilhaço → assinatura, música de 23,08 a 38,08).
- `gudev-marmore-vivo-2-final-alternativo.mp4`: final alternativo de 8 s (busto inteiro com kintsugi, luz de cima, "vendem." em ouro atrás).
- `gudev-marmore-vivo-2-mix.m4a` e `-2-efeitos.m4a` (só efeitos).

### 2.1 (14/12/2026, versão principal): livro e cérebro de verdade
O Davi achou o livro 3D e o cérebro procedural "muito irreais". Trocados:
- **Livro:** filmagem real, não mais 3D. Mixkit 17384 "Turning the pages by night" (páginas virando no escuro, ampliada 4x com Real-ESRGAN pro 9:16) + Mixkit 42937 "Pages of a book closing" (vertical 1080, macro das páginas), as duas graduadas em ouro dentro do próprio render (`film2.js`, quadro a quadro). Licença Mixkit: grátis, inclusive comercial; **os clipes não entram no repo** (não pode redistribuir o arquivo). A saída do livro é um mergulho na dobra escura entre as páginas, que vira o escuro de onde a estátua acende.
- **Cérebro:** modelo anatômico real **"Detailed Human Brain Model (3D)", Johnson J, NIH 3D 3DPX-021161, CC BY** (crédito obrigatório: pôr na legenda do post), em mármore com veios sutis, de perfil, girando no pedestal.
- Pesquisa: Mixkit (419 clipes de livro), Pexels e Pixabay bloqueados daqui (403), NIH 3D (4 cérebros reais; o de RM com medula é CC BY-SA e pesado). O Pinterest não foi preciso: foto de lá não tem licença e não folheia.
- Mesma correção: objetos de outras cenas apareciam ao fundo (busto atrás do cérebro, cérebro atrás do estoico): agora cada cena esconde as outras.

### O que estava fraco na 1.0
1. Abertura: o busto acendia de uma vez; faltava a luz revelando aos poucos e a poeira dando volume.
2. Livro: era uma foto 2.5D com um clarão roxo; nada de página de verdade.
3. Estátuas 2.5D trocando a cada 2 s: muitos cortes, cada uma com uma luz diferente, parecia slideshow.
4. Cérebro: era uma foto; o brief pedia escultura com luz lateral e órbita.
5. Estilhaço: cacos eram fatias finas da casca (sem volume), todos do mesmo tamanho, saindo juntos; a câmera não atravessava.
6. Logo: aparecia por cima, sem transição própria.

### Roteiro 2.0 (6 cenas, acentos da música em 9,75 / 14,2 / 18,65 / 23,1 / 27,5 / 32)
| Tempo | Cena |
|---|---|
| 0–7 | **01 Memória:** poeira no escuro, feixe volumétrico acende e revela o busto (scan do Poly Haven), câmera orbita e aproxima com profundidade de campo; mergulho até o olho e escurece. "Há 2.000 anos, quem queria ser *lembrado* virava *estátua.*" |
| 7–11,97 | **02 Conhecimento (2.1):** livro de verdade filmado, páginas virando no escuro, graduado em ouro; na batida de 9,75 corta pro macro das páginas e mergulha na dobra escura. "Ou virava *livro.*" |
| 11,97–15,3 | **03 Presença:** a página sai da lente e revela o estoico no celular (2.5D com profundidade, 3 luzes), arco de câmera, troca de foco no fim. "Hoje, quem quer ser lembrado precisa ser *encontrado.*" |
| 15,3–18,65 | **04 Inteligência (2.1):** cérebro anatômico real (NIH 3D) em mármore, de perfil, num pedestal, luz lateral que corre, câmera em órbita. "Uma boa ideia precisa de *vitrine.*" |
| 18,65–27,5 | **05 Transformação:** rachadura de ouro nasce num ponto e corre pela geometria; no drop o busto se parte em 64 cacos **com volume** (face interna e paredes), tamanhos diferentes, soltando do ponto de origem pra fora, com giro e gravidade; a câmera atravessa a nuvem de cacos. "Pare de ser *estátua.*" |
| 27,5–38 | **06 Assinatura:** os cacos voltam e as emendas viram kintsugi; o busto se dissolve em brasa e vira 24 mil partículas de ouro que escrevem o logo; um cursor de luz passa revelando o logo nítido (fiel ao PNG), o "_" pisca como cursor. "Sites que vendem." + @gudev.ofc · (11) 96465-0141. |

### Técnicas (`projeto/film2.*`)
- `film2.js` (Three.js r170, `seek(t)` desenha qualquer quadro; `?modo=alt` = final alternativo), `film2.html` (textos), `render2.js` (Playwright, quadros a 60 q/s → ffmpeg `tmix` = 30 q/s com rastro).
- `shards.js`: cacos com volume (cada triângulo vira prisma; casca de fora = mármore, de dentro = pedra crua), Voronoi com peso (64 sementes, mais densas perto da origem = cacos menores ali), física no vertex shader (deslocamento, giro, gravidade, atraso pela distância), rachadura e kintsugi desenhados na fronteira das células, dissolução com borda em brasa.
- `brain.js`: cérebro procedural (esfera bem dividida + ruído de Perlin com domínio torcido; giros = faixas do ruído, fissuras, cerebelo e tronco); oclusão nas cores dos vértices.
- Profundidade de campo própria (render com textura de profundidade, foca até geometria mexida no shader) + bloom + grão, vinheta, aberração e grade quente.
- Logo: `logo-pts.json` = 24 mil pontos amostrados do `logo.png` (alfa), ordenados da esquerda pra direita; alvo de cada partícula = ponto da tela "desprojetado" pela câmera.
- `audio2.py`: mesma base do `audio.py` com os eventos novos (páginas, rachadura, estilhaço, cacos voltando, tilintar, pancada do logo, tique do cursor).

### Pesquisa e limites (dito com honestidade)
- Consultados: exemplos do Three.js, vitrine do GSAP, API do Poly Haven, pasta "uyyy" do Davi no Pinterest. **Codrops deu 403 e Awwwards não abre daqui**; busca pública do Pinterest precisa de liberação do Davi.
- Não existem aqui: Blender, Ghost, Muse. Google Flow só o Davi usa. Akool/MotionSites geram vídeo só com plano pago. Tudo foi feito em código (Three.js quadro a quadro).
- O cérebro é procedural (não é scan); a estátua da cena 3 continua 2.5D (foto com profundidade), não 3D completo.

---

# 1.0 (13/12/2026)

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
