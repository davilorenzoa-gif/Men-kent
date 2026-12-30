# Edit KATSEYE · "bare minimum :)" (30/12/2026)
Edit 1:1 (1080×1080, 60 q/s, 17 s) recriando a estrutura de um edit do Neymar mandado pelo Davi, com a KATSEYE. **Pessoal, não é GuDev.** Vídeo e música são de terceiros: nada de mídia aqui, só código.

## O que a referência faz (medido pelo tempo real dos quadros)
- Bumbo a cada **0,7042 s** (170,4 bpm, 2 batidas), grade `6,318 + k·0,7042`. Pancada da voz em 3,487 s, 1º corte do loop em 4,91 s, fim em 16,18 s.
- **O prompt pronto que veio junto errava**: dizia corte a cada 0,5 s, tremidas e 2ª parte acelerada. Na medida: corte a cada 0,70 s, **nenhuma tremida**, e a 2ª parte é o mesmo loop de 8 planos repetido.
- Todo plano **chega desfocado e claro, assenta em ~5 quadros (30 q/s), e escurece nos últimos 4**. Cada corte tem um gesto: onda, porta preta que abre no meio → faixa que alarga, rolagem 3D com fundo cinza e branco no corte, aparição pelas partes claras (luma), foco, risco de lado, raio.
- `estudar.py` usa q/s médio: em vídeo de quadros irregulares os tempos saem esticados (aqui 1,7%). **Conferir com o PTS.**

## Versão 2 (principal, 30/12/2026)
A 1ª foi reprovada: "não tá condizente, tem um reverse, as transições estão diferentes, quero exatamente igual". O erro: medi os **cortes** e imitei o miolo de cada cena no olho. Na 2:
- **Movimento copiado por medida.** `medir.py` alinha cada quadro da cena com o do meio dela e tira escala, giro, posição, desfoque e luz; vira `curvas.json`, que o `edit.py` toca. As pontas em que a medida se perde (porta, faixa, rolagem, cena seguinte entrando) foram corrigidas olhando os quadros.
- **Vai e volta:** em quase toda cena o zoom entra e depois recua pelo mesmo caminho até o corte. **A imagem anda pra trás de verdade** no fim das cenas 7 (vira aos 0,49 s) e 8 (0,53 s). Na abertura o gesto abre, volta e abre (vira em 1,76 s), em pulsos de velocidade.
- **Rolagem 3D:** a cena fica em pé; quem gira é a faixa (24° → 2°, clarão, 2° → 34°).
- Planos escolhidos pelo gesto e pela cor do Neymar: abertura e giro `k2`; loop `k2`, `yoon4` (mãos na cabeça), `lara3` (olha pro lado, blusa branca), `dani2` (encara), `grupo6` (mão no rosto), `megan4` (ri de lado), `sophia1`, `g8` (blusa amarela andando).
- Conferido: 1023 quadros, 0 repetidos, curva de nitidez 0,85 a 0,98 igual à da referência nas 8 cenas.

Fontes: scenepacks do @caranthirs no TikTok, `tiktok.com/@caranthirs/video/<id>`: `k2` 7709882926409829684 · `yoon4` 7706044494919159061 · `lara3` 7697482041138416916 · `dani2` 7714593309708127509 · `grupo6` 7706853289345715477 · `megan4` 7697485197779963156 · `sophia1` 7709458445577080085 · `g8` 7709737537094438164

## Versão 3: só a abertura mudou
O Davi achou o começo da 2 "meio travadão" e pediu "um reverse mais suave". Medido: eram 11 quadros reais esticados em 3,5 s e uma curva com patamares (velocidade de 10 a 0,1 e de volta). Agora: `k2` 10,32 a 12,03 s (42 quadros reais, câmera chegando e braços mexendo) e **um cosseno só** (`ABRE`), que vira em 1,76 s; o recorte acompanha o rosto (`mira`). 0 quadros repetidos.

## Versões 4 e 5 : volta mais lenta
"Tá muito rápido o reverse, deixa um pouquinho mais lento." Pico da velocidade ~29% menor pela curva. Na 5 ele pediu "só mais um pouquinho lento": `RITMO` 65 → 54, vira em 1,45 s. Ajuste numa linha só do `edit.py`: `VIRA, RITMO, CURSO` (menor `RITMO` = mais lento). A virada parava 6 quadros porque a interpolação grudava no quadro real, e o clipe tinha passos desiguais: resolvido com `passo_igual`. Só a abertura precisa ser renderizada de novo (quadros 0 a 383).

## Versão 6 (principal): os reverses de dentro do bloco
O Davi esclareceu: o reverse rápido demais era o das **cenas do meio** ("vai muito rápido e volta muito rápido"; quer "mais suave, mais clean"), não o da abertura. Nas 8 cenas: trecho de clipe mais curto (câmera lenta), velocidade quase constante, vai e volta da câmera a 55% do medido no Neymar (`SUAVE`) e sem quina, avanço leve constante pra nunca parar. As cenas 7 e 8, com reverse de verdade, usam um cosseno só (`ida_volta`). Pico de velocidade da 7: 5,0 → 1,8; da 8: 4,6 → 0,9. Cortes, textos, cor e abertura (a da 5) iguais.

## Refazer
`K=<pasta fora do repo>` com `src/<nome>.mp4` e `ref/ref.wav` (som da referência). `python3 edit.py folha 4.8 7.2 0.033 folha.jpg` pra olhar, `python3 edit.py render saida.mp4`. Trocar cena = linha em `CENAS`.

## Lições
- Scenepack tem corte escondido na mesma cena: medir a diferença entre quadros antes de escolher o trecho (o motor avisa).
- Olhar o olho: em plano de 0,7 s, uma piscada ocupa metade da cena.
- Créditos do HasData acabaram em 30/12: `yt-dlp --flat-playlist` no perfil lista os vídeos e as hashtags sem gastar nada.

- **"Igual à referência" = medir dentro da cena, não só o corte**, e montar os dois lado a lado antes de entregar.

- **Reverse suave = cosseno contínuo, sem patamar, e clipe com pelo menos 1 quadro real a cada 3 da tela.**

## Falta
O Davi ver e ouvir no celular.
