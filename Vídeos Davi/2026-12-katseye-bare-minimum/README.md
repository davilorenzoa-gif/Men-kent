# Edit KATSEYE · "bare minimum :)" (30/12/2026)
Edit 1:1 (1080×1080, 60 q/s, 17 s) recriando a estrutura de um edit do Neymar mandado pelo Davi, com a KATSEYE. **Pessoal, não é GuDev.** Vídeo e música são de terceiros: nada de mídia aqui, só código.

## O que a referência faz (medido pelo tempo real dos quadros)
- Bumbo a cada **0,7042 s** (170,4 bpm, 2 batidas), grade `6,318 + k·0,7042`. Pancada da voz em 3,487 s, 1º corte do loop em 4,91 s, fim em 16,18 s.
- **O prompt pronto que veio junto errava**: dizia corte a cada 0,5 s, tremidas e 2ª parte acelerada. Na medida: corte a cada 0,70 s, **nenhuma tremida**, e a 2ª parte é o mesmo loop de 8 planos repetido.
- Todo plano **chega desfocado e claro, assenta em ~5 quadros (30 q/s), e escurece nos últimos 4**. Cada corte tem um gesto: onda, porta preta que abre no meio → faixa que alarga, rolagem 3D com fundo cinza e branco no corte, aparição pelas partes claras (luma), foco, risco de lado, raio.
- `estudar.py` usa q/s médio: em vídeo de quadros irregulares os tempos saem esticados (aqui 1,7%). **Conferir com o PTS.**

## Planos
Abertura Lara · fusão com o texto e Daniela · loop: Daniela, Yoonchae, Megan, Lara, grupo (GAP), Manon, Sophia, grupo (Gnarly).
Fontes: scenepacks do @caranthirs no TikTok (uso livre, sem exigir crédito), baixados com yt-dlp; a hashtag de cada post diz quem é a integrante. Links = `tiktok.com/@caranthirs/video/<id>`:
`lara1` 7722435384596024582 · `lara2` 7709459585052052756 · `dani2` 7714593309708127509 · `yoon2` 7714600581410671879 · `megan2` 7714597502460251413 · `manon2` 7701720239599504660 · `sophia1` 7709458445577080085 · `grupo3` (GAP) 7710940624287026453 · `grupo6` (Gnarly) 7706853289345715477

## Refazer
`K=<pasta fora do repo>` com `src/<nome>.mp4` e `ref/ref.wav` (som da referência). `python3 edit.py folha 4.8 7.2 0.033 folha.jpg` pra olhar, `python3 edit.py render saida.mp4`. Trocar cena = linha em `CENAS`.

## Lições
- Scenepack tem corte escondido na mesma cena: medir a diferença entre quadros antes de escolher o trecho (o motor avisa).
- Olhar o olho: em plano de 0,7 s, uma piscada ocupa metade da cena.
- Créditos do HasData acabaram em 30/12: `yt-dlp --flat-playlist` no perfil lista os vídeos e as hashtags sem gastar nada.

## Falta
O Davi ver e ouvir no celular. A porta preta divide o rosto da Daniela ao meio, como na referência (no Jason 2.0 ele não gostou de rosto fatiado).
