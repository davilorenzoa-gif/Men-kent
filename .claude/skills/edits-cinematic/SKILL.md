---
name: edits-cinematic
description: Planeje ou edite vídeos no estilo cinematic character edit e velocity edit. Use para analisar referências, sincronizar cortes com falas e batidas, animar palavras, criar transições e refinar prévias conforme as preferências do usuário.
---

# Edição cinematográfica com referências

Trabalhe em português do Brasil, salvo pedido diferente. Leia [os dois estudos de ritmo](references/ritmo.md). Se houver um arquivo ESTILO-EDITS.md no projeto ou anexado pelo usuário, consulte as preferências aprovadas antes de escolher a abordagem. O pedido atual tem prioridade.

## Primeiro encontre o momento que muda a cena

1. Separe o material que serve de referência dos clipes a editar. Confira o que de fato consegue ver e ouvir. Se o pedido for só de análise, entregue o mapa de tempo e pare. Se faltar material para editar, peça o clipe ou a indicação de onde está.
2. Marque a expressão, a palavra, o gesto ou o som que justifica a troca de plano. Use tempos reais quando puder medi-los. Sem áudio acessível, marque a sincronia como provisória. Se tiver o vídeo local, Python 3 e FFmpeg, use scripts/quadros.py para observar a transição. Abra as imagens extraídas antes de descrevê-las.
3. Escolha o ritmo A para impacto cedo ou B para uma revelação que depende da fala. Mantenha o enquadramento e a taxa de quadros solicitados. Os dois exemplos estudados são quadrados a 30 fps. Preserve o formato do material novo se não houver outra orientação.
4. Planeje cada corte com tempo de saída, clipe e trecho de origem, ação, motivo do corte e duração do efeito em quadros. Monte com cortes secos primeiro. Adicione efeitos apenas nos pontos que pedem ênfase.

## Execute conforme o ambiente

- Em um projeto Remotion, consulte remotion-best-practices se disponível. Controle a composição pelo quadro atual. Separe legenda, movimento de câmera e transição em componentes com parâmetros editáveis. Para variar velocidade, mapeie o tempo de origem pela soma das velocidades de cada intervalo divididas pelo fps de saída. Multiplicar o tempo total pela velocidade instantânea pode fazer a ação saltar ou recuar. Mantenha a voz original em trilha separada durante falas.
- Com FFmpeg disponível, confira os arquivos e exporte uma prévia quando o pedido envolver produção. Não altere os originais. Use somente material autorizado. Evite incorporar marcas, músicas e assinaturas das referências.
- Se o ambiente permitir apenas planejamento, entregue uma tabela com os tempos e valores para o editor que o usuário utiliza. Informe o que falta para gerar o MP4. Nunca declare que renderizou ou inspecionou algo sem ter feito isso.
- Para um teste, use 5 segundos em torno da virada. Se pedirem a edição completa, faça a conferência no trecho e prossiga para o vídeo inteiro. Em comparações A/B, mantenha clipes, texto, áudio e duração iguais e mude uma variável por vez.

## Revise e incorpore feedback

Assista à prévia se possível. Examine também os quadros imediatamente antes e depois da virada. Verifique se a imagem volta a ficar nítida, se o olhar continua fácil de acompanhar, se a legenda pode ser lida no celular e se a fala está sincronizada. Evite flashes repetidos. Confira a duração, o tamanho e o áudio do arquivo exportado.

Quando o usuário aprovar uma escolha como padrão e permitir salvar, registre em ESTILO-EDITS.md no projeto. Preserve regras anteriores que continuem válidas. Se não puder gravar, devolva o trecho pronto para copiar nas instruções do projeto. Nunca diga que o modelo foi treinado. Use uma linha por decisão, por exemplo:

- Em cenas com diálogo, manter a câmera estável até a última palavra. Na troca de plano, usar um único movimento vertical de 5 quadros a 30 fps. Aprovado no teste A, trecho de 2,8 a 3,0 s.

Registre como preferência somente o que o usuário confirmar. Em uma edição futura, aplique a regra em outro clipe e verifique se ela ainda funciona.
