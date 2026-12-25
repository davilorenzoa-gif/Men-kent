# Skyline R34 · o carro que sai do mangá (25/12/2026)

Edit pessoal do Davi ("faz mais um edit"): 9:16, 1080×1920, 30 qps, 17 s. **Só o código fica no repo.**

**Ideia:** uma página de mangá se desenha na batida (traço, preto, retícula), com o som escrito em japonês. No silêncio só o farol acende em cor. Na pancada (quadro 158) a página rasga e o R34 sai dela colorido. No fim a cor volta pro papel e entra つづく ("continua").

## Fontes (terceiros, fora do repo)
- Carro: vídeo do @hiphopdigclub no TikTok (`/video/7707933961590148366`), filmado por @visionproject.89 (Instagram). Licença não conferida.
- Música: "Montagem Uranium (super slowed)", tirada do vídeo do @siboliya_bigwolf (`/video/7645655377761029397`).
- Fontes: Reggae One e Dela Gothic One (OFL). Uso pessoal, com crédito; não serve pra anúncio pago nem trabalho de cliente.

## Refazer
Pasta de trabalho: `a/%05d.jpg` (quadros do vídeo com `transpose=1`; o código gira 180°), `mt/` (recortes do carro, `recorte.py K` com K de 0 a 3, BiRefNet em `../bgr/medium.onnx`, quadros em `lista.txt`), `font/`. Depois `SAIDA=out python3 edit.py 0 510 1`; `SUB=2` pra prévia. Render: ~4 min em 4 processos.

## Lições
- Vídeo deitado em edição vertical: quadro inclinado + carro recortado vazando a borda, em vez de cortar o carro.
- Foto vira mangá com `tinta()`: iguala a luz local, traço por diferença de gaussianas, preto chapado e retícula calculada na tela (não na foto). Carro escuro precisa de `claro` 1,4 a 1,8, senão vira mancha.
- Cacos da página: claros e fora da tela em ~12 quadros, senão tapam o carro na hora mais forte.
- `pint` faz a cor entrar por pontos que crescem. Serve pra lanchonete, barbearia, quadrinho.
