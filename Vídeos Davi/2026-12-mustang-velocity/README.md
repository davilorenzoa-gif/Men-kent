# Mustang azul (velocity edit)

26/12/2026. O Davi mandou um edit (Mustang Dark Horse azul na grama à beira d'água) e pediu: **"faz um desse, tenta ser o mais fiel possível na edição e nas transições"**. Vertical 1080×1920, 60 q/s, 9,83 s, com a música do vídeo dele.

O MP4, os clipes e a música ficam **fora do repo** (são de terceiros).

## O que é igual ao original
- **As 21 tomadas nos mesmos cortes**, medidos quadro a quadro (`T` no `edit.py`), com o ângulo equivalente em cada uma.
- **Curva de velocidade:** a câmera entra voando, quase para na batida e sai voando; o corte cai no pico da velocidade, com borrão dos dois lados. Oito tomadas são ida e volta, como no original.
- **As 4 transições especiais:** carro recortado que cai do teto (1,0 s), círculo do vão da roda que fecha com clarão e vira a roda (2,9 s), carro que sobe do chão (4,8 s) e carro que nasce do farol (7,2 s).
- **Cor:** céu ciano, chão escuro, vinheta e carro azul.

## O carro
Filmagem de **@1dark5.0** (TikTok), Mustang S650 **preto**. O azul é pintura feita aqui: a máscara do carro (ISNet) recebe azul conforme o brilho do reflexo, e roda bronze e lanterna continuam na cor delas. Em post, dar crédito ao dono do carro.

| Vídeo | Uso |
|---|---|
| `7691799117395234079` | frente e traseira na grama |
| `7637167396406529311` | frente, aerofólio, lateral, traseira |
| `7669161644014046495` | rodas, frente 3/4, final |
| `7684383810267516191` | traseira 3/4, roda, frente aberta |
| `7672596948079168798` | frente na pista molhada |

## Lições
- **Clipe lento vira velocity edit com câmera inventada:** o clipe só dá a volta em torno do carro; o voo é feito por cima, com escala diferente no carro e no fundo (`mapa`). Quanto mais longe do carro, mais vale o movimento do fundo, sem recorte e sem buraco.
- O carro inteiro precisa ficar dentro da zona rígida (`rx`, `ry` um pouco maiores que a caixa dele). Zona pequena faz o para-choque derreter. Recorte que cai ou sobe usa `rig=True`.
- **Achar material:** quando a busca por "clips" só traz compilação com texto, procurar um **dono de carro que filma sempre o mesmo** e varrer o perfil.
- Pintar carro preto de outra cor funciona bem, porque só o reflexo recebe cor. Carro claro não daria.
- Ampliar com IA só os quadros que aparecem parados (278 de 716); borrado não mostra diferença.
- Comparar sempre com a folha dupla (`lado.py`): referência em cima, nosso embaixo, no mesmo tempo.

## Refazer
Rodar na pasta que contém `k/` (scripts, `ref.mp4`, `s.wav`), `bgr/medium.onnx` e `esr.onnx`:
`ext.py` (quadros) → `mt.py` (máscaras) → `caixa.py` → `up.py` com a lista de quadros parados → `assa.py 1.5` (cor) → `blocos.sh k/hi 1 0 589` com `EDIT=k/edit.py`. Prévia: `assa.py .5` e `SUB=2`. `placa.json` guarda a posição da placa nas duas tomadas de traseira.
