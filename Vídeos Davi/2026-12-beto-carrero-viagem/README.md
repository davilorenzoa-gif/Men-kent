# Beto Carrero World — Uma viagem para guardar (07/12/2026)

Filme de viagem da família do Davi, feito a partir de 15 vídeos e 5 fotos do Beto Carrero World.
É pessoal: **não é GuDev**, nunca usar como case nem postar pela GuDev.

- Formato: 9:16, 1080×1920, 30 q/s, som estéreo em ~−15 LUFS.
- **v2 (versão principal, 66,2 s):** pedido do Davi depois da v1: "mais animações, mudar as transições (muito repetitivo) e uma mesa com as fotos passando, seleciona uma e entra nela". Cada transição agora é diferente e tem motivo, e o fim tem a **mesa de fotos em 3D**. A v1 (64,6 s, cortes, whips, zooms e flashes) ficou em `filme_v1.py`/`som_v1.py` na pasta de trabalho.
- Música: o 1º vídeo que o Davi mandou como referência. É **"Viva La Vida" (Coldplay)**, não "Good Life" (o briefing citava a do OneRepublic). Corta antes do jingle do TikTok (59,8 s) e termina com o som ambiente.

## Privacidade

O repositório é **público** e os vídeos mostram crianças.
Aqui ficam **só o código e este README**. Os vídeos, as fotos, a música e o filme pronto ficam fora: o filme foi entregue ao Davi direto na conversa.
Pra refazer, os arquivos originais precisam ser mandados de novo.

## Estrutura do filme

Batida da música: 138 bpm. A batida k cai em `B(k) = 3,0 + 0,22426 + 0,434748·k` segundos do filme (a música começa em 3,0 s).

| Tempo | O que acontece |
|---|---|
| 0–2 s | Tela preta com ambiência de cabine de avião e aviso sonoro |
| 2 s–B18 | Mapa escuro do Paraná e de Santa Catarina. O avião entra de fora da tela, deixa a rota tracejada e a câmera desce até o pin "Beto Carrero World · Penha · Santa Catarina". Entra nas nuvens |
| B18–B22 (12,8 s) | Janela do avião com céu e nuvens. A câmera recua e depois entra pela janela até o branco |
| B22–B30 | Foto na porta do avião (paralaxe 2.5D). **Vira foto impressa** (borda de papel, gira em 3D, sombra) e é jogada pra fora; o vídeo do aeroporto está embaixo |
| B30–B44 | Aeroporto, empolgação, rampa de velocidade. Zoom com flash no drop |
| B44 (22,35 s) | **Drop:** foto no portal, título "Beto Carrero World — Uma viagem para guardar" com os ciprestes na frente das letras e varredura de luz |
| B56 | **Dissolução por profundidade:** o céu e os ciprestes se desfazem primeiro, a família por último, com uma luz quente na frente da onda |
| B56–B74 | "Passamos!", chicote lateral pro drift em câmera lenta. **A fumaça do drift cobre a tela** e o próximo plano sai dela |
| B74–B86 | Mãe e filho no brinquedo. **Dois painéis** entram deslizando na batida (meninos acenando em cima, recortado sem a moça que não é da família; o dino embaixo) e se abrem pra cima e pra baixo |
| B86–B96 | Foto da tirolesa em 2.5D → **chicote pra cima** → descida da tirolesa |
| B96–B100 | **Ondas de água** na tela entrando no aquário |
| B100–B108 | **Vazamento de luz quente** pro Velho Oeste; a foto do cavalo **vira como carta** e no verso está o reino medieval; corte casado da coroa |
| B112–B120 | Público; **as luzes se apagam** e o palco acende de dentro pra fora. O show desacelera e **congela com flash** no quadro mais nítido |
| B120–B134 (55,4–61,5 s) | **Mesa de fotos (3D):** o show é uma foto impressa na mesa e a câmera recua. 4 fotos chegam deslizando nas batidas 121–124 (a do avião por último), a câmera passa por cima com "Os melhores momentos / não ficam no destino.", a foto do avião levanta da mesa, **ganha vida** (o vídeo toca dentro dela) e a câmera entra nela |
| B134–66,2 s | Dentro da foto: caminhando pro avião, "Ficam na memória.". Volta a 1× quando a música acaba e o **"tchau, tchau" original** fecha o filme. Fade pro preto com o ar da cabine |
Todos os 20 arquivos entram no filme. Nada inventado: nenhuma cidade de origem, aeroporto ou data aparece, só o destino real (Penha, SC).

## Como refazer

Pasta de trabalho fora do repositório, apontada pela variável `BETO` (padrão: `~/beto-trabalho`). Nunca dentro do repositório.

```
$BETO/src/        originais (musica_ref.mp4, WA00xx.mp4, F0xx_*.jpg)
$BETO/norm/       vídeos com a rotação aplicada (ffmpeg -i X -r 30 -crf 14 ...)
$BETO/fotos/      fotos + mapas de profundidade (*.depth.png)
$BETO/models/     depth_vits.onnx (Depth Anything V2 small), sherpa-onnx-whisper-small/
$BETO/fonts/      Cormorant Garamond (normal e itálico) e Manrope, variáveis
$BETO/intro/      index.html + render.js + assets/ (d3, fontes, mapa.json, nuvens)
$BETO/mesa/       index.html + render.js + three (link pro pacote npm three) + hdri/apartment.exr + assets/ + quadros/
```

1. **Normalizar os vídeos:** a maioria vem 1024×576 com metadado de rotação −90. Sem reencodar, as folhas de quadros e o OpenCV veem o vídeo deitado.
2. **Mapa:** `node prep_mapa.js` (geojson dos estados → topojson → costa e divisas, com o sentido dos polígonos corrigido pro d3). Nuvens: `python3 gen_nuvens.py`.
3. **Abertura:** `node intro/render.js $BETO/intro/quadros 0 384` (Playwright, quadro a quadro).
4. **Fala dos clipes:** `python3 transcrever.py` (Whisper small pelo sherpa-onnx). Serviu pra escolher os trechos ("Passamos!", "tchau tchau").
5. **Mesa de fotos:** `python3 gen_madeira.py $BETO/mesa/assets` (nogueira gerada do zero: cor, rugosidade, normal), `python3 mesa_prep.py` (as fotos impressas saem do próprio filme, com a cor final, e os quadros da foto que ganha vida) e `node mesa/render.js $BETO/mesa/quadros 1660 1847` em 3 processos (~2,6 s por quadro; até 3 subquadros nas partes rápidas pro borrão de movimento).
6. **Filme:** `python3 filme.py render <ini> <fim> parteN.mp4`, em 4 processos (1986 quadros, ~1 s por quadro em cada um). `python3 filme.py quadros 12.8,22.4` gera quadros soltos em `$BETO/teste/` pra conferir antes.
7. **Som:** `python3 som.py trilha.wav`. Ambiência de cabine, aviso sonoro e um som pra cada transição (papel, clique de câmera, fumaça, bolhas, luz apagando, fotos pousando na mesa), o áudio original dos clipes onde estão em 1× e só ganho fixo no fim (sem loudnorm dinâmico).
8. **Juntar:** `ffmpeg -f concat` das partes + a trilha, `-crf 20 -c:a aac -b:a 256k -movflags +faststart`.
9. **Conferir:** `python3 folha_quadros.py filme.mp4 folha.jpg 1.0` monta a folha com um quadro por segundo (tempo escrito em cada um).

O que o `filme.py` faz em cada plano:
- **Cor:** ajuste automático por plano (ganho até a luminância alvo e branco parcial) + um look único: curva em S, preto levantado, ombro nas altas, split tone e vibração. Pele natural, sem filtro forte.
- **Fotos:** Ken Burns com paralaxe 2.5D (remap pelo mapa de profundidade) e profundidade de campo.
- **Velocidade:** câmera lenta por fluxo óptico (DIS) e desfoque de movimento por média de quadros acima de 1,6×.
- **Transições (v2, cada uma usada uma vez):** saída do branco, foto impressa voando, zoom com flash, dissolução por profundidade, chicote lateral, fumaça, painéis, chicote pra cima, ondas de água, vazamento de luz, carta virando, luzes apagando, congelar com flash e entrar na foto. Cortes secos só na batida e no corte casado da coroa.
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

## Falta

- O Davi ver a v2 no celular: transições, a mesa de fotos e o "tchau, tchau" no fim.
- Música de terceiro: serve pra guardar e mandar pra família. Pra postar com anúncio ou uso comercial, trocar por música licenciada.
