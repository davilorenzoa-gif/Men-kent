# 911 branco → GT3 RS prata (letra na batida)

Edit pessoal do Davi (27/12/2026). 20 s, 1080×1920, 60 q/s. **Só o código está no repo:** vídeo, clipes, quadros e música são de terceiros.

**Pedido:** "quero que você use esse mesmo áudio, as mesmas fontes do vídeo, com as letras exatamente parecidas. Tente ser o mais fiel possível à referência."
**Referência:** @quentin.fx1, "Probably my best edit yet" (TikTok `7673600070226349345`). Música: "MONTAGEM URANIUM (Slowed)", ZAYLO.

**4.1 (mesmo dia, versão principal, `911-troca-de-carro-5.mp4`):** tira as 2 tremidinhas da segunda cena da cinza (11,2 e 11,4 s). O recorte do carro falhava por alguns quadros e a câmera, presa à caixa do recorte, dava dois zooms falsos de ~10%. `firme.py` refaz a pose pelos pontos da lataria (também em `jz`, `orb`, `tqb`, `orc`), e a cena de dois carros ficou com velocidade constante.

**4.0 (mesmo dia):** o Davi achou a 3.0 "quase perfeita" e pediu três acertos. (1) **Entrada da prata num golpe só:** antes o carro trocava, depois o cenário trocava, e o branco chegava torto (eram "2 batidas do nada"); agora uma varrida leva carro e lugar juntos no meio do empurrão da câmera. (2) **Traseira nova do branco:** 911 Turbo S andando na estrada (@ryft_official, TikTok 7472480413085093162, 2,36–3,22 s, 576p ampliado com `amplia.py`), com "Head out of the game" no céu e "I DON'T PLAY THAT FACT" no asfalto, nada em cima do carro. (3) **Mais impacto:** lista `TR` no `edit.py` com cada transição; a câmera cruza a tela e empurra junto com ela (`balanco()`), e só desliza entre uma e outra.

**3.0 (mesmo dia):** o Davi achou a 2.0 "tremendo demais": a referência **não treme**, a câmera "mexe bem suave de um lado pro outro, seguindo as letras". Saiu o tremor. A câmera agora usa o **caminho medido na própria referência** (`ref.py`): passeia atrás de "I DON'T PLAY THAT FACT" e desliza com NO → YOU → NEVER → COME. No GT3 entra um balanço lateral largo que cruza o meio na batida forte e troca de lado (`balanco()`).

**2.0 (mesmo dia):** o Davi achou a abertura da 1.0 "muito irreal, não parece que ela tá na rua" e as cenas do GT3 "travadas, parece que a imagem tá congelada". Agora é **só filmagem real** (nada ampliado por IA, nenhum céu pintado), o branco é um GT3 num estacionamento de verdade, a câmera gira em volta do carro o tempo todo e cada batida tem soco de zoom, giro e sacudida. Cortes, transições e letras seguem a referência; o cenário é inspiração, não cópia. Letreiro 3D: **DAVI.FX**.

## Fontes (medidas quadro a quadro)

| Letra | Fonte |
|---|---|
| I'ma **kick** back | Impact ("kick" em contorno vermelho com miolo escuro) |
| When you fake like that (em volta do farol) | Archivo Expanded Black |
| Head out / the game | Times New Roman |
| of | Neonderthaw |
| I DON'T PLAY THAT | B612 Mono Bold Italic, estreitada a ~0,6 |
| Once you let me | B612 Mono Bold, estreitada a ~0,5 |
| NO | Eczar 660, estreitada a 0,5 |
| YOU / NEVER / COME | Archivo Expanded Black, estreitada |
| I'MA BE THE BEST THAT HAD (contorno) | Archivo Expanded Black esticada na vertical, traço de ~10 px |
| NEVER vermelho | IBM Plex Serif Italic em contorno |
| FACT. / GO / BACK | à mão: traços redesenhados por cima do quadro (`mao()` em `letras.py`) |
| DAVI.FX | Impact em bloco 3D |

Impact e Times são da Microsoft: não entram no repo (variável `MS` aponta a pasta). As outras são do Google Fonts (`GF`).

## Filmagem (creditar na legenda)

911 branco: @belui_carspotter (farol), @chassayautomobiles (traseira), @valoy.studios (volta e roda). GT3 RS prata: @motorcarsofjackson. Detalhes: @porscheforeverbro / @knightsbridgeqatar, @r3motorcars. IDs e tempos no `CL` do `clipes.py`.

## Refazer

Pasta de trabalho com `v/` (os .mp4), `r/` (quadros da referência) e estes scripts em `n/`:
1. `python3 n/clipes.py fonte <nomes>`: extrai e recorta o carro (BiRefNet, ~4,5 s por quadro).
2. `python3 n/clipes.py rastro <nomes>` e, pra farol e roda, `python3 n/fino.py dh rod far fq` + `python3 n/clipes.py ajusta dh rod far fq`. Conferir com `python3 n/vel.py folha.png dh rod far fq`. `n/masc_far.py` depois dos quadros do `far`.
3. `python3 n/falta.py 0 1 <nomes>`: um quadro por 1/60 s, com cor (só faz o que falta).
4. `bash n/prova.sh folha.jpg 10 20 30`: rascunho com a referência em cima e o nosso embaixo.
5. `bash n/render.sh`: os 1200 quadros (retoma de onde parou); ffmpeg junta com o áudio da referência.
6. `python3 n/mexe.py nosso.mp4 ref.mp4`: compara o **movimento** dos dois; `n/confere.py`: ritmo e arquivo.

`BATE` (em `clipes.py`) é a lista de batidas com força: manda na velocidade dos clipes e no `balanco()` do `edit.py`. Antes de tudo, `python3 n/ref.py` mede a câmera da referência (ignora as letras). `n/suave.py` compara velocidade e tranco com ela. `cenas.py` tem o roteiro; `letras.py`, a tipografia.

## Lições

- **"Mesma fonte" se prova sobrepondo:** comparar altura, largura e lugar das barras com o quadro. A maioria era fonte comum **esticada**; largura e altura separadas resolveram o que parecia fonte rara.
- **Medir a câmera da referência em pontos** (centro e tamanho do carro a cada golpe) e usar os mesmos pontos na outra filmagem: o ritmo fica igual mesmo com outro carro.
- **Letra branca em carro branco some.** A referência escurece a cena uns 25% quando a letra entra. Olhar isso antes de mexer no brilho da letra.
- Recorte por IA em close extremo pega só o farol. Conferir a máscara; aqui o `GrabCut` + 3 polígonos resolveu.
- Corte seco dentro de uma cena precisa entrar em `CORTES`, senão o motion blur mistura as duas tomadas num quadro.
- Giro muito rápido (o anel de texto) precisa de 56 amostras; com 24 a letra vira "pente".
- `pgrep -f nome` dentro de um laço acha o próprio laço e nunca termina.
- **"Parece congelado" = falta paralaxe, não falta zoom.** Medido: a 1.0 andava de 3 a 12 vezes menos que a referência. O clipe era de carro parado com câmera quase parada, em câmera lenta. Conserto: escolher filmagem em que a câmera **dá a volta no carro**, deixar o clipe disparar na batida e nunca parar, e somar tremor de câmera na mão. Medir com `mexe.py` antes de entregar.
- **Foto ou clipe ampliado por IA entrega na hora** em edit de carro real. Melhor trocar de clipe do que ampliar.
- Rastreio quadro a quadro acumula erro: o aro saía do lugar entre as chaves. Casar cada quadro direto com a chave conferida mais próxima (`fino.py`, ECC) não deriva.
- Trocar o cenário por baixo do carro: o novo nasce **de baixo do carro pra fora**, senão aparece o borrão de onde o carro antigo foi apagado.
- **"Falta movimento" não se resolve com tremor.** O primeiro conserto pôs sacudida na batida e piorou (tranco 3x o da referência). Desenhar a velocidade da câmera quadro a quadro, dela e nossa, mostrou na hora: a dela é onda larga e lisa, a nossa era agulha. Fazer esse gráfico (`camera.py` + `grafico.py`) **antes** de mexer.
- Câmera de edit se **copia da referência**, não se inventa: medir passo a passo (sem as letras), somar e ancorar em 2 ou 3 poses do nosso carro.
- Batida em clipe: acelerar em onda larga (~6 quadros), nunca com arranque seco.
- **Uma transição = um evento.** Trocar o carro e, meio segundo depois, o fundo, parece batida perdida. Juntar tudo numa onda só, no pico do empurrão.
- **Impacto mora na transição**, não na batida solta: acelerar ~6 quadros antes, cruzar nela, assentar em ~12, sem voltar. `curva.py ini fim` mostra o caminho em números, sem renderizar.
- Escolher o clipe **pelo lugar da letra**: céu liso em cima e asfalto escuro embaixo valem mais que ângulo igual ao da referência.
- **Tremida que não está nas chaves da câmera vem do rastreio.** Nunca prender a câmera à caixa do recorte de IA: rodar `clipes.py rastro`, depois `firme.py clipe:quadro_bom`, e conferir com `treme.py video ini fim` (zoom que vai e volta = defeito).
