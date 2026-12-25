# Audi RS6 na batida (25/12/2026)

Edit pessoal do Davi: 9:16, 1080×1920, **60 qps**, 14,5 s. **Só o código fica no repo.**

**Pedido:** "acerte mais nas batidas e nas transições, sem deixar muita batida exagerada. Faça o simples."

**Ideia:** a porta da garagem sobe na primeira batida, a RS6 aparece por fora e por dentro, sai, e a luz apaga na última. Todo corte cai num bumbo. Uma transição só: a câmera aproxima e o movimento continua no plano seguinte. Sem tremor, flash, texto ou efeito de cor.

## Fontes (terceiros, fora do repo)
- Carro: @manueldb_media no TikTok (`/video/7585678693142400289`), 1080×1920 a 60 qps. Licença não conferida.
- Música: áudio do edit do @valga.edit (`/video/7666066377421131041`), nome da faixa não identificado. Uso pessoal, com crédito; não serve pra anúncio pago nem trabalho de cliente.

## Refazer
`a/%05d.jpg` = quadros do vídeo. `python3 ataques.py video.mp4 B.wav` mede os ataques; `T0` e `DT` no `edit.py` são o 1º bumbo e o intervalo. `SAIDA=out python3 edit.py 0 870 1`. Planos em `PL` (batida, quadros, ritmo, transição).

## Lições (valem pra todo edit)
- **Este é o gosto do Davi:** corte cravado e transição limpa valem mais que efeito.
- Escolher a música pela regularidade: medir os ataques do grave em ms e ver se cabem numa grade fixa (aqui 0,59565 s, 100,7 bpm).
- Fazer em 60 qps: o erro de corte cai pela metade.
- O novo plano tem que estar **inteiro na tela no quadro da batida**. Animação de entrada que assenta depois parece atraso.
- Medir no MP4 pronto com `sinc.py` (corte × bumbo). Aqui: 15 cortes, pior erro 11 ms.
- Velocidade rápido-lento-rápido dentro do plano dá fluidez sem efeito.
