# Edit KATSEYE · "Gabriela" (16/12/2026)

Edit 9:16 de 31 s pra irmã do Davi postar no TikTok. **Pessoal, não é GuDev.**
Vídeo e música são de terceiros (HYBE/KATSEYE e fãs): **nada de mídia no repositório**, só o código.

## O que tem no vídeo
- Abre no letreiro neon "Gabriela" do clipe com "i'm begging you"; close da rosa; "hands off" com o dedo apontado (pausa da música em 2,40–2,55 s vira tela preta).
- **Drop em 3,08 s**: flash + "GABRIELA" gigante tremendo; cortes a cada 2 batidas entre o clipe oficial (escritório vermelho) e o show de Londres (palco vermelho).
- "la / la la / la la la" com RGB separado e um corte por batida; "back off of my fella" nas cenas de confronto do clipe.
- "you can have anyone else you want" mais calmo (carro com rosas, véu de noiva, câmera a 0,8x).
- "la la la la" final rápido e o neon de volta com "KATSEYE".

## Fontes (baixadas do TikTok com yt-dlp)
- Clipe oficial (repost @aeri3lle_, 1024×576, 293 s). O **áudio dele é o som oficial "Gabriela – KATSEYE" de 60 s** (versão de estúdio, começa no refrão): é a música do edit.
- Show de Londres (@zara.moons, 1080×1920), dance break (@fragilefangs), turnê (@that_one_felix).
- A versão 1080p da performance (@slvd_1) foi descartada: "Slowed Reverb" escrito no meio, cor mexida e câmera lenta.

## Ritmo e letra (som oficial)
- **146,0 bpm** (autocorrelação em 16/32/64 batidas; o 144,65 do fan site era de um edit acelerado). Grade: batida k = 0,205 + k·0,41096 s; drop em k=7 (3,082 s).
- Letra no tempo pelo Whisper small.en (sherpa-onnx) em janelas de 3 batidas: begging you 0,2 · hands off 2,3 · Gabriela 3,1 · Gabriela 6,4 · la la la 7,2 · back off of my fella 8,8 · Gabriela 10,9 · la la la 13,4 · you can have anyone else 16,6 · begging you 19,9 · hands off 21,6 · la la la la 26,9 · verso entra em 29,9.

## Como refazer
Pasta de trabalho fora do repo (`$K`) com `src/` (vídeos), `fonts/` (Playfair Display Italic + Montserrat, google/fonts) e `models/esrgan.onnx` (`gudev/ferramentas/nitidez_ia.py modelo`).
1. `python3 grade.py mv.m4a` (bpm e fase) e `python3 -I tr.py <modelo whisper> mv16.wav` (letra).
2. `python3 edit.py $K preview [tempos]` → folha com o 1º quadro de cada corte (`prev/folha.jpg`).
3. `python3 edit.py $K prep` + `bash up.sh $K` → cortes do clipe ampliados no Real-ESRGAN (600 quadros, ~15 min).
4. `python3 edit.py $K render 0 15.5 p1.mp4` e `render 15.5 31 p2.mp4` em paralelo, juntar com o áudio (0–31 s, fade 30,1–31) e `-crf 27` (42 MB).

## v2 · versão cinema (16/12/2026, principal)
Feita a partir do edit de referência do @lvcas.ae, com a linguagem dele: slow motion interpolado, rampas de velocidade, desfoque de direção, aberração cromática, transições arrastadas e de foco, grão, halação, vazamento de luz e flash. Cor vinho com sombras azuladas. 23 s, 1080×1920, 30 fps, com o som oficial do TikTok (146 bpm; drop em 3,08 s; cortes na grade `B(k)=0.205+k*0.41096`).
- Material: **só imagem oficial** (clipe de Gabriela + vídeo de apresentação), escolha do Davi. Nenhuma gravação de fã. Não é licenciado (como todo fan edit): pode ter aviso ou o áudio mutado. Postar com o **som oficial** do TikTok.
- `v2/cine.py`: motor do edit (`prep` → `up` (Real-ESRGAN nos recortes do clipe) → `render t0 t1 saida`). A lista `PLANOS` é a timeline: (início, fonte, ponto de entrada, centro do recorte, velocidade início/fim, transição).
- `v2/limpa.py`: tira o texto "Slowed Reverb" e a marca d'água do vídeo de apresentação 1080p usando **outra cópia limpa** (720p): tempo alinhado por correlação (±0,25 s), posição por ECC (afim), cor por **transformação quadrática ajustada em 24 pares de quadros** (`cor.npy`, refazer se trocar a fonte) + correção de anel limitada a ±12, máscara com borda suave.
- **Slow motion (16/12):** o `minterpolate` abaixo ficou fraco na dança (borrão e contorno duplicado); **testado o RIFE no mesmo dia: bem melhor, sem fantasma** (comando e tempo no `gudev/19`, seção 5). Próxima versão do edit: trocar o `minterpolate` do `cine.py` pelo RIFE nos planos lentos.
- Lições: correção de cor por canal deixa a emenda verde (a quadrática global resolve); `minterpolate=mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` deixa slow motion liso a 90–180 fps; neon do título por cima dos dançarinos pesa: menor e mais alto.
