# Ferrari F40 · volta ao mundo (25/12/2026)

14,8 s, 1080×1920, 60 qps. **A ideia:** o carro fica travado no centro da tela, sempre na mesma altura, e o mundo troca em volta dele na batida. É o primeiro edit com o carro **andando de verdade** (os outros eram carro parado ou de estúdio).

## O que acontece
1. Garagem, começo calmo (música sem bumbo).
2. Primeiro bumbo: estrada. Depois o **fundo novo entra correndo por trás do carro**, que só troca na batida: floresta.
3. Curva com aceleração (o carro gira de frente pra traseira), passagem embaixo da ponte, Paris no nascer do sol.
4. Mesma troca de fundo, no sentido contrário: rua de palmeiras. Chicote pra noite.
5. Traseira à noite: a **chama real do escape** cai em cima da batida (só o clarão é nosso).
6. 4 cenários rápidos e volta pra garagem do começo (o fim emenda no início).

## Como refazer
Pasta de trabalho com `f/<plano>/NNNN.jpg` (quadros) → recorte ISNet em `m/` → `trava.py` (caixa do carro, `caixa.json`) → `faixa.py corta`, `nitidez_ia.py`, `faixa.py cola` (amplia só a faixa do carro) → `edit.py INICIO FIM PASSO` em 4 processos → `som.py` → ffmpeg → `sinc.py` (mede).
Ordem, velocidade e tamanho do carro: tabela `S` no topo do `edit.py`.

## Lições
- **Travar pela caixa do recorte** (centro, base e largura suavizados) dá "match cut" com vídeos de pessoas diferentes.
- Fundo sem o carro: preencher o buraco **linha por linha** (desfoque só na horizontal). Preencher em todas as direções deixa mancha cinza.
- O carro levado pro mundo novo precisa de **sombra de contato**, senão flutua.
- Os dois carros da troca têm que ter altura parecida na tela.
- Poste atrás do carro gruda no recorte: abrir a máscara e ficar com o maior pedaço.
- Fluxo ótico deforma fogo: no plano da chama, só quadro original.
- Ampliar só a faixa do carro: 1 min em vez de 20.
- Plano com marca d'água: trocar o plano, não apagar a marca. Câmera 360 deixa o carro com cara de colado.
- A grade do bumbo pode ter atraso fixo (aqui 20 ms): medir o ataque na faixa pura.

## Medido / não verificado
Medido no MP4: trocas que caem no bumbo a até 20 ms dele (as de 23,5 e 24,5 são no contratempo), sem quadro parado, -11,2 LUFS. Folhas de quadros vistas. **Não verificado:** som ouvido, movimento e celular.

## Créditos (TikTok; clipes e música de terceiros, fora do repo, não usar em anúncio pago)
@vayrox.4 (garagem e viaduto), @miroszi (estrada e ponte), @marcocrivelli01 (floresta), @highsnobiety / @drivenslide (Paris), @alihchalf7 (palmeiras), @apexmotion_00 (noite e chama); música do vídeo de @byuz14.
