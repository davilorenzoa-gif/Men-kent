# McLaren 765LT · pontos de luz (25/12/2026)

## v2 (principal, `edit.py`)
O Davi gostou da ideia, mas achou a v1 "muito repetitiva" e com "partes que falham, parece que bugou". A v2 (14,3 s) mudou:
- **Música contínua:** áudio do edit do @gem_cars (`/video/7483300908592368939`, faixa não identificada). Sobe, fica baixa de 3,1 a 4,8 s, pancada em 4,803 s e uma batida a cada 0,577 s.
- **4 passagens, cada uma com um movimento:** varre de lado, cai como areia, gira em espiral, abre de dentro do farol. Cortes secos no meio (roda, escapamento, aerofólio, farol).
- **Sempre tem carro de verdade na tela depois da pancada:** o plano novo começa a aparecer antes de o velho acabar de sair (`campo` diz a ordem de cada ponto e de cada pixel; `AT` é o atraso, `VO` o voo).
- Refazer: `SAIDA=out2 python3 edit.py K 858 4`, medir com `python3 sinc.py video.mp4`.

**Lições da v2**
- O mesmo truque em toda batida cansa e parece defeito. Efeito forte: 4 ou 5 vezes por vídeo, cada vez diferente, com plano limpo entre eles.
- **Música que corta o som + imagem que some junto = parece travamento.** Isso corrige a lição da v1 lá embaixo.
- Transição boa é a que dá pra ler no quadro parado: os dois planos visíveis e os pontos ligando um ao outro.
- Ponto empilhado estoura em branco: comprimir pelo canal mais forte mantém a cor.

## v1 (`edit_v1.py`, base do motor)

Edit pessoal do Davi ("mais um, esse aí eu achei muito simples", sobre a Huracán): 9:16, 1080×1920, 60 qps, 14,5 s. **Só o código fica no repo.**

**Ideia:** a música liga e desliga a cada 0,75 s. Som cheio = carro de verdade; som some = o carro vira 300 mil pontos em 3D e voa até virar o próximo ângulo, que "bate" no quadro exato da batida. Não há corte seco. Atrás do carro, "765LT" gigante de pontos; no chão, uma onda a cada batida.

## Fontes (terceiros, fora do repo)
- Carro: @_engineeuphoria no TikTok (`/video/7616441912941120781`, 1280×720). Licença não conferida.
- Música: áudio do vídeo do @luminance.fi (`/video/7500905585974594838`), faixa não identificada. Uso pessoal, com crédito; não serve pra anúncio pago nem trabalho de cliente.
- Profundidade: Depth Anything V2 Small (Apache 2.0). Letreiro: Inter Display Black (OFL).

## Refazer
Na pasta de trabalho: `a/` = quadros do vídeo; 6 quadros (27, 79, 124, 170, 220, 289) ampliados em `up/` com `gudev/ferramentas/nitidez_ia.py` (3840 px); `python3 recorte.py` (recorte + profundidade, `g_*.npz`); `font.ttf`; `SAIDA=out python3 edit_v1.py K 868 4` com K de 0 a 3 (~11 min). Prévia: `SUB=2`.  Outro carro = trocar `PL` (quadro, centro, escala, relevo, chão) e o letreiro.

Grade: 1ª batida no quadro 181, uma a cada 45 (25 cheios + 20 vazios), 15 batidas.

## Lições
- **"Simples" pro Davi é cravar na batida sem exagero, não é falta de ideia.** Só corte + zoom ele achou pouco. O que funciona: uma ideia forte repetida na batida.
- **Uma foto por ângulo basta:** foto ampliada + mapa de profundidade dá câmera 3D (até uns 7° no carro inteiro, 60° na nuvem).
- Ponto pequeno some em resolução cheia: conferir em `SUB=1`, a prévia pela metade engana.
- Chão de pontos visto de lado vira uma linha branca: só entra depois que a câmera desce.
- Carro cortado na borda do original: a borda se desfaz em pontos em vez de acabar reta.
- Serve pra GuDev: qualquer produto com foto boa (tênis, prato, joia) se monta em pontos.
