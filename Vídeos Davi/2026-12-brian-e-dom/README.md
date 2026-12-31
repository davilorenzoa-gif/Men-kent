# Brian e Dom (31/12/2026)

Edit pessoal do Davi, nunca case da GuDev. 20,3 s, 1080x1080, 60 q/s. Pedido depois da v4 do Brian ("Ta ótimo"): "mais um do zero, não copie esse, siga o mesmo estilo, pode usar a mesma música, vá se aprimorar".

**História:** rivais no sinal (vermelho, olhares, verde) → corrida → a encarada → irmãos → a última estrada, que se separa e vira branco. Nenhuma cena da v4 se repete.

**Do estilo (@jakkaee, medido na v4):** corte a cada 0,5 s, entrada escura e desfocada que acende em 4 quadros, clarão, preto e branco com zoom, chicote, cor bronze.

**Novo aqui:**
- a moldura que gira passa **atrás** da pessoa (recorte com RVM);
- em 3 viradas a **próxima cena já aparece nos cantos** no lugar do branco;
- Brian e Dom se alternam em close, um respondendo ao outro;
- tarja de cinema nos planos largos, pra caber os dois carros ou os dois rostos;
- sequência dupla (dois closes em 0,5 s) antes do clarão do meio;
- o sorriso do Brian dura 1 s inteiro: o respiro antes do fim.

**Refazer:** pôr os pacotes de cena em `../e5/pk/`, o RVM em `../e3/mod/rvm.onnx` e a música em `ref.m4a`; `ext.py 0..3`, depois `rend.sh`. `conf.py` confere quadros parados e clarões e compara com a referência (`../e8/ref.mp4`). Trocar cenas só em `plano.py`.

Vídeo, música e cenas ficam fora do repo (público). O Davi aprovou ("tá top, deixa assim") e apontou cenas repetidas (mesma multidão e mesmo carro várias vezes): não mexer, corrigir no próximo.
