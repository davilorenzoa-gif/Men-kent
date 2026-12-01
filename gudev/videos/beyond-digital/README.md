# BEYOND DIGITAL — filme de marca da GuDev (01/12/2026)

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
