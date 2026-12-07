# Beto Carrero World — Uma viagem para guardar (07/12/2026)

Filme de viagem da família do Davi, feito a partir de 15 vídeos e 5 fotos do Beto Carrero World.
É pessoal: **não é GuDev**, nunca usar como case nem postar pela GuDev.

- Formato: 9:16, 1080×1920, 30 q/s, 64,6 s, som estéreo normalizado em −14 LUFS.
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
| B18–B22 | Janela do avião com céu e nuvens. A câmera recua e depois entra pela janela até o branco |
| B22–B44 | Parte calma da música: foto na porta do avião (paralaxe 2.5D com mapa de profundidade), chegada, empolgação. Rampa de velocidade no fim |
| B44 (22,35 s) | **Drop da música:** foto no portal do parque, título "Beto Carrero World — Uma viagem para guardar" com as pontas dos ciprestes passando na frente das letras e uma varredura de luz |
| B56–B100 | Brinquedos ("Passamos! Passamos!"), deriva em câmera lenta com fluxo óptico, tirolesa com rampa 1→2,6×, aquário |
| B100–B112 | Velho Oeste e mundo medieval: menino no cavalo, as 3 crianças com coroa e espada, corte casado com o menino pondo a coroa |
| B112–B124 | Público vibrando e o show da noite (brilho nas luzes) |
| B124–B128 | Memórias em câmera lenta com fusão |
| B128–64,6 s | Caminhando até o avião ("tchau tchau"), em meia velocidade. Frase final em 3 tempos: "Os melhores momentos não ficam no destino. / Ficam / na memória." Fade pro preto com a música |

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
```

1. **Normalizar os vídeos:** a maioria vem 1024×576 com metadado de rotação −90. Sem reencodar, as folhas de quadros e o OpenCV veem o vídeo deitado.
2. **Mapa:** `node prep_mapa.js` (geojson dos estados → topojson → costa e divisas, com o sentido dos polígonos corrigido pro d3). Nuvens: `python3 gen_nuvens.py`.
3. **Abertura:** `node intro/render.js $BETO/intro/quadros 0 384` (Playwright, quadro a quadro).
4. **Fala dos clipes:** `python3 transcrever.py` (Whisper small pelo sherpa-onnx). Serviu pra escolher os trechos ("Passamos!", "tchau tchau").
5. **Filme:** `python3 filme.py render <ini> <fim> parteN.mp4`, em 4 processos (1938 quadros, ~1 s por quadro em cada um). `python3 filme.py quadros 12.8,22.4` gera quadros soltos em `$BETO/teste/` pra conferir antes.
6. **Som:** `python3 som.py trilha.wav`. Faz a ambiência de cabine, o aviso sonoro, whooshes, impacto e brilho nas transições, junta com o áudio original dos clipes (só onde estão em 1×) e normaliza com `loudnorm=I=-14:TP=-1.2`.
7. **Juntar:** `ffmpeg -f concat` das partes + a trilha, `-crf 20 -c:a aac -b:a 256k -movflags +faststart`.
8. **Conferir:** `python3 folha_quadros.py filme.mp4 folha.jpg 1.0` monta a folha com um quadro por segundo (tempo escrito em cada um).

O que o `filme.py` faz em cada plano:
- **Cor:** ajuste automático por plano (ganho até a luminância alvo e branco parcial) + um look único: curva em S, preto levantado, ombro nas altas, split tone e vibração. Pele natural, sem filtro forte.
- **Fotos:** Ken Burns com paralaxe 2.5D (remap pelo mapa de profundidade) e profundidade de campo.
- **Velocidade:** câmera lenta por fluxo óptico (DIS) e desfoque de movimento por média de quadros acima de 1,6×.
- **Transições:** corte seco, whip, zoom que entra na foto com desfoque radial, zoom com flash, flash, fusão e saída do branco.
- **Acabamento:** vinheta, grão, brilho nas luzes da noite e um degradê escuro no céu atrás dos títulos.

## Lições

- **Rotação:** sempre reencodar com a rotação aplicada antes de analisar ou compor.
- **Depth Anything V2 em ONNX:** a entrada é fixa em 518×518. Redimensionar pra 518×518 e voltar o resultado pro tamanho da foto.
- **Título atrás do cenário:** a máscara do céu (cor + profundidade) deixa as pontas dos ciprestes passarem na frente das letras. Se a máscara pegar demais, subir o texto em vez de afinar a máscara.
- **Nuvens de avião:** mistura em tela (screen) e textura clara. Com sombra, viram nuvem de tempestade.
- **Aviso sonoro de cabine:** o "plim" tem que ficar ~10 dB abaixo do refrão. Medir o RMS de cada camada antes de mixar.
- **Música do TikTok:** o áudio baixado do TikTok tem o jingle no fim. Cortar antes dele.
- **Escolher trecho:** transcrever a fala dos clipes. A fala boa ("tchau tchau") decide o plano final melhor que a imagem.

## Falta

- O Davi ouvir no celular e dizer se o volume das falas está bom.
- Música de terceiro: serve pra guardar e mandar pra família. Pra postar com anúncio ou uso comercial, trocar por música licenciada.
