# Brian O'Conner · Tokyo Drift (31/12/2026)

## v2 (31/12/2026, versão principal)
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
