# O edit que o Davi usa como régua (01/01/2027)
> "Parabéns, esta ótimo para você pegar de referência, esse é meu gosto de edits, esse tipo de edição é o que eu acho boa então toda vez que eu pedir para você editar algo você veja esse vídeo que voce fez para entender do que eu gosto"

O vídeo (`clark-igual.mp4`, 41,1 s, 1080×1080, 60 q/s) não fica no repo (público). Se ele vier anexado, **abrir e olhar**. Se não vier, usar esta ficha e o código em `projeto/`, e não dizer que assistiu.

## Estrutura
| Tempo | O que acontece |
|---|---|
| 0 a 22,3 s | **Falas.** Só 2 cortes secos (1,77 e 9,57 s): plano longo, calmo, câmera derivando |
| 22,3 a 24,8 s | **Virada:** clarão no rosto, desenho do Superman, letra vermelha grande |
| 24,8 a 36,9 s | **Refrão:** um plano a cada 0,55 a 0,8 s, com dois relâmpagos de 0,2 s no meio; a sequência volta uma segunda vez com mais arco-íris e borrão |
| 36,9 a 41,1 s | **Respiro:** preto quase total, só o logo pequeno aceso |

Andamento medido: cerca de 79 bpm (o detector também dá o dobro, 158). Um plano do refrão dura mais ou menos uma batida.

## O que faz funcionar
1. **Contraste:** 22 s quietos pra 12 s de pancada. A mudança média por quadro vai de 1 a 3 na fala pra 10 a 20 nos cortes.
2. **Velocidade dentro de cada plano:** entra rápido, assenta no meio, sai rápido. Ex.: plano do sol 20 → 6 → 11; plano da cidade 10 → 3 → 13. Nunca velocidade constante e nunca parado.
3. **Cada plano tem cor própria:** P&B, dourado, verde-azulado, vermelho, noite roxa. O preto é fundo (p5 entre 3 e 35 em quase todos) e a luz estoura (p95 por volta de 200 ou mais).
4. **Luz que nasce na cena:** clarão no lado claro do rosto, estrela no olho, contorno aceso, negativo de 2 quadros como estalo.
5. **Transição é continuação do plano:** derretimento pela luz, borrão na direção do movimento, quadro que encolhe com borda acesa, tela partida.
6. **Letra dentro da cena:** na fala, curva e acesa em volta do rosto, cada frase com uma cor; no refrão, nome no peito ou inclinado, com brilho que não apaga a forma.
7. **Imagem limpa:** pele e cabelo nítidos no meio do plano; o borrão só nas pontas.

## Como usar em um edit novo
- Herdar o **jeito** (contraste, curva de velocidade, cor por plano, luz, letra na cena), não repetir cenas, textos nem a mesma ordem.
- Se o pedido trouxer outra referência, ela manda; este modelo desempata o resto.
- Medir o resultado com `projeto/gosto.py` (trocar o arquivo e a lista de cortes) e comparar com a tabela.
- Montar, conferir quadro a quadro e só então entregar.
