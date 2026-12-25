# McLaren 765LT · pontos de luz (25/12/2026)

Edit pessoal do Davi ("mais um, esse aí eu achei muito simples", sobre a Huracán): 9:16, 1080×1920, 60 qps, 14,5 s. **Só o código fica no repo.**

**Ideia:** a música liga e desliga a cada 0,75 s. Som cheio = carro de verdade; som some = o carro vira 300 mil pontos em 3D e voa até virar o próximo ângulo, que "bate" no quadro exato da batida. Não há corte seco. Atrás do carro, "765LT" gigante de pontos; no chão, uma onda a cada batida.

## Fontes (terceiros, fora do repo)
- Carro: @_engineeuphoria no TikTok (`/video/7616441912941120781`, 1280×720). Licença não conferida.
- Música: áudio do vídeo do @luminance.fi (`/video/7500905585974594838`), faixa não identificada. Uso pessoal, com crédito; não serve pra anúncio pago nem trabalho de cliente.
- Profundidade: Depth Anything V2 Small (Apache 2.0). Letreiro: Inter Display Black (OFL).

## Refazer
Na pasta de trabalho: `a/` = quadros do vídeo; 6 quadros (27, 79, 124, 170, 220, 289) ampliados em `up/` com `gudev/ferramentas/nitidez_ia.py` (3840 px); `python3 recorte.py` (recorte + profundidade, `g_*.npz`); `font.ttf`; `SAIDA=out python3 edit.py K 868 4` com K de 0 a 3 (~11 min). Prévia: `SUB=2`. Medir com `sinc.py`. Outro carro = trocar `PL` (quadro, centro, escala, relevo, chão) e o letreiro.

Grade: 1ª batida no quadro 181, uma a cada 45 (25 cheios + 20 vazios), 15 batidas.

## Lições
- **"Simples" pro Davi é cravar na batida sem exagero, não é falta de ideia.** Só corte + zoom ele achou pouco. O que funciona: uma ideia forte repetida na batida.
- **Uma foto por ângulo basta:** foto ampliada + mapa de profundidade dá câmera 3D (até uns 7° no carro inteiro, 60° na nuvem).
- Música com volume que liga e desliga é a melhor pra efeito de transformar: o próprio silêncio pede a transição.
- Ponto pequeno some em resolução cheia: conferir em `SUB=1`, a prévia pela metade engana.
- Chão de pontos visto de lado vira uma linha branca: só entra depois que a câmera desce.
- Carro cortado na borda do original: a borda se desfaz em pontos em vez de acabar reta.
- Serve pra GuDev: qualquer produto com foto boa (tênis, prato, joia) se monta em pontos.
