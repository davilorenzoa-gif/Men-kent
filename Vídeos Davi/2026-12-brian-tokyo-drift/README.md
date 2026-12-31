# Brian O'Conner · Tokyo Drift (31/12/2026)

## v4 (31/12/2026, versão principal): fiel ao edit do @jakkaee
O Davi mandou um edit do Brian feito por @jakkaee (TikTok) e pediu "assim as batidas, que fique mais semelhante a isso possível". A v3 **não era** o alvo. 20,3 s, 1080×1080, 60 q/s, música da própria referência (contínua, do 0).
- **Batida:** um corte a cada 0,5 s (120 bpm). Os 17 clarões brancos caem nos mesmos quadros da referência.
- **Cada cena é um golpe:** entra em ~0,87x ou ~1,2x, desfocada como lente (luz vira bolinha) e escura; assenta em 5 quadros; câmera lenta; nos 6 últimos quadros a luz cai até ~40%. Isso, repetido, é o soco. Curvas medidas quadro a quadro (`mede.py`).
- **Giro:** quem gira é a **moldura**; a pessoa fica em pé, com borrão horizontal. Cantos brancos (ou pretos) em 5, 12, 30, 65 graus, 1 quadro branco, a cena nova entra com a moldura em 42, 21, 10, 5, 0.
- **Chicote** vertical de 1 quadro nas outras passagens. No meio de 2 cenas por volta: clarão + salto de zoom de 1,3x em preto e branco. Carros com tarja preta.
- **Cor:** curva tirada comparando 5 cenas com o filme original: meio-tom sobe muito, preto fundo, pele bronze apagada, neon azul-lilás, vermelho vira coral.
- **Diferença de propósito:** a referência repete os 8 s finais; aqui são 32 cenas diferentes + abertura. Marca pequena "davi" no lugar da do autor.
- Código em `projeto-v4/`. Falta o Davi ver e ouvir.

## v3 (31/12/2026): direção própria
Pedido depois da v2 ("isso tá legal"): "umas rotação, umas câmeras lentas, umas batidas"; misturar Arthur, Aranha e KATSEYE; "crie uma direção própria, não fique preso a um efeito".
- **Três tempos:** preto e prata só com a íris e o painel em azul → a cor explode no grave (batida 4) com o Skyline → câmera lenta dourada até "FOR PAUL".
- **Rotação (Arthur, Jason):** sai de uma cena e continua na outra, em volta do olho, farol ou volante (`AN`); 7 a 9° saindo em ~15 quadros e assentando em ~26. Zoom sempre cobre a tela (`cobre`), sem borda espelhada. Nos DRIFT o mundo gira 3x pro mesmo lado e a palavra fica parada.
- **Câmera lenta (KATSEYE velocity):** corre no corte, desacelera no meio, empurrão na batida (`rampa`); trecho de cada clipe em `U`.
- **Batida:** só nos graves medidos (`PU`): zoom de 4,5% que entra em 3 quadros e solta devagar, leve separação de cor. Sem tremida.
- **Empurrão:** 3 cenas entram empurrando a anterior (`DESL`), na direção do carro. **Clarão** do Aranha nos graves. Do Homem de Ferro ficaram a letra, o vidro e um par de janelas antes do DRIFT.
- BRIAN | O'CONNER dos dois lados do rosto, sem cobrir. Plano do olho estabilizado pela íris (`iris.json`).
- Mesma música contínua da v2. Código em `projeto-v3/`. Falta o Davi ver e ouvir.

## v2 (31/12/2026)
O Davi reprovou a v1: "a música fica recomeçando e parando", "essa rotação tá muito rápida, não tá clean", "faz exatamente igual esses últimos vídeos" (o modelo é o Homem de Ferro, o do "CAT'S EYES").
- **Música:** um trecho contínuo do arquivo (1,98 s a 30,85 s), sem emenda; só um fade no fim.
- **Sistema do Homem de Ferro:** 16:9 1920×1080 60 q/s, corte seco com 1 quadro branco na batida, janelas com a próxima cena, mesma curva de cor, a letra da música palavra por palavra (branca e vermelha, com sombra dura, entrando em perspectiva), palavras gigantes de vidro (BRIAN, TOKYO, GO, DRIFT) e DAVI pequeno. **Nenhum giro nem zoom acrescentado.**
- Do Aranha: clarão quando o grave entra. Do Sentry: só 2 fusões, na estrada do final.
- Cena casada com a palavra: SEEN = ele olhando, GO = semáforo verde, FAST AND FURIOUS = Supra, cada DRIFT = um corte de carro.
- 28,9 s, 1.732 quadros. Código em `projeto-v2/` (usa `caminhos3d.json` do Homem de Ferro, a pasta de clipes e os quadros ampliados da v1). Letras W e F desenhadas agora em `glifos.py`.
- Falta o Davi ver e ouvir.

# v1 (reprovada)

Edit pessoal do Davi (não é GuDev). 27,4 s, 1080×1080, 60 q/s. Música: Teriyaki Boyz, "Tokyo Drift". **1º edit sem vídeo de referência**: direção nossa, somando os anteriores. Vídeo, música e cenas ficam fora do repo.

Pedido: "tudo que você aprendeu, as transições dos vídeos que eu te mandei, as rotações, não pode ser tão rápido, algo mais clean, digna".

## História
Olhar → Skyline → nome → corrida de 2001 → Velozes 2 (os dois "drift") → pôr do sol → o filho → último sorriso no Supra branco → a estrada se separa → céu branco, "FOR PAUL". A cor vai do frio (prata e azul) pro dourado.

## Ideia que amarra: círculos
Íris azul → velocímetro → farol → semáforo → lanternas do R34.

| batida | cena | passagem pra próxima | veio de |
|---|---|---|---|
| 0–4 (só sino) | olhos em prata, íris azul | entra girando na íris, o velocímetro nasce dentro | Aranha, Supra |
| 4–6 (grave) | velocímetro | giro + 1 quadro branco | Homem de Ferro |
| 6–8 | R34 passando | chicote no sentido do carro | Aranha |
| 8–12 | BRIAN atrás dele, rosto no lugar do I | as letras viram janela e ele passa pela câmera | Arthur, Homem de Ferro |
| 12–16 | rosto em azul, farol | o farol engole a tela | Aranha |
| 16–18 | rosto de 2001, giro lento nos olhos | giro | Homem de Ferro |
| 18–20 | Charger → Supra, câmera de lado | os carros encolhem pro reflexo do semáforo | novo |
| 20–23 | semáforo, verde no "go" | entra no verde | novo |
| 23–27 | Supra e rosto ("fast and furious") | chicote, zoom com giro | Arthur |
| 27–34 | cavalo de pau do Evo e salto da ponte, um em cada "drift" | vertical | |
| 34–36 | pôr do sol (a faísca estoura e vira céu) | luz do sol | Sentry |
| 36–58 (só sino) | filho, sorriso, dois carros, estrada, FOR PAUL | faixa de luz, fusões longas | |

## Música
Batida 0,47312 s (126,8 bpm), compasso 0 em 3,87 s do arquivo inteiro. Montagem: 1 compasso de sino → compassos 3 a 10 → sino da introdução de novo como despedida. Emendas em cabeça de compasso, fusão de 8 ms.

## Fontes
Cenas oficiais do @movieclips no TikTok (corrida da ponte, Pink-Slip Race, Audition Race, Brian Races Dominic), pacotes de cenas de Velozes 1 e 2 e o final do Velozes 7 em 1080p. Marca d'água fora do recorte.

## Refazer
`projeto/`: `plano.py` (cenas e batidas), `ext.py` (extrai), `matte.py` (recorte), `edit.py` (motor), `ver.sh q,q` (folha de prévia), `som.py` (áudio).
