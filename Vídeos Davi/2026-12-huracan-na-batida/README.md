# Lamborghini Huracán na batida (25/12/2026)

Edit pessoal do Davi ("faz mais um vídeo"): 9:16, 1080×1920, 60 qps, 13,6 s. **Só o código fica no repo.** Mesmo padrão do `2026-12-rs6-na-batida` (corte no bumbo, uma transição só, sem efeito).

**Ideia:** abre do escuro só com detalhes (retrovisor, escudo) e o carro inteiro só aparece na primeira batida forte (2,9 s). Depois detalhes laranja, um por batida, e fecha no carro inteiro apagando na última.

## Fontes (terceiros, fora do repo)
- Carro: @ludcars no TikTok (`/video/7722097994769665313` = quadros 0 em diante; `/video/7719557096072695073` = quadros 2000 em diante). Licença não conferida.
- Música: áudio do edit do @sky_caredit1 (`/video/7643454269626125588`), faixa não identificada. Uso pessoal, com crédito; não serve pra anúncio pago nem trabalho de cliente.

## Refazer
`a/%05d.jpg` = quadros dos dois vídeos. `SAIDA=out python3 edit.py 0 816 1`. Medir com o `sinc.py` da pasta da RS6. Grade: 1º bumbo em 2,902 s, intervalo 0,709 s; **a batida 7 não tem bumbo**, então o plano passa por cima dela.

## Lições
- Planos curtos do autor (~50 quadros) rendem 1,4 s com câmera lenta por fluxo óptico, sem travar.
- Quando o carro inteiro encosta na borda, entrar sem zoom (`zoomc`: o plano anterior aproxima, este só assenta).
