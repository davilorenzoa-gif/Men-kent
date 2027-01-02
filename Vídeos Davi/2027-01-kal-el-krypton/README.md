# Edit Kal-El de Krypton (02/01/2027)
Edit 1:1 (1080×1080, 60 q/s, 30,7 s) da cena do primeiro voo (Smallville 4x01). Pedido do Davi: "uma edição dessa cena, com essa música de referência e com esses vídeos... naquele estilo que eu falei que era o meu padrão... tente usar efeitos legais, rotações e batidas maneiras". **Pessoal, não é GuDev, nunca case.** Série e música são de terceiros: aqui só código, nenhuma mídia. Nada de anúncio pago.

Base: a régua do Clark (`../2027-01-clark-igual-a-referencia/MODELO-DE-GOSTO.md`). Herda o jeito, não as cenas nem a ordem.

## Fontes (fora do repo)
- O vídeo que ele mandou é um edit do TikTok @aex.void (`/video/7710674593572261141`), em 576p com marca. Do original (1080p) saiu **só o áudio**, inteiro e sem emenda.
- Imagem: clipe oficial da DC "Smallville - First Flight" (YouTube `IRbk8D3BEaM`, 1920×1080, 23,98 q/s). Desta vez o `yt-dlp` baixou do YouTube daqui; os outros três links pediram login.

## Estrutura
| Tempo | O que acontece |
|---|---|
| 0 a 4,3 s | Clark com a dor, nasce do preto; "CLARK KENT" aceso se desfaz |
| 4,3 a 10,8 s | um plano só: câmera desce do alto até o rosto contra o céu |
| 10,8 a 14,4 s | a fala, com a boca casada (clipe = edit + 13,363 s); o mundo escurece e "I AM / KAL-EL / OF KRYPTON" acende em volta do rosto |
| 14,4 s | negativo vermelho, clarão e o voo com KAL-EL gigante atrás dele |
| 14,4 a 29,1 s | 18 planos: olho, redemoinho, celeiro, raio, decolagem, mãe, nuvem, espaço, Terra, radar, queda, avião, porta, mão, cristal |
| 29,1 a 30,7 s | preto, só o nome aceso |

## v7 (02/01/2027, versão principal)
Só a cena dos pés (19,0 a 19,9 s), que o Davi achou "meio bugada". O corte quadrado mostrava o vão entre as pernas, a calça virava bloco preto e o trecho já tinha a ondulação do filme. Agora: quadros 1154 a 1158,5 (antes da ondulação), cena estreitada em 13% para caber os dois pés, câmera sem inclinação, sombras abertas. O resto é igual à v6. Final em 1080.

## v6 (02/01/2027)
"Esse é o caminho, mas não achei clean, achei que tem algo travando a edição". Mesma ordem de trocas da v5, com a causa medida e corrigida:
- **câmera que invertia o sentido no corte:** 24 inversões em 16 trocas viraram 0 (`camera.py`). Tabela `MV` no `ref5.py`: a saída acelera por 0,40 s e a entrada freia por 0,62 s no mesmo sentido;
- **passo irregular da câmera lenta:** a fonte era arredondada a 1/2, 1/4 ou 1/8 de quadro (tremor de 10 a 36%, 9% de quadros repetidos no raio). No refrão agora é 1/64 (tremor de 1 a 4%, zero repetidos; `trava.py`);
- **planos que pegavam outro corte do filme** (pés, nuvem, Terra): trechos encurtados. O raio, com 7 quadros de fonte, deu lugar ao redemoinho;
- **sujeira fora:** tranco do segundo bumbo, blocos e linhas de falha (no lugar, um fio de luz que abre no branco), piscada em negativo, reflexo, arco-íris fixo (só perto do corte) e quase todo o grão.

## v5 (02/01/2027)
O Davi achou a v4 "melhorzinho... tá faltando algo... não tá muito envolvente" e deu o caminho: "pega um vídeo ali, escolhe um com as batidas, vê as transições, as batidas e faz igual". Referência única: **@marcin_future 7720005168363883796, 36,2 a 48,3 s**. Cada plano dele dura 0,75 s e cada um nosso 0,9165 s: as trocas correm na velocidade real dele e só o miolo calmo do plano estica. São 8 trocas que rodam 2 vezes; na 2ª, cenas novas e franja de arco-íris. Até 14,38 s idêntico à v4.

| Batida (1ª / 2ª volta) | Troca copiada | Cena nossa |
|---|---|---|
| k0 / k8 | branco com tarja curva, cinza até a cor voltar / linhas de falha e blocos | voo no branco / voo na nuvem, com KAL-EL atrás |
| k0,5 / k8,5 | cortina de cima pra baixo com laterais curvas, laranja | porta do avião / celeiro |
| k1 / k9 | zoom com giro para cena escura | retrato / ele se vira |
| k2 / k10 | tarja e chicote empurrando da esquerda, ouro que estoura 0,4 s depois | raio / rosto nas nuvens |
| k3 / k11 | tela partida: 2 quadros em negativo azul em cima, 3 em negativo branco embaixo; rosto cresce no escuro | espaço / olho |
| k4 / k12 | fusão desfocada com empurrão | cristal / punho |
| k4,5 / k12,5 | apaga em lente, clarão com riscos verticais e prisma | nuvem / mergulho |
| k5 / k13 | borrão radial | pés no chão dourado / mão |
| k6 / k14 | estouro dourado, reflexo espelhado que troca de lado e vira P&B | avião / mãe |
| k7 / k15 | borrão radial P&B para o escuro, linhas de falha | Terra / rosto, depois o nome |

Código do refrão: `projeto/ref5.py` (o `motor.py` segue com o início). Conferência: `par.py saida.jpg 0 .5 1 2` monta a tira dele em cima e a nossa embaixo no mesmo quadro. Medido: 1842 quadros, 30,70 s, mudança máxima a até 80 ms da batida (mediana 17 ms). Som não ouvido pelo Claude.

## v4 (mesmo dia)
Resposta ao "tá chegando lá": cada troca do refrão mistura movimentos (tabela `SAI` no `motor.py`: zoom, lateral, vertical, giro), a tarja só aparece em 3 chicotes (17,15, 23,57 e 27,23 s) e fecha no corte, e o segundo bumbo (`SEG`) ganhou um empurrão. Tela partida sem metade preta. Até 14,3 s idêntico à v3.

## v3 (mesmo dia)
O Davi aprovou o início ("o início está legal") e pediu de novo as transições e batidas como o Marcin. Até 14,4 s nada mudou. O refrão tem 16 planos, um por golpe forte (a cada 0,9165 s), com a curva de câmera dele (`_curva` no `motor.py`). Especiais só em 5 pontos: íris do drop, silhueta da mãe, anel de luz, tela partida e fecho no ponto de luz. A música bate duas vezes em 28,2 e 28,4 s: é o único golpe no meio de um plano. Saíram raio, radar, tubo, blocos e luz pulsando.

## v2 (mesmo dia)
O Davi achou a v1 com "transições meio secas" e mandou ver os vídeos do @marcin_future. Estudo em `../sistema-velocity/REFERENCIAS.md`. Mesmas cenas e música, com menos planos curtos (20 viraram 18 depois do drop) e todas as passagens refeitas:
- fala lavada de vermelho → branco → íris abre no voo com KAL-EL gigante;
- mergulho no Clark → olho → giro → redemoinho → chicote ondulado → celeiro → clarão → raio → decolagem;
- **a silhueta da mãe vira a janela para o céu onde o filho voa** e a câmera entra nela;
- anel de luz → íris no espaço, com fio de luz passando por trás dele;
- queda que **enrola num tubo** e desenrola no jato → tela partida na diagonal → porta → rosto;
- quebra em blocos → mão → palma tampa a tela → cristal → fecha num ponto de luz, de onde nasce o nome.
Por cima: tarjas tortas com fio vermelho, luz pulsando no plano e solavanco no bumbo também na parte calma.

## Código (`projeto/`)
`roteiro.py` (linha do tempo, batidas, câmera, curva de velocidade) → `inter.py` (RIFE 4.9 em ONNX na CPU) → `mate.py` (recorte RVM de `voo`, `fala`, `nuvem` e `espaco`) → `rend.py` (render + áudio em `-c:a copy`). `motor.py` tem câmera, passagens, cor, luz e letra. `folhas.py`: folha de quadros sem renderizar; `mede.py`: ritmo por plano. `R=0.5` faz rascunho; trocar os caminhos `B=`.

## Medido
Grade: bumbo em 14,42 s e a cada 0,9165 s; imagem 22 ms antes.
