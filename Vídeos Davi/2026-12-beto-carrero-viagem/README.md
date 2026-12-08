# Beto Carrero World — Uma viagem para guardar (07/12/2026)

Filme de viagem da família do Davi, feito a partir de 18 vídeos e 19 fotos do Beto Carrero World (v1/v2: 15 vídeos e 5 fotos; v3: mais 14 fotos e 3 vídeos).
É pessoal: **não é GuDev**, nunca usar como case nem postar pela GuDev.

- Formato: 9:16, 1080×1920, 30 q/s, som estéreo em ~−15 LUFS.
- **v3 (versão principal, 80,8 s, 08/12/2026):** pedido do Davi: "encurtar a introdução e adicionar mais algumas fotos" (mandou 14 fotos e 3 vídeos). A abertura caiu de 12,8 s pra **6,5 s** sem refazer a animação (remapeamento de tempo), **as 14 fotos e os 3 vídeos entraram todos**, os fogos viraram o clímax antes da mesa e a música ganhou **3 repetições de 16 batidas** (escolhidas por semelhança, emenda na batida) pra caber tudo sem acelerar. A v2 ficou em `filme_v2.py`/`som_v2.py`/`mesa_prep_v2.py` na pasta de trabalho.
- **v2 (66,2 s):** pedido do Davi depois da v1: "mais animações, mudar as transições (muito repetitivo) e uma mesa com as fotos passando, seleciona uma e entra nela". Cada transição agora é diferente e tem motivo, e o fim tem a **mesa de fotos em 3D**. A v1 (64,6 s, cortes, whips, zooms e flashes) ficou em `filme_v1.py`/`som_v1.py` na pasta de trabalho.
- Música: o 1º vídeo que o Davi mandou como referência. É **"Viva La Vida" (Coldplay)**, não "Good Life" (o briefing citava a do OneRepublic). Corta antes do jingle do TikTok (59,8 s) e termina com o som ambiente.

## Privacidade

O repositório é **público** e os vídeos mostram crianças.
Aqui ficam **só o código e este README**. Os vídeos, as fotos, a música e o filme pronto ficam fora: o filme foi entregue ao Davi direto na conversa.
Pra refazer, os arquivos originais precisam ser mandados de novo.

## Estrutura do filme (v3)

Batida da música: 138 bpm. A música começa na batida 8 da faixa, em 0,45 s do filme, e a batida k do filme cai em `B(k) = 0,45 + 0,434748·(k − 8)` segundos.
Pra caber as fotos novas sem acelerar, a música tem 48 batidas a mais: `MUSICA` no `filme.py` lista os trechos (batida do filme → batida da faixa). Três trechos de 16 batidas se repetem (faixa 48→64, 76→92 duas vezes), escolhidos pela semelhança de croma e timbre na emenda; a emenda fica 35 ms antes da batida e cruza em 25 ms. A entrada dos pratos (faixa 76) cai na batida 92 do filme, quando os painéis revelam o T-rex.

| Tempo | O que acontece |
|---|---|
| 0–B14 (3,1 s) | Mapa escuro do Paraná e de Santa Catarina, o avião deixa a rota tracejada e a câmera desce até o pin "Beto Carrero World · Penha · Santa Catarina" (a abertura antiga acelerada numa curva suave, sem tela preta no começo) |
| B14–B22 (6,5 s) | Nuvens e janela do avião, igual à v2 (mesmas batidas, 1×) |
| B22–B44 | Porta do avião vira foto impressa e voa → aeroporto → zoom com flash |
| B44 (16,1 s) | **Drop:** portal com o título "Beto Carrero World — Uma viagem para guardar" → dissolução por profundidade |
| B56–B80 | Entrada; **castelo** (foto nova) com zoom pra trás; "Passamos!" → chicote → drift → fumaça → **Hot Wheels na chuva** (foto nova) com gotas escorrendo na tela, e **as gotas viram a transição** |
| B80–B99,5 | Mãe e filho → painéis → **selfie na Ilha dos Dinos** com a câmera subindo até o T-rex; **o rugido treme a tela** → **foto dos dinossauros** (lembrança do parque) em panorâmica |
| B99,5–B118 | Dino com pirulito → **ponte pênsil** (vídeo novo, câmera lenta) → **troca de foco** → tirolesa → **ondas de água** → **túnel do aquário**: a câmera atravessa o arco da foto e o aquário aparece dentro dele |
| B118–B136 | Aquário: sorriso, as crianças no vidro (luz), **Madagascar** (arco), **Crazy River**, **xícaras girando** (vídeo novo) → **giro** |
| B136–B158 | **Montanha-russa** em panorâmica → **rolo de filme** → cavalo → carta virando → reino medieval → coroa → **carruagem** → **livro de histórias** com a **página virando** → **Nerf** → luzes apagando |
| B158–B168 (65,7–70,0 s) | **Fogos (vídeo novo), o clímax:** o show à noite → foguetes subindo → a família olhando pro céu → o estouro desacelera e congela no quadro mais nítido |
| B168–B182 (70,0–76,1 s) | **Mesa de fotos (3D):** o estouro dos fogos é a foto impressa na mesa; 4 fotos chegam deslizando, "Os melhores momentos / não ficam no destino.", a foto do avião levanta, ganha vida e a câmera entra nela |
| B182–80,8 s | Dentro da foto: "Ficam na memória.", o "tchau, tchau" original e fade pro preto com o ar da cabine |

Todos os 37 arquivos entram no filme, menos um plano do público (trocado pela família olhando os fogos). Nada inventado: nenhuma cidade de origem, aeroporto ou data aparece, só o destino real (Penha, SC).

## Como refazer

Pasta de trabalho fora do repositório, apontada pela variável `BETO` (padrão: `~/beto-trabalho`). Nunca dentro do repositório.

```
$BETO/src/        originais (musica_ref.mp4, WA00xx.mp4, F0xx_*.jpg)
$BETO/norm/       vídeos com a rotação aplicada (ffmpeg -i X -r 30 -crf 14 ...), WA00xx e V22xx
$BETO/fotos/      fotos (F0xx_*.jpg da v1, P01..P14_*.jpg da v3) + mapas de profundidade (*.depth.png)
$BETO/models/     depth_vits.onnx (Depth Anything V2 small), sherpa-onnx-whisper-small/
$BETO/fonts/      Cormorant Garamond (normal e itálico) e Manrope, variáveis
$BETO/intro/      index.html + render.js + assets/ (d3, fontes, mapa.json, nuvens)
$BETO/mesa/       index.html + render.js + three (link pro pacote npm three) + hdri/apartment.exr + assets/ + quadros/
```

1. **Normalizar os vídeos:** a maioria vem 1024×576 com metadado de rotação −90. Sem reencodar, as folhas de quadros e o OpenCV veem o vídeo deitado.
2. **Mapa:** `node prep_mapa.js` (geojson dos estados → topojson → costa e divisas, com o sentido dos polígonos corrigido pro d3). Nuvens: `python3 gen_nuvens.py`.
3. **Profundidade das fotos:** `python3 profundidade.py $BETO/fotos/*.jpg` (Depth Anything V2 small em ONNX).
4. **Abertura:** v3: `python3 abertura_curta.py $BETO/intro/lista3.json` e `node intro/render.js $BETO/intro/quadros3 json:$BETO/intro/lista3.json` (cada quadro novo aponta pra um tempo da abertura antiga). A abertura inteira da v2: `node intro/render.js $BETO/intro/quadros 0 384`.
5. **Fala dos clipes:** `python3 transcrever.py` (Whisper small pelo sherpa-onnx). Serviu pra escolher os trechos ("Passamos!", "tchau tchau").
6. **Mesa de fotos:** `python3 gen_madeira.py $BETO/mesa/assets` (nogueira gerada do zero: cor, rugosidade, normal), `python3 mesa_prep.py` (as fotos impressas saem do próprio filme, com a cor final, e os quadros da foto que ganha vida) e `node mesa/render.js $BETO/mesa/quadros 2100 2289` em 3 processos (v3) (~2,6 s por quadro; até 3 subquadros nas partes rápidas pro borrão de movimento).
7. **Filme:** `python3 filme.py render <ini> <fim> parteN.mp4`, em 4 processos (2424 quadros na v3; a parte da mesa, 2090–2424, só depois dos quadros da mesa). `python3 filme.py quadros 12.8,22.4` gera quadros soltos em `$BETO/teste/` pra conferir antes.
8. **Som:** `python3 som.py trilha.wav` (monta a música pelos trechos de `MUSICA`). Ambiência de cabine, aviso sonoro e um som pra cada transição (papel, clique de câmera, fumaça, bolhas, luz apagando, fotos pousando na mesa), o áudio original dos clipes onde estão em 1× e só ganho fixo no fim (sem loudnorm dinâmico).
9. **Juntar:** `ffmpeg -f concat` das partes + a trilha, `-crf 20 -c:a aac -b:a 256k -movflags +faststart`.
10. **Conferir:** `python3 folha_quadros.py filme.mp4 folha.jpg 1.0` monta a folha com um quadro por segundo (tempo escrito em cada um).

O que o `filme.py` faz em cada plano:
- **Cor:** ajuste automático por plano (ganho até a luminância alvo e branco parcial) + um look único: curva em S, preto levantado, ombro nas altas, split tone e vibração. Pele natural, sem filtro forte.
- **Fotos:** Ken Burns com paralaxe 2.5D (remap pelo mapa de profundidade) e profundidade de campo.
- **Velocidade:** câmera lenta por fluxo óptico (DIS) e desfoque de movimento por média de quadros acima de 1,6×.
- **Transições novas da v3:** gotas de chuva que refratam a imagem (metaballs), tremor do rugido, troca de foco com bokeh, túnel (a câmera atravessa o arco do aquário: o fundo e as pessoas em velocidades diferentes, pelo mapa de profundidade), dissolução casada, giro, rolo de filme e página virando.
- **Transições da v2 (cada uma usada uma vez):** saída do branco, foto impressa voando, zoom com flash, dissolução por profundidade, chicote lateral, fumaça, painéis, chicote pra cima, ondas de água, vazamento de luz, carta virando, luzes apagando, congelar com flash e entrar na foto. Cortes secos só na batida e no corte casado da coroa.
- **Acabamento:** vinheta, grão, brilho nas luzes da noite e um degradê escuro no céu atrás dos títulos.

## Lições

- **Rotação:** sempre reencodar com a rotação aplicada antes de analisar ou compor.
- **Depth Anything V2 em ONNX:** a entrada é fixa em 518×518. Redimensionar pra 518×518 e voltar o resultado pro tamanho da foto.
- **Título atrás do cenário:** a máscara do céu (cor + profundidade) deixa as pontas dos ciprestes passarem na frente das letras. Se a máscara pegar demais, subir o texto em vez de afinar a máscara.
- **Nuvens de avião:** mistura em tela (screen) e textura clara. Com sombra, viram nuvem de tempestade.
- **Aviso sonoro de cabine:** o "plim" tem que ficar ~10 dB abaixo do refrão. Medir o RMS de cada camada antes de mixar.
- **Música do TikTok:** o áudio baixado do TikTok tem o jingle no fim. Cortar antes dele.
- **Escolher trecho:** transcrever a fala dos clipes. A fala boa ("tchau tchau") decide o plano final melhor que a imagem.
- **Repetitivo:** whip, zoom e flash parecem a mesma coisa (borrão + luz). Cada transição tem que ser de um tipo diferente e vir do conteúdo (fumaça do drift, água do aquário, luz do show, foto virando papel).
- **Vertigem (dolly zoom) com mapa de profundidade não funciona em foto com gente:** o remap duplica rostos e o preenchimento atrás da família borra. Foi trocada por um chicote pra cima.
- **Foto que vira vídeo:** a foto impressa é 2:3; quando ela enche a tela, o vídeo aparece com zoom (16/9)/(3/2) = 1,185. A textura sai do próprio quadro do filme e, nos últimos quadros, a imagem fica só emissiva (sem a luz do abajur), com uma fusão de 6 quadros: a emenda some.
- **Mesa realista:** veio quase reto e irregular, relevo bem fraco e verniz acetinado. Com relevo forte e veio ondulado parece lama de plástico. A luz do abajur na exposição certa (centro ~1× o albedo) e o verniz das fotos baixo, senão estoura.
- **Pico da trilha:** o áudio de um clipe mais longo (o grito no aquário) passou a ditar o pico e baixou o volume geral. Medir o pico e baixar o clipe.

- **Encurtar abertura animada sem refazer (v3):** remapear o tempo. Cada quadro novo aponta pra um tempo da abertura antiga por uma curva Hermite crescente; a parte que precisa ficar na batida (a janela) fica 1:1. Conferir que a curva nunca volta (velocidade ≥ 0).
- **Esticar música sem acelerar (v3):** repetir trechos inteiros de 16 batidas (4 compassos), escolhidos pela semelhança de croma/timbre entre o fim do trecho e o começo da repetição, e emendar 35 ms antes da batida com cruzamento curto. Conferir que o pico na emenda é o ataque da própria música e não um estalo.
- **Fotos de celular de parque:** algumas são lembranças montadas pelo parque (dinossauros colados). Tratar como foto normal, sem paralaxe forte, senão a montagem aparece.
- **Gotas na tela:** gota que só clareia parece meia-lua branca. Precisa refratar a imagem de verdade, borda escura e brilho pequeno.

## Falta

- O Davi ver a v3 no celular: abertura curta, fotos novas, fogos e as emendas da música.
- Música de terceiro: serve pra guardar e mandar pra família. Pra postar com anúncio ou uso comercial, trocar por música licenciada.
