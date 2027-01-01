# Duelo 911, vermelho x azul (01/01/2027, pedido pro Astra)

Vídeo pessoal do Davi, nunca case da GuDev. Teste: o Astra faz sozinho no Blender a disputa que o Claude fez em `Vídeos Davi/2026-12-911-corrida-na-chuva/` (lá, cinza-azulado contra vermelho).

```
BLENDER: um duelo de dois Porsche 911, um VERMELHO e um AZUL, numa pista molhada no fim de tarde. Vídeo vertical 9:16, 10 segundos, 24 quadros por segundo, sem texto e sem música. Trabalhe em experiments/codex/blender/duelo-911/.

ANTES DE COMEÇAR
- Leia o modo Blender do AGENTS.md, o gudev/26-FOTORREALISMO-3D.md e o README de "Vídeos Davi/2026-12-911-corrida-na-chuva/".
- Abra o antes-depois.jpg e a pasta imagens-astra/ de lá: é o clima e o nível de realismo que eu quero. Não copie o código nem a sequência de câmeras: quero ver a sua direção.
- Se faltar o Blender, rode gudev/ferramentas/blender-codex/instalar.sh.

O CARRO (não modele carro, use este)
- https://raw.githubusercontent.com/pmndrs/examples/main/examples/building-live-envmaps/src/911-transformed.glb
- Porsche 911 (991) de Karol Miklas, CC BY-SA 4.0. Ponha o crédito no README.
- Já conferido no Blender 4.5: a frente aponta pra -Y, o chão do pneu fica em z = -0,63, a pintura são os materiais "paint" e "coat". Cylinder.001 são as rodas da frente (vêm esterçadas) e Cylinder.000 as de trás; esquerda e direita vêm na mesma malha.
- Separe as 4 rodas, endireite as da frente e ponha a origem no centro do cubo. Pinça parada, roda girando na velocidade certa pro raio do pneu. Confira num close antes de animar.
- Troque a placa por uma lisa. Azul forte e vermelho forte, pintura metálica com verniz e gotas de chuva. Os dois têm que se distinguir em todo plano.

A HISTÓRIA (o azul caça, passa, e o vermelho dá o troco)
1. 0 a 2 s: câmera rente ao asfalto, o vermelho passa raspando e o azul vem colado atrás.
2. 2 a 4 s: traseira do vermelho vista do azul. A lanterna reflete na água, o azul sai do vácuo pro lado.
3. 4 a 6 s: lado a lado, câmera correndo junto na altura das rodas, água voando. O azul ganha meio carro.
4. 6 a 8 s: de frente, os dois de farol aceso. O azul na ponta, o vermelho freia mais tarde e mergulha por dentro.
5. 8 a 10 s: os dois passam quase encostados pela câmera e somem na névoa, o vermelho com um bico de vantagem.
Nenhum carro atravessa o outro. Peso de verdade: inclina na troca de faixa, afunda a frente na freada.

CENÁRIO
- Pista molhada com poças, guard-rail, postes, floresta de pinheiros e névoa. Sol baixo atrás das nuvens.
- Céu, asfalto e árvores da Poly Haven (CC0, api.polyhaven.com): belfast_sunset_puresky, asphalt_track, fir_tree_01. Nada de árvore de cone.
- O asfalto, os postes e as árvores têm que correr pela câmera, mais rápido quanto mais perto. No vídeo anterior a pista perto da lente ficou parada e pareceu foto: esse é o erro número 1 a evitar.

COMO TRABALHAR
Etapa A, agora:
1. Animação inteira simples: 270x480, Cycles com poucas amostras, sem floresta pesada. Junte num MP4.
2. Uma foto bonita de cada uma das 5 cenas, 540x960, com luz e materiais finais.
3. Abra tudo, compare com as referências, corrija os 3 piores defeitos e refaça.
4. Meça o tempo de 1 quadro final e me diga quanto levaria o vídeo todo.
PARE e me mostre o MP4, as 5 fotos e o que você ainda acha fraco.

Etapa B, só depois do meu ok: render final, 540x960 ou maior se o tempo deixar, desfoque de movimento ligado, em script que continua de onde parou. Entregue o MP4 em H.264, yuv420p, até 20 MB.

Se a rede bloquear um download, me diga qual site liberar. Não troque o carro por outro nem por um modelo de blocos. Se não conseguir abrir as imagens, avise em vez de dizer que ficou bom.
```

**Conferido pelo Claude em 01/01/2027:** o link do carro baixa (3,4 MB) e abre com as texturas no Blender 4.5.17; os 3 itens da Poly Haven respondem. Quem ganha e a ordem das cenas são proposta do Claude.
