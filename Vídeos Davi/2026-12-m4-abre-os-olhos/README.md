# BMW M4 "abre os olhos" (25/12/2026)
Pedido do Davi: "entra no TikTok, pesquisa edit de carro, pode ser tutorial, e faz uma pra mim, porque eu gosto". **Só o código no repo** (clipes e música são de terceiros). Vídeo: 12,8 s, 1080×1920, 30 qps, entregue na conversa.

## O que a pesquisa mostrou (12 edits e tutoriais vistos quadro a quadro)
- Os mais vistos (@swxft.404: R34 com 21,4 mi e 812 com 17,9 mi; @vbsvisuals M3 com 11,9 mi) têm a mesma forma: **começo quase preto com UM detalhe pulsando** (o emblema), depois a pancada e o carro inteiro torto na tela, e planos bem fechados: farol, emblema, escape, lanterna.
- Poucos planos longos no começo, cortes só na batida, uma cor dominante (roxo, azul, amarelo).
- Tutoriais em alta (@trendingcapcuttemplates 3 mi, @duekneel 432 mil): **carro recortado entra uns quadros antes, o cenário dele chega na batida**; curva de velocidade que entra correndo e segura.

## A ideia
A fera abre os olhos: no preto, só a linha amarela do farol se desenha → lanterna → emblema → preto → a M4 surge no escuro com o farol crescendo e o ronco tremendo a tela → pancada → fecha os olhos numa linha e apaga (emenda com o começo, dá replay).

## Fontes
- Clipes: @fuel_clipz (`/video/7516590751774510358`, pacote de clipes da M4, 1280×720, filmada de verdade). O autor chama de "car clips"; **não é licença conferida**.
- Música: áudio do edit da 812 do @swxft.404 (`/video/7269713833437039904`). Batidas em quadros: 27, 57, ronco 133–218, **pancadas 222, 252, 302, 332**.

## Refazer
`ffmpeg -i clipe.mp4 -start_number 0 m4/all_%05d.jpg` → quadros de 4 em 4 em `m4/in/<letra>_<nº>.jpg` → `gudev/ferramentas/nitidez_ia.py quadros esr.onnx m4/in m4/up 2560` (~6 s por quadro) → recortes ISNet em `m4/mt` (plano `a` inteiro, `d_00861`, `e_01296`) → `SAIDA=mout python3 edit.py K 385 4` com K de 0 a 3 em paralelo.

## Lições
- **Clipe 720p fraco vira bom com Real-ESRGAN** no quadro cheio; reduzir antes pra ir mais rápido perde o emblema e as letras.
- Só 1 quadro a cada 4 precisa ser ampliado: o meio sai por fluxo óptico (o clipe já é lento).
- Clipe deitado em vídeo em pé: continuar céu e chão com a cor da borda bem desfocada; espelho nítido denuncia, e em fundo com textura (pedra) é melhor sumir no preto.
- `linhas()` isola a luz do carro pela cor (amarelo ou vermelho) e deixa o resto preto: dá pra fazer com qualquer farol aceso.
- **Placa real de terceiro: apagar sempre** (`PLACA`, 4 cantos por quadro-chave).
