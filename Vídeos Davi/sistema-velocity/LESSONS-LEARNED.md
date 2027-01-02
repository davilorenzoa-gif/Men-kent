# Lições dos edits
As específicas de cada vídeo estão no README da pasta dele. Aqui só o que vale pra todos.

## Ritmo
- **Achar o drop pelo som, não pelo detector.** No Jason, 4 versões erradas: o drop era em 5,75 s, não 2,18. Olhar onde a voz para e entra o grave.
- Introdução sem bumbo: a batida é o ataque no médio (200 a 1500 Hz), não o pico de volume (M3).
- Imagem 20 a 40 ms antes do som; cena legível em ~100 ms; grave com ataque seco. `conferir.py` mede.
- Transição que abre aos poucos (`iris`, `empurra`) parece atrasada mesmo com a grade certa: adiantar pelo `centro` e medir (28/12: de +16 pra −17 ms).
- 60 q/s corta o erro de corte pela metade.

## Movimento
- **Referência primeiro se mede, depois se imita** (escala e deslocamento por quadro).
- O gesto atravessa o corte no mesmo sentido: o velho acelera, o novo chega em movimento e freia.
- Tranco em toda batida vira tremedeira. No máximo 1 ou 2 por vídeo.
- **Câmera presa em objeto: a posição do rastreio tem que ser interpolada entre quadros, igual à imagem.** Arredondar pro quadro inteiro dá microssalto a cada quadro (28/12, achado medindo; no olho parecia só "travado").
- Recorte que falha por alguns quadros também faz a câmera saltar: usar pontos da lataria, não a caixa do recorte (911).

## Imagem
- Cor igual entre planos vem da pele (ou da lataria), não de um filtro por cima.
- Câmera lenta: `minterpolate` do ffmpeg faz fantasma na dança. Fluxo do motor pra lentidão leve, RIFE pra forte.
- Clipe da internet: checar quadro repetido, poeira de filme e corte escondido do autor.

## Letra
- Entra legível: 94% → 100% em ~6 quadros. Animação que assenta devagar parece atrasada.
- **A letra faz parte da cena e recebe o zoom da transição.** Terminar o texto antes do 1º quadro da próxima, senão ela cresce do nada no corte (28/12).
- Olhar a cor sobre o fundo de verdade: laranja sobre reflexo laranja sumiu, branco resolveu.
- Ninguém falou na cena? O texto é nosso, não vira legenda de fala inventada.

## Ferramenta
- `estudar.py` testado contra o catálogo (41 trocas, uma de cada tipo, posição conhecida): achou 39, duplicou 1 (`lightLeak`) e perdeu `fantasma` e `particulas`. **Fusão suave ele não vê.** O nome do gesto acerta em whip, giro e zoom; em efeito de borrão ou glitch sai "parado": olhar `cortes.jpg`.
- Velocidade medida é a da tela, não a do clipe original.
- Um navegador por núcleo no render; várias abas no mesmo engasgam.

## Edit com fala (Clark, 28/12/2026)
- **Casar a boca:** baixar um clipe limpo da mesma cena na mesma dublagem e achar a diferença por correlação do som em vários trechos. Se ela é constante, é só um número somado ao `de` (quadro = (tempo − início do clipe) × fps + 1). Nunca mudar a velocidade de um plano com boca falando.
- **A imagem mostra o que a fala diz:** "passado" corta pro passado. Vale mais que qualquer transição.
- Diálogo em 408 px de altura: recortar perto do quadrado, tirar os quadros repetidos (24 → 30) e ampliar 4x só os únicos. ~1 quadro/s com 4 processos de 1 thread.
- Montar com os clipes pequenos primeiro e trocar pelos ampliados depois: a câmera do JSON não muda.
- `matchCut` com pouca sobra na fonte espelha a borda. Conferir na folha.
- Marca de quem fez o clipe fica; crédito no README.

## "Faz igual a este edit" (Homem de Ferro, 31/12/2026)
- **Procurar o pacote de cenas do autor** (scenepack no TikTok) antes de medir cor: comparando o clipe cru com o edit, o CC sai como curva exata, e dá pra ver se existe zoom ou não (ali não existia).
- **Transição pode ser só 1 quadro branco.** Medir antes de inventar flash com fade.
- **Texto em perspectiva que desliza gira junto:** cada ponto anda `t × (1 + inclinação × distância)`. Mover a letra como figurinha deixa os primeiros quadros errados em até 60 px.
- Fonte não achada: redesenhar o alfabeto em polígonos sobre os quadros fica mais limpo que recortar a letra do vídeo.
- Conferir **os 3 primeiros quadros** de cada palavra lado a lado: é onde o rastreio erra.

## Achar o pacote e medir a opacidade (Sentry, 31/12/2026)
- Referência baixada do app vem em 576p 30 q/s; pelo `yt-dlp` no perfil do autor costuma ter 1080p 60 q/s. Medir sempre no original.
- Sem busca do TikTok (HasData sem crédito até 22/01/2027): abrir `tiktok.com/discover/<assunto>-scene-pack` no Playwright e colher os links; o pacote certo mostra as cenas na mesma ordem do edit.
- Clarão e fusão: mínimos quadrados quadro a quadro (`I = a·A + b·B + c·branco`) dá a opacidade exata.
- Janela recortada: conferir o que cai dentro dela em 3 quadros; na 1ª versão ficou preta porque o rosto estava fora.
- "Stretched" = filme 2,39:1 espremido em quadrado e esticado 1,374×; dá pra usar o filme em 1920 na mesma geometria.

## Medir zoom e giro pela fonte (Arthur Morgan, 31/12/2026)
- Quando der pra achar o pacote de cenas que o autor usou, casar os quadros dele com a fonte (SIFT + `estimateAffinePartial2D`) entrega zoom, giro e velocidade exatos de cada plano.
- Antes de medir, comparar um quadro com o vídeo que o Davi mandou: o mesmo autor tinha outro edit do Arthur com a mesma duração.
- Recorte de gente em movimento: Robust Video Matting (~1 q/s aqui, 4 processos). Leva embora o cavalo; pra isso, BiRefNet, **um processo só** (dois ou mais estouram a memória).
- **Contorno colorido denuncia recorte ruim:** preencher buracos (contorno externo + máscara cheia), alisar a máscara antes da linha e nunca usar fonte com o chapéu cortado (a linha desenha a borda reta). Fonte com contraluz de sol deixa halo laranja no cabelo: trocar a fonte.
- **Olho aceso:** escolher cena em que a íris aparece (na sombra do chapéu não funciona), ampliar a fonte com grade pra marcar o centro, seguir com `matchTemplate` e pintar só a íris, em amêndoa. Conferir sempre com zoom no olho.

## Homem-Aranha SYMBIOTE (31/12/2026)
- **Medir onde o borrão da transição começa e acaba**, não só que ele existe: comparar a nitidez quadro a quadro com a referência (`nit.py`). Borrão longo antes do corte come a cena.
- Luz dentro de olho ou lente: a forma tem que **acompanhar o movimento do clipe** (marcar no começo e no fim e interpolar). Forma parada vaza pra fora.
- Vídeo pequeno (720 px) em corte quadrado: ampliar com `nitidez_ia.py` antes.
- HasData ficou sem crédito (renova em 22/01/2027): `yt-dlp` lista e baixa perfil do TikTok sozinho.
- **Cena de destaque com recorte (v2 do Aranha):** antes de fazer colagem, tentar o fundo do próprio plano recolorido em volta do recorte: nada fica cortado e erro de borda não aparece. Conferir a máscara de **todos** os quadros (mão e braço somem primeiro) e consertar pelos vizinhos com fluxo óptico.

## Brian · Tokyo Drift (31/12/2026)
- **Sem referência, escolher uma forma que amarra tudo** (aqui, o círculo): cada passagem deixa de ser efeito solto e vira continuação da cena.
- **Janela dentro de um objeto** (velocímetro na íris): a cena nova fica presa no objeto pela mesma matriz da câmera e assume sozinha no corte. Se o filme corta o objeto embaixo, completar girando ele em torno do eixo.
- **Letreiro com o rosto no lugar de uma letra:** BRIAN tem o I no meio; seguir a cabeça pelo topo da máscara mantém ela na posição.
- Recorte por cima de fundo novo: multiplicar a cena pela máscara antes de mover, e apagar o fundo antigo com a máscara dilatada, senão sobra um fio na borda.
- **Fusão entre dois rostos vira fantasma:** passar pela luz (clarão do sol) ou por uma faixa de luz.
- Fluxo óptico em plano muito rápido ondula: escolher outro trecho em vez de esticar.
- A introdução da própria música (só o sino) serve de abertura e de despedida.
- Pacotes de cena bons pro TikTok: @movieclips tem as cenas oficiais; conferir se o arquivo é 720p antes de fixar recorte em pixel.
- **Luz que pisca rasga o carro na câmera lenta:** mover o carro como bloco rígido (`rigido()` no `edit.py` do Brian: transformação única por RANSAC) e deixar a luz só fundir. Olhar quadro a quadro onde a diferença entre vizinhos dá pico.
- **v2 do Brian:** pedido sem referência não é licença pra inventar linguagem: usar o sistema do último edit aprovado. Pacote de cenas deixa sobra de outro plano nas pontas: cortar pelo pico de diferença entre quadros antes de montar.
- **v3 do Brian:** câmera lenta mostra a tremida do plano original: estabilizar por um ponto fixo (íris). Giro limpo = girar em volta de um ponto da cena e calcular o zoom que cobre a tela; espelhar borda duplica rosto e carro. Passagem de lado = as duas cenas numa faixa só.
- **v4 do Brian (ref. @jakkaee):** a sensação de batida vem da **luz e do foco**, não do tamanho do giro: cena entra escura e desfocada, acende em 4 quadros e apaga nos 6 últimos. No giro com canto branco, girar a moldura e deixar a pessoa em pé. Cor: achar o plano original no pacote, alinhar com SIFT e ler a curva por pares de pixel. Pacote de 30 q/s feito de filme de 24 tem 1 quadro repetido a cada 5: tirar antes da câmera lenta. Olhar o 1º quadro de cada clipe: pode ser de outro plano.
- **Brian e Dom:** plano com dois carros não cabe no quadrado: usar tarja, nunca espelhar a borda. Close lavado (sol no vidro) precisa de ponto preto antes da curva de cor. Cena vinda de montagem em câmera lenta traz quadro repetido: achar pela diferença entre vizinhos e tirar antes do fluxo óptico. Conferir o 1º e o último quadro de cada clipe.
- **Michael Jackson:** palavra atrás da pessoa só se lê se sobra fundo: escolher o trecho em que ela ocupa menos da metade da tela. Cena de grupo: a câmera precisa fechar no personagem, senão ele vira figurante. Lavagem de cor sobre fundo azul vira magenta: tirar azul e baixar pra 60%. Fonte comprimida: borrar de leve só os pretos antes da nitidez, senão aparecem quadradinhos. Antes de apagar uma marca por cor, limitar a área (pegou a mão). Quadro de 1 canal passa no print e quebra o vídeo: conferir quantos quadros cada bloco tem.

- **Michael Jackson v2:** antes de escolher a cena, medir a nitidez da fonte (variância do Laplaciano) contra a referência; TV antiga não segura tela cheia. IA de nitidez + nitidez forte vira desenho: nitidez leve depois dela. Mesma cena na referência = copiar a cor por percentil de cada canal, não com um tom só por cima. Antes de entregar, montar a folha lado a lado (referência em cima, nosso embaixo) nos quadros de cada golpe.

- **Michael Jackson v3 (vale pra todo edit):** comparar quadro parado não mostra o ritmo. Rodar o `diag.py` (`../2026-12-michael-jackson/projeto/`) e sobrepor movimento e luz do nosso com a referência: as curvas têm que andar juntas. O peso da batida vem do contraste: ~70% do movimento da cena nos primeiros quadros do golpe, quase parado no meio, aceleração curta antes do próximo, com borrão e luz no golpe.

- **Três Homens-Aranha (vale pra todo "igual à referência"):** renderizar uma vez, **registrar o resultado na referência** (`fecha.py`) e corrigir a câmera pelo erro: pega o que o casamento por pontos deixa passar. Cor da mesma cena: transporte de cor (MKL) por cena, não mínimos quadrados (desbota). Quadro meio branco ou com letra estraga a cor medida: usar a do quadro vizinho. IA de nitidez em rosto macio: entrar com a imagem menor redesenha melhor. Conferir se a cena volta no tempo antes de forçar ordem crescente.

- **Clark igual à referência (refazer um edit sem o material do autor):**
  - Cena da série sem clipe limpo: foto de captura + movimento medido na referência (RAFT e pontos) dá plano com vida, em camadas de pessoa e fundo.
  - **Derretimento líquido** = deslocar a imagem pela própria luminância, com o grão posto antes. Tarja semitransparente: medir a opacidade e desfazer antes de medir qualquer coisa por baixo.
  - **Encaixe antes da cor.** Rosto com contraste lavado era desalinhamento de 20 a 30 px: registrar com ECC afim quadro a quadro e só então medir a luz. Luz de baixa frequência como **ganho** por canal; ganho + soma achata o contraste onde o encaixe falha.
  - Nunca mascarar a faixa inteira do texto pra medir luz (cria sombra falsa): mascarar só as letras, dilatadas.
  - Texto inclinado preso na cena: homografia rastreada em sequência. Fatias deslocadas (glitch): medir o deslocamento por linha.
  - Segundo refrão costuma ser o primeiro com atraso fixo: achar o atraso e reaproveitar.
  - Campo de cor separado por camada deixa contorno em volta da pessoa quando a máscara não casa: nesse caso, um campo só.

- **Kal-El v7, cena que ninguém entende (02/01/2027):** num plano de menos de 1 s, o assunto tem que caber inteiro no quadrado e ter sombra aberta. Olhar cada plano sozinho, parado, e perguntar "dá pra saber o que é?". Não apagar quadros em cache com um render rodando.
- **Kal-El v6, "algo travando" (02/01/2027):** travamento não é só quadro repetido. A maior causa foi a câmera sair com zoom para a frente e a cena nova entrar com zoom para trás: a velocidade tem que manter o sinal dos dois lados do corte em zoom, lateral e giro. Depois, não arredondar o tempo da câmera lenta a 1/8 de quadro e não deixar o plano cruzar um corte do filme. Rodar `camera.py` e `trava.py` (em `../2027-01-kal-el-krypton/projeto/`) antes de mandar.
- **Kal-El v5, copiar UM vídeo (02/01/2027):** quatro versões misturando ideias de 8 vídeos do mesmo autor ficaram "sem algo". O que faltava era a ordem dele: claro, escuro, ouro, escuro, apaga, clarão. Escolher um vídeo só, achar o ciclo, mapear corte com batida, manter as trocas na velocidade real (só o miolo estica) e pôr em cada posição uma cena com a mesma luz e o mesmo enquadramento. Conferir com a tira dele em cima da nossa (`par.py`). Se o recorte de um plano mudar, apagar os quadros interpolados antigos dele.
- **Kal-El v4, segundo bumbo (02/01/2027):** medir só as batidas da grade esconde golpes. Nessa música, depois de cada bumbo vem outro ~0,20 s depois. Olhar o grave (40 a 130 Hz) a cada 30 ms depois de cada batida antes de dizer que o meio do plano é vazio. Nele, um empurrão curto com um tranco de giro, sem corte.
- **Negativo de cena clara vira preto:** na tela partida, usar a cena nova na metade, não o negativo da velha.
- **Kal-El v3, batida perdida (02/01/2027):** a v2 tinha 14 gestos diferentes, cortes também no chimbal, luz pulsando e solavanco no meio do plano. Com tudo mexendo o tempo todo (90% dos quadros), nenhuma batida aparece. Menos gestos, só golpe forte e meio do plano calmo. "Mais movimento" não é mais efeito: é a curva da troca.
- **Kal-El v2, transição seca (02/01/2027):**
  - A v1 tinha giro e chicote, mas a passagem era curta e a cena nova chegava quase parada. O que resolve é o embalo: sair acelerando (0,30 s, cúbica) e **chegar ainda correndo** (0,52 s, freando), no mesmo sentido, com obturador aberto (1,25).
  - Movimento medido não prova transição boa: a v1 já media 20 contra 13 a 18 da referência. Olhar a tira de quadros dos dois lado a lado.
  - Chicote espelha a borda e duplica o rosto quando freia: o deslocamento tem que acabar antes do giro e do zoom (expoente 1,7) e a entrada ganha zoom para cobrir.
  - Recorte de corpo pequeno tirado de céu nublado fica com cara de adesivo. Melhor: usar a **silhueta escura** da cena como janela para a próxima e mergulhar nela.
  - Um render antigo em segundo plano disputa a CPU e faz tudo parecer travado: parar antes de começar outro.
- **Kal-El (02/01/2027):**
  - **Vídeo que ele manda com marca do TikTok:** achar o original no perfil do autor e, para a imagem, o clipe limpo da cena. Casar a fala por correlação do som dá a sincronia da boca com um número só.
  - **RIFE sem placa de vídeo:** `rife49_ensemble_True_scale_1_sim.onnx` (HF `yuvraj108c/rife-onnx`) no onnxruntime, ~1,7 s por quadro com 4 núcleos, contra ~16 s do binário Vulkan. Guardar por quadro da fonte + fração: mudar o tempo só refaz o que mudou.
  - **Rascunho em meia resolução** (`R=0.5`): vídeo inteiro em ~35 s depois da interpolação. Acertar tudo nele e só então processar em 1080.
  - Letra acesa some em céu estourado: escurecer o mundo atrás da pessoa pelo recorte enquanto ela fala.
  - Giro sem borda espelhada: calcular o zoom que cobre a tela para aquele ângulo (|cos|+|sen|).
  - Erro dentro de `Pool` com `SystemExit` trava o programa: usar `RuntimeError`.
