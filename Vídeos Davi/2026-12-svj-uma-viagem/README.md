# Lamborghini Aventador SVJ · "uma viagem só" (25/12/2026)

Edit vertical de 14,75 s (1080×1920, 60 q/s). Nasceu da crítica do Davi à Mercedes C63: **"transições sem sal"** e **"você monta o carro e faz ele andando, depois ele aparece no mesmo lugar, não fez sentido"**.

**Regra nova, vale pra todo edit:** cada troca sai de um objeto da cena anterior, e a ação continua. Se o carro arranca, o próximo plano é ele andando.

| Tempo | O que acontece | O que leva pra próxima |
|---|---|---|
| 0–0,83 | linha de luz desenha o carro, as 6 peças batem em 0,28 · 0,47 · 0,61 · 0,73 · 0,83 | farol acende (0,96) |
| 1,60–1,98 | arranca e passa por cima da câmera | a câmera vira 180° |
| 1,98–4,25 | indo embora **na mesma rua**, a gente vai atrás | mergulho na lanterna |
| 4,25–5,25 | túnel, saindo de dentro da lanterna | luminária do túnel atravessa a tela |
| 5,25–6,53 | túnel, de lado | a roda abre |
| 6,53–7,77 | estrada à noite, saindo da roda; o fogo do escape é do clipe (7,04 e 7,77) | o fogo toma a tela |
| 7,77–8,85 | o fogo queima e abre a rodovia de dia | outro carro passa colado na câmera |
| 8,85–9,88 | túnel de frente | farol |
| 9,88–10,91 | close do farol | farol |
| 10,91–12,44 | roda e farol presos no mesmo ponto, o mundo troca a cada batida | giro de câmera |
| 12,44–12,96 | traseira ao anoitecer | lanterna |
| 12,96–13,47 | de volta à rua do começo, a câmera ultrapassa | |
| 13,47–14,75 | ele chega, freia, apaga e sobra a linha de luz | emenda com o começo |

## Refazer
`limpa.py` (tira compressão) → `rastreio.py` (posição da roda, farol e lanterna quadro a quadro) → `edit.py` (4 processos: `SAIDA=out SUB=1 python3 edit.py 0..3 9999 4`) → ffmpeg. Conferência: `sinc.py`. O motor de desenho é o da `2026-12-m3-montagem`.

## Lições
- **Casar objeto com objeto:** rastrear o ponto nas duas cenas e pôr no mesmo lugar, tamanho e giro da tela na hora da troca. A roda precisou da imagem de cabeça pra baixo (210°) no meio do giro.
- **Fogo por ruído:** o ruído tem que emendar nele mesmo (filtro por Fourier + `BORDER_WRAP`), senão aparece uma linha reta no meio da tela.
- **Giro de câmera:** as duas cenas lado a lado, com 32 subquadros. Espelhar a borda deixa o carro com cara de duas cabeças.
- Pinça amarela virou vermelha num clipe pra não parecer outro carro.

## Direitos
Clipes de @future.svj.owner, @xrpmaxxing, @alcspots, @bearpro_ e @kars_14_ ("Owen Garceau"); são SVJ pretas diferentes. Música "NUNCA MUDA? (Slowed)", Scythermane & NXGHT! & MC Fabinho da Osk. Clipes, música e MP4 ficam fora do repo. **Não usar em anúncio pago.** Projeto pessoal do Davi, nunca case da GuDev.

## Conferido em 25/12
885 quadros, 0 parados, 8,5 Mbps, -11,9 LUFS, pico -1,9 dBFS; trocas a até ~35 ms da batida, menos 6,53 (a roda abre aos poucos). Render: ~20 min em 4 processos. Falta ouvir e ver no celular.
