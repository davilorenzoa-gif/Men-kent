# Sentry · "It shines" (31/12/2026)
Pessoal, não é GuDev. Recriação fiel do edit de @phznyl (tiktok.com/@phznyl/video/7721586992990948609), 1080×1080, 60 q/s, 1524 quadros (25,4 s). Vídeo, música e quadros ficam **fora do git**.

## O que a referência faz (medido)
- **Fonte:** pacote @iuliscenepacks (vídeo 7720070873704582433), que é o quadro inteiro do filme (2,39:1) espremido em 1080×1080. Ele estica 1,374× na horizontal e corta: sem zoom, sem tremida, velocidade real. No filme em 1920: a faixa das linhas 139–941 vira 1484×1088.
- **CC:** quase nenhum. Curva única que soma 2 a 4 níveis; sem nitidez extra (testado: reforçar piora o erro).
- **Transições:** 4 clarões brancos (62, 320, 840, 1229) e 3 fusões (104–115, 491–500, 1007–1010). A opacidade de cada quadro está em `CLARAO` e `FUSAO` no `edit.py`.
- **6 janelas:** o plano seguinte (ou o anterior, na 584) aparece antes num pedaço da tela: retângulo, metade esquerda, metade de cima, metade de baixo e faixa do meio (`JAN`).
- Resto é corte seco. Final: 162 quadros do voo e preto do 1442 ao fim.

## O nosso
24 planos, no mesmo quadro de entrada e saída, com outros trechos do filme (pacote acima + @thebigscreen4/7696914668006198542 em 1920×1080 pro Void sobre Nova York). Som idêntico ao original (MD5).

## Refazer
Baixar `o.mp4` (referência), `pk/iuli.mp4` e `pk/big4.mp4`; `extrai.py` → `folha.py` (enquadramento) → `edit.py q0 q1 parte.mp4` em paralelo → concat com o áudio do `o.mp4` → `confere.py`. Trocar cena ou enquadramento: `plano.py`.

## v2 (31/12/2026, principal)
O Davi gostou da v1 ("Ótimo, mantém assim") e pediu "só mude algumas cenas, para não parecer cópia". Edição idêntica, 7 planos trocados: abertura (Bob na rua), poltrona com milk-shake, rosto no asfalto, mão sobre a torre, Void com o Empire State e o helicóptero, Bob caído no laboratório e, no fim, o Void derrubando o helicóptero. `projeto/plano.py` = v2; `plano_v1.py` = v1.

## Falta
O Davi ver e ouvir a v2. Música e cenas são de terceiros: só uso pessoal.
