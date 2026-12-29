# 911 · Corrida na chuva (28/12/2026)

Vídeo pessoal do Davi (nunca case da GuDev). Meta: o nível da referência do @rabbitchyy, em que o 3D guia e a IA de vídeo dá o realismo.


**Versão principal desde 29/12: a fotorrealista.** `911-corrida-realista-so-corrida.mp4` (18,25 s, 1080x1920, só a corrida; a versão com música fica fora do git). `projeto/corrida_real.py` (pinheiros, asfalto, chão e mureta escaneados da Poly Haven, CC0) → `render_real.sh 0` e `1` juntos (~2h15; retoma de onde parou) → `estabiliza.py` (tira o tremor de brilho da pista) → `cor3d.py` → mesmo som. Antes e depois em `antes-depois.jpg`. Método no `gudev/26`. Ponto fraco: água dos pneus na vista de cima e render em 540p ampliado. Falta o Davi ver e ouvir no celular.

**Versão principal desde 29/12: `911-corrida-3d-so-corrida.mp4`** (18,25 s, 1080x1920), o 3D animado nos cortes da música. O Davi: "foi a melhor coisa que a gente teve até agora". O vídeo que o Astra animou ele achou "horrível"; as **imagens** do Astra continuam aprovadas ("muito insanas"), e só elas servem de alvo visual. Com a música, entregue no chat e fora do git. Quadros do `corrida.py` (cenas 1 a 5 + cena 6, fechamento novo: cinza na frente, câmera ficando pra trás) → `cor3d.py` (cor e luz puxadas pras imagens do Astra, horizonte quente, brilho nas luzes, grão) → mesmo som do GT3 RS. Quadros são 540x960 ampliados; se aprovar, renderizar em 1080. **Próximo passo:** realismo por cima deste movimento (Flow, imagem do Astra + plano 3D de guia).

Versão das fotos em movimento (reprovada, "parece print"): `911-corrida-realista-so-corrida.mp4` (18,25 s, 1080x1920): as imagens que o ChatGPT Astra deixou com cara de foto, postas em movimento. A versão com *Do I Wanna Know?* (Arctic Monkeys) foi entregue no chat e **fica fora do git** (música de terceiro).

Como: as imagens batem com o quadro 3D, então `projeto/mascaras.py` exporta máscara dos carros e câmera, e `projeto/animar.py` projeta a foto no corredor da pista (a mata e os postes andam em ciclos de 32 m, a distância entre postes), prende o reflexo à câmera, corre a textura do asfalto e move cada carro numa camada. A passagem na frente da câmera (14,9 a 15,4 s) é o 3D puro no borrão. Ordem: `mascaras.py` → `limpa5.py` → `animar.py` → `mapa_musica.py` → `mixar.py` → `juntar_musica.py` → `montar_musica.py`. Imagens em `imagens-astra/`.

Som (2ª versão): **Porsche 911 GT3 RS (991) de verdade** nas 4 primeiras cenas (puxada, troca de marcha até o topo, aceleradas; arquivo baixado pelo Davi) + corrida em Nürburgring como rival e na passagem final (modelo não identificado: não dizer que é 911). O 911 GTS Armytrix saiu. Não usar da gravação do GT3 RS: 9–19 s (música), 82–98 s (voz), 139–141,8 s (tom).

**Som, 3ª versão (29/12):** entram 5 áudios da ElevenLabs que o Davi mandou, um por plano (`projeto/mapa_musica3.py`): rotação subindo na 1, giro no topo na 2, motor cheio na vista de cima, dentro do carro na 4 e a passagem na 5/6. São **som de IA**, por baixo do GT3 RS real, nunca chamados de gravação de Porsche; uso comercial depende do plano da conta. O 6º arquivo era uma narração de notícias da África, não usado.

Legenda do post: crédito "Som: Porsche 911 GT3 RS (991), Automotion Media, CC BY 3.0" e rótulo de conteúdo de IA. Falta ouvir no celular.

**Opinião do Davi (28/12): "parece estar em print".** Cada cena nasce de uma foto só, então os carros quase não mudam de lugar. O Astra renderizou uma sequência (~480 quadros, vimos o 0464 a 0480: os carros se afastam, a câmera gira, mas o asfalto perto da lente fica parado). Ele pediu o MP4 (`PEDIDO-VIDEO-ASTRA.md`), viu e reprovou.

- `911-corrida-previa-3d.mp4`: prévia de 16 s, só 3D + som. **Não é o final.**
- `guias-pro-flow/1..5.mp4`: planos de 4 s que entram como vídeo guia no Google Flow (plano pago do Davi).
- `PROMPTS-FLOW.md`: passo a passo e os 5 prompts inteiros.
- **Se usar o Flow:** o Davi manda os clipes; salvar em `do-flow/N.mp4` e rodar `python3 montar.py QUADROS SAIDA.mp4`: cada clipe entra no lugar do 3D, nos mesmos cortes e com o mesmo som.

Como foi feito: `projeto/corrida.py` (Blender/Cycles, 480 quadros em ~1h10; precisa do `carro.blend` do vídeo anterior, fora do git) → `render.sh` → `mapa.py` → `mixar.py` → `montar.py`. Céu: `belfast_sunset_puresky`, Poly Haven, CC0.

Som: só gravação real, sem música. Motor principal: passagens em Nürburgring (domínio público, **modelo do carro não identificado: não dizer que é um 911**) + 1 s de um 911 GTS 991.2 (CC BY 3.0, crédito na legenda; origem em `sons.json` do vídeo anterior). Falta o ouvido do Davi.

## Versão de 29/12 (som ElevenLabs + névoa) e render na placa
- `911-corrida-realista-so-corrida.mp4`: 18,25 s, 1080x1920, névoa por distância, menos chiado, torcida, som 3ª versão. A versão com música fica fora do git.
- **Render na placa em andamento:** caderno `gudev/ferramentas/colab/911-video.ipynb` (código em `projeto/colab/celula_video.py`). O Davi roda na conta dele; os 438 quadros vão pro Drive dele (`911-video`), um zip por cena em partes de até 20 MB. Quando chegarem: os quadros já vêm em 1080x1920 (pular a nitidez por IA), passar `cor3d.py` com o `mq/` da névoa (refazer com `render_nevoa.sh`), montar com `sfx3`/`final3` (`mapa_musica3.py`).

## Rodas refeitas (29/12, versão principal)
O Davi reclamou das rodas e estava certo: as da frente giravam 10 cm fora do cubo (recorte errado do modelo), o pneu tinha 2 cm de torto e o borrão usava rotação pelo caminho mais curto.
- `projeto/conserta_rodas.py` (carro.blend → carro2.blend): pneu, canal e disco torneados, aro = 1 gomo bom repetido 5x em volta do cubo real, pinça parada, assoalho preto. Ângulo corrido em euler + `motion_steps` 4 no `corrida_real.py`.
- Só a região das rodas foi renderizada de novo (`RODAS=1`, `render_rodas.sh`) e colada com `junta_rodas.py`; `finaliza_rodas.sh` faz o resto. **A cena 5 usa os quadros 13 a 64.**
- **O Colab do vídeo inteiro está parado** (difícil pelo celular). O `911-colab.zip` e o link antigos levam o carro com as rodas erradas: antes de usar de novo, refazer o pacote (`prepara.py`) com o `carro2.blend`.
