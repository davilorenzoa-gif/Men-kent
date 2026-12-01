# BEYOND DIGITAL — filme de marca da GuDev

## 3.0 (01/12/2026) — versão principal: "Ultimate Cinematic Commercial", trilha original

Evolução da 2.0 (mesmo motor e mesmas cenas fortes), 34 s, vertical 1080×1920, **trilha original** (o prompt pede música licenciada ou original; a de referência era um rap de terceiro com voz).

| Arquivo | O que é |
|---|---|
| `gudev-beyond-digital-3-vertical.mp4` | **Principal.** 1080×1920, 30 q/s, −14 LUFS |
| `gudev-beyond-digital-3-musica.m4a` / `-3-efeitos.m4a` | Trilha original e sound design separados |
| `gudev-beyond-digital-3-vertical-musica-referencia.mp4` | **3.0 na música de referência do Davi** (32,6 s): mesmos quadros, retemporizados pra cair na grade de 136 bpm (`projeto3/retemporizar.py` + `audio3b.py`): luz no 1º tempo forte, salão no refrão, botão no grave pesado (28,9 s), clique na última pancada (30,03 s). Música de terceiro: pra anúncio pago usar a versão com trilha original |
| `projeto3/` | Código da 3.0 (`ferramentas/montar_film_v3.py` gera o `film.js` a partir da v1 + `ferramentas/v3code.js`) |

### O que a análise da 2.0 apontou e o que mudou
| 2.0 | 3.0 |
|---|---|
| Möbius: bonito mas abstrato, atrasa a história | Saiu. O logo **se parte em lascas** (o tempo da montagem ao contrário) e a câmera atravessa as lascas até as camadas de interface |
| Os três aparelhos parados juntos: momento vazio | Virou o **momento WOW**: salão escuro com pilares e filetes de luz, as telas dos 3 sites flutuando com reflexo no chão, se abrindo como portas quando a câmera passa, e uma **luz laranja correndo no chão até o logo** |
| Mesma luz nos três projetos | Luz de cada marca: Katraka quente (oficina), Andrade aço frio + amarelo, Péçaí roxo e verde (luzes de recorte nos aparelhos e fachos com as cores) |
| Chicote com quadros pretos | Um **feixe de luz** cruza a tela no meio do chicote (e na entrada do salão) |
| Rap com voz brigando com os textos e sem licença | Trilha original eletrônica cinematográfica, 120 bpm, Ré menor |
| Logo aparece 3 vezes | 2 vezes: abertura (marca) e final (assinatura) |

### Roteiro 3.0 (compasso = 2 s)
| Tempo | Cena | Texto |
|---|---|---|
| 0–3,2 s | Quase preto; um risco de luz laranja cruza a tela e encontra o logo; em 1,0 s a luz acende e varre o metal (o "Dev" fica laranja, o "_" acende); plano herói | — |
| 3,2–4 s | O logo se parte em lascas que voam na câmera | — |
| 4–8 s | Partículas → camadas de interface → mergulho → a última camada vira o site da Katraka | NÓS TRANSFORMAMOS IDEIAS EM *experiências.* |
| 8–20 s | Katraka (celular, luz quente, órbita), feixe em 12 s, Andrade (notebook abrindo, luz fria), feixe em 16 s, Péçaí (celular, roxo e verde). Recortes saltam da tela e um destaque real por site | 01·02·03 + destaques |
| 20–26 s | O salão: telas dos sites flutuando e se abrindo, luz laranja correndo no chão até o logo | SEU NEGÓCIO MERECE *uma experiência digital à altura.* → DESIGN QUE IMPRESSIONA. *Experiências que conectam.* |
| 26–29,4 s | A luz chega no logo e varre o metal; o "_" acende em 27 s | DIGITAL EXPERIENCES |
| 29,4–34 s | O logo sobe; frase final; botão; o cursor clica em 31,95 s; assinatura sonora em 32 s | SEU PRÓXIMO CLIENTE PODE ESTAR *a um clique de distância.* · SOLICITE SEU PROJETO · WhatsApp (11) 96465-0141 · @gudev.ofc |

### Som
- Trilha original (`projeto3/audio3.py`): pad escuro e grave na abertura, pulso com arpejo nas camadas, groove meio-tempo nos projetos com piano no fim, acordes largos e grave fundo no salão, respiro de 0,4 s antes do logo, resolução em Ré menor no logo, pulso leve na chamada e assinatura final Ré–Lá–Mi.
- Impactos só nos momentos de virada (luz acende, corte pras camadas, entrada nos projetos, salão, logo, final), cada um com timbre diferente. Efeitos 3 a 11 dB abaixo da música.
- −14,0 LUFS, pico real −1,4 dBTP. O Claude não ouve: conferido por medição. Ouvir no celular.

### Refazer a 3.0
```
cd projeto3                  # assets/, seq/ e node_modules/ são links pra ../projeto
python3 ferramentas/montar_film_v3.py && node render.js events && python3 audio3.py events.json   # normalizar como na v1
for k in 0 1 2 3; do node render.js seq $((k*510)) $((k*510+510)) 60 & done; wait
bash juntar.sh 1080x1920 ../gudev-beyond-digital-3-vertical.mp4
```

---

## 2.0 (01/12/2026) — na música de referência do Davi

Evolução da v1 (não começou do zero): mesmas cenas e identidade, recortada em **33,6 s** na grade da música que o Davi mandou (136 bpm), com abertura nova, laranja da marca desde o começo, destaques de venda nos projetos e chamada com clique.

| Arquivo | O que é |
|---|---|
| `gudev-beyond-digital-2-vertical.mp4` | **Principal.** 1080×1920, 30 q/s, −14 LUFS |
| `gudev-beyond-digital-2-horizontal.mp4` | 1920×1080 |
| `gudev-beyond-digital-2-efeitos.m4a` | Só o sound design (pra trocar a música mantendo os efeitos) |
| `projeto2/` | Código da 2.0 (reaproveita `projeto/` por mapas de tempo) |

### Análise técnica da v1 → o que mudou
| Problema na v1 | Na 2.0 |
|---|---|
| 0,9 s de tela preta e linha lenta: sem gancho nos 2 primeiros segundos | Abre no escuro com fachos laranja e partículas, a câmera chega e **no 1º tempo forte (0,69 s) a luz varre o logo cromado** (reflexo anamórfico); o "Dev" fica laranja atrás da luz e o "_" acende |
| 50 s: longo pra Reels | 33,6 s, cortes no compasso da música (1,765 s) |
| Laranja só aos 33 s | Luz da marca desde o início: fachos volumétricos, réguas laranja refletindo no cromo e no titânio dos aparelhos |
| Projetos bonitos mas sem argumento | Um **destaque por projeto apontando o que o site faz de verdade**: Katraka "Orçamento direto no WhatsApp", Andrade "A armação se monta na rolagem", Péçaí "Pedido de atacado pelo WhatsApp" |
| Chamada fraca (endereço não confirmado) | "Seu próximo cliente pode estar *a um clique de distância.*" + botão **Solicite seu projeto** que o cursor clica + WhatsApp (11) 96465-0141 · @gudev.ofc |
| Macro do logo trepidando, flash cinza | Macro só na abertura (lento), clarões curtos e quentes |

### Roteiro 2.0 (compasso k começa em 0,69 + 1,765·k s)
| Tempo | Cena | Texto |
|---|---|---|
| 0–4,2 s | Escuro + fachos laranja → câmera chega no logo → varredura de luz em 0,69 s → plano herói → mergulho no "_", que ofusca e **vira a linha de luz** (match cut) | SITES QUE *vendem.* |
| 4,2–6,0 s | A linha (laranja → branca) revela o Möbius cromado | O DIGITAL *não para.* |
| 6,0–9,5 s | Möbius vira partículas → camadas de interface → mergulho → a última camada vira o site da Katraka | SUA MARCA TAMBÉM *não deveria.* |
| 9,5–19,6 s | Katraka (celular), chicote em 13,04 s, Andrade (notebook abrindo), chicote em 16,57 s, Péçaí (celular). Recortes saltam da tela, destaque de cada um, site rola | 01/02/03 + destaques |
| 19,6–23,6 s | Os três juntos; telas apagam uma a uma (a música abafa) | NÓS TRANSFORMAMOS IDEIAS EM *experiências.* |
| 23,6–28,9 s | Drop: lascas → logo em 25,40 s; onda de luz acende o laranja; "_" acende em 27,16 s | SUA PRESENÇA DIGITAL *começa aqui.* |
| 28,9–33,6 s | O logo sobe; frase final; em 30,03 s (última pancada da música) entra o botão; o cursor clica em 31,15 s | SEU PRÓXIMO CLIENTE PODE ESTAR *a um clique de distância.* · SOLICITE SEU PROJETO · WhatsApp (11) 96465-0141 · @gudev.ofc |

### Som
- **Música: a que o Davi mandou** (vídeo de letra do TikTok @musicalremedy1, rap com voz, 136 bpm, provável Fá menor). Usada de 0 a 30,05 s (depois disso é a vinheta do TikTok). Ela entra abafada e **abre quando a luz acende no logo**; abafa de novo no suspense das telas apagando e **volta cheia no drop das lascas**. Depois de 30,05 s, a cauda é a reverberação do último compasso da própria música.
- Sound design por cima, ~6 dB abaixo da música: corrida no escuro, varredura brilhante, "pops" de vidro nos recortes, "tique" nos destaques, chicotes, telas apagando, chuva de lascas, pancada do logo, o "_" acendendo (Fá/Dó/Sol, no tom da música), assinatura de 4 notas no botão e o **clique**.
- −14,2 LUFS integrado, pico real −1,4 dBTP. O Claude não ouve: medido (curva de volume música × efeitos). Ouvir no celular.

### ⚠️ Direitos da música
A faixa é de terceiros (sem licença). **Post orgânico** no Instagram/TikTok: pode ser silenciado ou reivindicado; o mais seguro é subir o vídeo com `gudev-beyond-digital-2-efeitos.m4a` e escolher a mesma música pela biblioteca do app, começando do início. **Anúncio pago ou vídeo de apresentação fora das redes: precisa de música licenciada** (Artlist, Epidemic, Musicbed…), de preferência ~136 bpm, alinhando o 1º tempo forte dela em 0,69 s; os efeitos continuam valendo.

### Pendências
1. Ouvir no celular (voz da música + efeitos).
2. Decidir a música pra anúncio pago (ver acima).
3. Confirmar com os donos (Katraka, Andrade, Péçaí) antes de anúncio pago.

### Refazer a 2.0
```
cd projeto2        # assets/, seq/ e node_modules/ são links pra ../projeto (rodar lá: npm install, capturar-sites.js, recortes.py)
python3 ferramentas/montar_film_v2.py          # gera film.js = film.js da v1 + ferramentas/v2code.js
node render.js events && python3 audio2.py events.json   # e normalizar como na v1 (G≈5 dB)
for k in 0 1 2 3; do node render.js seq $((k*504)) $((k*504+504)) 60 & done; wait
bash juntar.sh 1080x1920 ../gudev-beyond-digital-2-vertical.mp4     # W=1920 H=1080 pro horizontal
```

---

## v1 (01/12/2026, primeira versão, 50 s, trilha original)

Comercial institucional de **50 s**, feito do zero por código (Three.js renderizado quadro a quadro + trilha original sintetizada). Pedido do Davi: prompt "Master Creative Direction" (estúdio internacional, preto/cromo/prata/vidro, 5 cenas, música no espírito de "A Moment Apart" do ODESZA).

| Arquivo | O que é |
|---|---|
| `gudev-beyond-digital-vertical.mp4` | **Principal.** 1080×1920, 30 q/s, H.264, áudio AAC 256k, −14 LUFS |
| `gudev-beyond-digital-horizontal.mp4` | 1920×1080 (YouTube, LinkedIn, site) |
| `gudev-beyond-digital-musica.m4a` / `-efeitos.m4a` | Trilha e efeitos separados (pra trocar a música no CapCut sem perder os efeitos) |
| `projeto/` | Tudo pra refazer (ver "Refazer") |

## Roteiro (grade de 96 bpm: compasso = 2,5 s; os cortes caem no tempo forte)

| Tempo | Cena | O que acontece | Texto |
|---|---|---|---|
| 0–5 s | **01 · The Void** | Preto. Grave surge. Uma linha de luz se desenha de dentro pra fora; o reflexo dela revela um **Möbius cromado** (a fita que não tem fim) em macro, com profundidade de campo. A câmera recua até o objeto inteiro. | O DIGITAL / *não para.* |
| 5–12,5 s | **02 · The Awakening** | O Möbius se desfaz em partículas (a borda acende onde dissolve). Milhares de pontos voam e **desenham camadas de interface** (cabeçalho, cards, chat, gráfico, formulário) que viram lâminas de vidro ligadas entre si. A câmera mergulha atravessando as camadas (rampa de velocidade, um "whoosh" por camada) e freia na última, que **se preenche com o site real da Katraka** (o rascunho vira experiência). | SUA MARCA TAMBÉM / *não deveria.* |
| 12,5–27,5 s | **03 · The Experience** | Corte seco com impacto: a tela vira um **celular 3D** (titânio, vidro, reflexos) e a câmera recua. Os 3 projetos reais, cada um num aparelho, num mundo só, com chicotes de câmera entre eles: **Katraka** (celular), **Andrade Ferro e Aço** (notebook que abre), **Péçaí** (celular). Em cada um, **pedaços da interface saltam da tela** (logo, título, botão do WhatsApp, os 3 potes) e voltam a encaixar; depois o site rola de verdade. No fim os três se juntam num arranjo só. As telas apagam uma a uma no tempo da música. | 01·03 Katraka / 02·03 Andrade / 03·03 Péçaí → NÓS TRANSFORMAMOS IDEIAS EM *experiências.* |
| 27,5–42,5 s | **04 · The Signature** | Drop. Milhares de **lascas cromadas** vêm de todos os lados em espiral e se encaixam no desenho do logo; em 30,0 s o **logo GuDev em 3D** se forma (brasa branca, onda de choque no chão, faíscas). Mergulho até o macro e um deslize lento pelo "G" (as réguas de luz correndo no chanfro); volta pro plano herói; **uma onda de luz percorre o metal** e, atrás dela, o "Dev" vira laranja; o "_" acende como cursor. | SUA PRESENÇA DIGITAL / *começa aqui.* |
| 42,5–50 s | **05 · Final** | Corte pro preto com a assinatura sonora (lá♭–dó–mi♭). Logo centralizado, reflexos sutis andando no metal, o "_" pisca no tempo da música. | VAMOS CONSTRUIR ALGO / *extraordinário?* · gudev-sites.pages.dev · @gudev.ofc |

## Direção de arte
- Preto #050505, cromo, prata escovada (titânio do celular, alumínio do notebook), branco quente. **Nenhum neon azul/roxo.** A única cor é o laranja do logo, e ela só chega no fim (é a marca "acendendo").
- Luz: HDRI de estúdio do Poly Haven (CC0, `gudev/efeitos/hdri/studio.exr`) escurecido + réguas de luz e um softbox em degradê atrás da câmera (dá o prateado nas faces do logo). Reflexo real em tudo.
- Logo 3D **vetorizado do logo original** (`projeto/vetorizar_logo.py`: potrace no PNG, sem redesenhar), extrudado com chanfro. Gu prata, Dev laranja, "_" emissivo.
- Tipografia que repete o logo: Inter Tight (caixa alta) + Instrument Serif itálico nas palavras de emoção (como "Gu" + "Dev").
- Pós: desfoque de lente (DOF), bloom, aberração cromática leve nas bordas, vinheta, grão de filme, desfoque de movimento (60 q/s misturados de 2 em 2).
- Cada efeito tem função: o Möbius = "não para"; partículas → camadas = ideia virando estrutura; camada → site real = ideia virando experiência; recortes saltando = interface feita de peças pensadas; lascas → logo = tudo converge na marca; onda de luz → laranja = a identidade acendendo; cursor piscando = "vamos construir".

## Música e som (`projeto/audio.py`, tudo sintetizado aqui)
- **A faixa do ODESZA não foi usada** (protegida, sem licença). Foi composta uma trilha **original** com a mesma construção: intro atmosférica (pad + piano de feltro nas palavras), crescimento (arpejo que abre, pulso de baixo, coração), **suspense** antes da 1ª virada (corte seco + reverso), groove meio-tempo com "vocal chops" de voz sintética (formantes, sem gravar ninguém), virada de caixa que acelera, **silêncio de 0,15 s** e o **drop** em 27,5 s no maior impacto, resolução em lá♭ no fim.
- Fá menor, 96 bpm, progressão Fm9 · D♭maj7 · A♭add9 · E♭/G.
- Sound design independente, sincronizado por evento: grave inicial, brilho da linha de luz, sinos no reflexo, faíscas da dissolução, "tink" de cada camada fechando, whoosh em cada camada atravessada, sub drop + metal + prato nos cortes, "pop" de vidro nos recortes e clique no encaixe, chicotes, tampa do notebook, telas apagando (tique + glitch discreto), chuva de lascas metálicas que adensa até a montagem, pancada metálica do logo, ar do macro, varredura brilhante da onda de luz (esquerda → direita junto com a luz), o "_" ligando, assinatura final.
- Os efeitos ficam abaixo da música (sidechain no bumbo; música abafa nos respiros).
- Medido: **−13,9 LUFS integrado, pico real −1,4 dBTP.** O Claude não ouve: conferido só por medição (curva de volume e espectrograma). **Ouvir no celular antes de postar.**
- **Trocar por música licenciada (opcional):** a edição está na grade de 96 bpm. Uma faixa licenciada de ~96 bpm (ou 192) com drop pode entrar no lugar de `gudev-beyond-digital-musica.m4a`, mantendo `-efeitos.m4a`; alinhar o drop dela em **27,5 s** e o 1º impacto em **12,5 s**.

## Regras respeitadas
- Só **Katraka, Andrade e Péçaí** aparecem como trabalho (regra de 15/11: são os únicos autorizados). Nenhum cliente, número, depoimento ou resultado inventado. Os sites aparecem como estão no repositório (`sites/katraka`, `sites/andrade-ferro-e-aco`, `sites/pecai`).
- Nada de logo, layout ou campanha de Active Theory/Locomotive/Awwwards: só o nível de acabamento como referência.

## Pendências (o Davi confirma)
1. **O endereço `gudev-sites.pages.dev` não abriu daqui** (o domínio não existe na rede neste momento: "ENOTFOUND"). Está no final do filme como pedido. Se o endereço for outro, troca em `URL_PORTF` no topo de `projeto/film.js` e renderiza só os quadros de 45,6 a 50 s.
2. Os sites usados foram os do repositório, não os do portfólio online. Se o portfólio tiver versões diferentes, mandar o link certo.
3. Ouvir o som no celular.
4. Confirmar com os donos (Alexandre/Katraka, padrinho/Andrade, Péçaí) antes de usar em **anúncio pago**. Em post orgânico já valia a autorização de 15/11.

## Material que deixaria ainda melhor (não é obrigatório)
| Material | Onde entra |
|---|---|
| Logo em vetor (SVG/AI/PDF) | Cena 04 e 05: o 3D sai do PNG vetorizado; com o vetor original as bordas ficam perfeitas no macro |
| Faixa licenciada (Artlist, Epidemic, Musicbed…) parecida com "A Moment Apart" | Trilha inteira (ver "Trocar por música licenciada") |
| Gravação de tela real dos sites no celular de vocês (60 q/s) | Cena 03: hoje é a rolagem capturada aqui |

## Refazer
```
cd projeto
npm install                                   # three.js 0.170
python3 vetorizar_logo.py ../../proximo-passo/projeto/assets/logo.png assets/logo-paths.json 4.5
node capturar-sites.js                        # seq/<site>/000.jpg… (rolagem real dos 3 sites)
python3 recortes.py                           # pedaços da interface que saltam (assets/ui/)
node render.js events                         # events.json (tempos dos whooshes)
python3 audio.py events.json                  # *_raw.wav (ver README: normalização abaixo)
G=3.9; for f in audio musica sfx; do ffmpeg -y -i ${f}_raw.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.85:attack=2:release=90:level=disabled,aresample=48000" $f.wav; done
node render.js stills 3.5,14.2,33.9           # conferir quadros soltos (stills/1080x1920/)
for k in 0 1 2 3; do node render.js seq $((k*750)) $((k*750+750)) 60 & done; wait     # ~70 min
bash juntar.sh 1080x1920 ../gudev-beyond-digital-vertical.mp4
W=1920 H=1080 …  (mesmos comandos de seq) ; bash juntar.sh 1920x1080 ../gudev-beyond-digital-horizontal.mp4
```
- Tudo é função do tempo dentro de `seek(t)` em `projeto/film.js` (cenas `frameA1`…`frameA5`, textos em `buildTexts`). O formato sai de `?w=&h=` (vertical e horizontal usam o mesmo código; a câmera enquadra pelo conteúdo com `fitDist`).
- Render: Chromium sem GPU (SwiftShader) via Playwright, ~1,1 s por quadro com 4 processos.
