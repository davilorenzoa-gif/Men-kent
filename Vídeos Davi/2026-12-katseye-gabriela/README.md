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
- Clipe oficial (repost @aeri3lle_, 1024×576, 293 s). **Cuidado: o áudio desse arquivo começa com fala do clipe, não com a música.** A música do edit é o **som oficial "Gabriela – KATSEYE" de 60 s** (versão de estúdio, começa no refrão; pausa em 2,04–2,56 s, drop em 3,08 s), baixado do TikTok (@idolizeyourcloset, `.m4a`). Na v3 o áudio saiu errado (fala) e foi trocado por esse.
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

## v3 · velocity (16/12/2026, principal)
Pedido do Davi: edit "velocity" igual aos tutoriais do TikTok, takes melhores, PNG de integrante que sobe de baixo e "pum", transições suaves. 24 s, 1080×1920, 30 fps, som oficial (grade de 146 bpm da v1).
- **Material novo** (TikTok, busca "3 videos for edit katseye" / "katseye gabriela scenepack", baixado com yt-dlp, fora do repo): scenepacks em 1080 com upscale Topaz do @caranthirs ("no credit required"), um escuro de estúdio e um rosa (Pandora), e o dance practice oficial de Gabriela (repost @gmanews, 720×1280). O clipe 576p saiu.
- **Velocity** (como nos tutoriais de CapCut @slyde.tutorials e @nq_tutorials: curva personalizada com um ponto por batida, alternando lento/rápido, "smooth slow-mo" ligado): velocidade = 0,28x entre as batidas com pico de 2,6x ~45 ms antes de cada batida (gaussiana de 55 ms); a fonte anda pela **integral** da curva; slow por **RIFE 4.6** (rife-ncnn-vulkan na CPU) só nos pares lentos; desfoque de movimento (5 sub-amostras) nos trechos rápidos; em cada batida zoom 5,5% + 2° alternando, flash branco fraco nas pares.
- **PNG que vira a cena** (referência do Davi: o carro que cai, para e no pum a cena dele aparece com ele no mesmo lugar): o PNG é o **1º quadro da cena seguinte**, recortado por ISNet e com o mesmo enquadramento/zoom/rotação do pum; sobe de baixo em 0,30 s (easeOutBack, rastro vertical), segura 0,13 s, e na batida vem flash forte + tremor e a cena continua dali. Usado no drop (B7, a da pose com o braço) e no "hands off" final (B53). A cena escolhida precisa **começar parada e com fundo limpo**: cena que começa com zoom/borrão ou com algo passando na frente dá recorte ruim.
- Transições: deslizar L/R/U/D (as bordas se encostam, desfoque na direção), rotação 90° com espelho nas bordas e desfoque de giro, tudo com smootherstep em 0,32 s centrado na batida.
- `v3/velocity.py`: `K=<pasta> python3 velocity.py prep` (recorta, RIFE, máscaras; cache por plano com hash) e `render t0 t1 saida.mp4`. A lista `PLANOS` é a timeline (batida de entrada, fonte, trecho, zoom, centro, transição; `pop` = PNG).
- Precisa por sessão: `apt-get install -y mesa-vulkan-drivers`, zip do rife-ncnn-vulkan (receita no `gudev/19`, seção 5) e o ISNet (`gudev/ferramentas/recortar_fundo.py --montar`). Render: ~12 min pro RIFE de 19 planos + ~3 min de render.

## v3.1 · mais suave (17/12/2026, principal)
Feedback do Davi na v3: "muita batida, toda hora pá", meio fora do tempo e PNG com fundo errado. Ele gostou das transições.
- **Sincronia:** a grade foi medida de novo no som oficial (`idolizeyourcloset_….m4a`, 60 s): 146 bpm, fase **0,172** (a v3 usava 0,205 e ainda adiantava o pico 45 ms). Áudio do edit = esse som, nunca o do clipe.
- **Mais clean:** 14 cenas de 4 batidas (eram 19), a velocidade só acelera a cada 4 batidas, no corte (`ACENTOS`), slow 0,38x, pico 2,0x e mais largo; zoom de 3% só nos acentos; flash só no pum; transições de 0,56 s (eram 0,32).
- **PNG:** recorte ISNet + cor do fundo do estúdio (fecha buraco no braço, abre o vão com cor de fundo, tira a franja). O ISNet oscila de um quadro pro outro: testar a máscara em ~10 quadros e começar a cena do pop no melhor (drop no quadro 250 do c2, `10.407`). No pop, o quadro do pum é sempre `s0 + 0,02`.


## v3.2 · velocity a cada 2 batidas (17/12/2026, principal)
Pedido do Davi depois da v3.1: "faz a técnica do velocity a cada 2 ou 3 batidas". `ACENTOS` passou de a cada 4 pra a cada 2 batidas (146 bpm = um acelerão a cada 0,82 s); o resto da v3.1 igual (cortes a cada 4, transições de 0,56 s, PNGs nos quadros 250 e 302). Pra "a cada 3", trocar o passo do `range` pra 3.

## v4 · velocity pela receita do tutorial @popo_hrtz (17/12/2026)
O Davi mandou o tutorial "Smooth Velocity" do CapCut (@popo_hrtz) e pediu "faz igual". Receita lida quadro a quadro e feita em código (`v4-tutorial/velocity.py`, usa o `v2/cine.py` pra cor/halação/grão e o `v2/limpa.py` pra tirar o texto; só o vídeo de apresentação 1080p):
1. **Corte na batida**: troca de cena a cada 4 batidas (146 bpm).
2. **Curva de velocidade** (no tutorial: pontos de 0,2x na batida e rápido entre elas, "smooth slow-mo" ligado): aqui 0,38x na batida de acento e pico de ~2x no meio (forma sen⁴, **média 1x**: a dança não sai do ritmo). **Acelerão a cada 2 batidas**, não a cada 1, porque o Davi já tinha dito na v3 "muita batida, toda hora pá".
3. **Keyframes** (no tutorial: um na batida e outro no meio entre batidas com zoom de 130%, objeto movido e rotação de 8°, curva "quad"): zoom até 130%, empurrão alternando o lado, rotação de 6–8°, ease in-out quad. Zoom-base de 104% pra a borda espelhada não aparecer.
4. **Sem interpolador**: no lento (0,38x) a fonte de 60 q/s quase dá 1 quadro por quadro, então mistura os 2 quadros reais vizinhos (zero fantasma, que era o problema do `minterpolate`). No rápido, média dos quadros dentro do obturador = motion blur de verdade, mais 3 amostras do zoom/rotação.
5. **Corte com efeito variado**: flash com zoom radial, prisma, brilho quente, tremida. Silêncio de 2,40–2,55 s no preto; final em neon da v2.
- **Fase da batida depende do arquivo de som**: no `mv.m4a` (som do repost do clipe) é **0,228 s**, medida por onsets; a v3 mediu 0,172 em outro arquivo. Medir sempre no áudio que vai no edit.
- O RIFE não rodou nesta conversa (rodar o binário baixado foi bloqueado pela permissão); com o acelerão a cada 2 batidas não fez falta.
- Trechos: folha de candidatos (3 quadros cada), só plano médio com rosto; plano aberto do grupo fica pequeno no 9:16, e close por trás não serve pro TikTok da irmã.
