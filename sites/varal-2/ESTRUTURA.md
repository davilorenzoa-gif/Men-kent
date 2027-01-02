# Varal 2 | Do cesto à porta

## Três caminhos

1. **A lavadora acompanha sua camiseta.** A peça sai do cesto, atravessa o tambor da mascote e volta no cabide com uma etiqueta que vira o pedido.
2. **Uma manhã livre.** Um relógio de parede troca tarefas de lavanderia por cenas de tempo livre em São Paulo.
3. **A rua é um varal.** Um fio liga apartamentos e conduz a coleta de uma janela à outra.

Escolhi o primeiro. A pessoa vê o serviço na própria roupa e reconhece a lavadora do PR 324 até o pedido. O relógio exigiria explicar a metáfora e poderia sugerir um prazo. A rua daria mais destaque ao trajeto que à escolha entre lavar e passar.

## Como ler o rascunho

A lavadora de tênis laranja é o objeto-herói. O visor vira o palco da lavagem e a mesma camiseta laranja dá continuidade ao percurso. Formas planas representam os volumes para o Claude finalizar. Do documento mestre, usei a direção de ateliê para o gesto do ofício e a de serviço local para a escolha que vira mensagem. A seleção abaixo é ilustrativa até o visitante montar a própria etiqueta.

A rolagem é nativa. O trecho preso mede cinco intervalos de 65 svh. O percentual abaixo vai de zero ao fim desse trecho. Cada movimento desacelera nas pontas. Coordenadas (x,y) no quadro de 520 × 460, com origem no canto superior esquerdo. A coluna de texto troca por deslocamento curto. O botão continua disponível e pula direto ao pedido.

| Cena | O que a pessoa vê | Texto final | Gesto e trajetória | Passagem | Celular |
|---|---|---|---|---|---|
| 1 · 0% | Lavadora de tênis, visor sorridente | Lavanderia em São Paulo / Roupa limpa. Tempo livre. / A gente busca suas roupas em casa, lava, passa e entrega de volta. / Pedir coleta | Ao abrir, em 1,45 s, a meia entra da borda direita, gira e se estica até desenhar o sorriso no vidro. A máquina se apruma de −8° a 0°. | A meia acompanha a abertura do visor e libera o vão. | Texto e botão em cima, animação abaixo. Nada bloqueia o toque. |
| 2 · 0–20% | A lavadora recebe a peça | A gente busca. / Diga seu bairro no WhatsApp e combine a retirada das roupas. | O aro gira até −78° no eixo Y em torno da dobradiça esquerda. A camiseta sobe do cesto em (407,365), passa perto da lente a 1,32× e entra no visor em (260,230) a 0,53×, de −18° a 0°. | Cesto desce e o visor se fecha. | Trajetória inteira dentro da área do desenho. |
| 3 · 20–40% | A câmera entra na máquina | Só lavar? / Se prefere passar em casa, marque apenas “Lavar” no pedido. | Centro do visor fixo em (260,230). A máquina cresce de 1× a 2,15×, a linha de água sobe de y=330 a 224 no tambor e a peça gira 360° em órbita. | A borda do tambor enquadra o enxágue. | O aro pode sair pelos lados, sem atingir o texto. |
| 4 · 40–60% | Tecido se solta da parede do tambor | Só precisa passar? / Separe as peças já lavadas e peça só a passadoria. | A água escoa. A malha se comprime até 0,34 da largura, salta pelo aro até 1,68× e volta a 1,05×. A espuma se desprende em leque, de 0,2× a 2,8×. | A máquina recua para (130,180), escala 0,55×. O tecido aberto ocupa a frente em (305,263). | A peça cresce em direção ao dedo. O texto fica fora da espuma. |
| 5 · 60–80% | Ferro passa sobre a camiseta diante da máquina | Lavar e passar. / Quer os dois serviços? Marque as duas opções no pedido. | Ferro corre de x=145 a 470, y=283. Um recorte preso à base apaga cada vinco por contato. O ferro levanta a ponta e sai. | A gola fica livre para receber o cabide. | Um único passe horizontal comandado pela rolagem vertical. |
| 6 · 80–100% | A lavadora leva a peça até a porta | De volta à sua porta. / Combine a entrega pelo WhatsApp antes de confirmar o pedido. | Cabide sobe da barra até a gola, a roupa balança até 9° e encolhe de 1,05× a 0,8× em (337,214). A máquina avança para (153,231) a 0,68×. | A etiqueta da barra desce em direção à próxima seção. O quadro inteiro sai por cima. | A etiqueta indica a continuação. O botão pula o restante da história. |
| 7 · após 100% | Etiqueta de cuidados ampliada, assinada pela lavadora | Sua coleta / Marque os serviços na etiqueta. / Lavar / Passar / Bairro da coleta (opcional) / Continuar no WhatsApp | Ao tocar, cada símbolo de cuidado vira de −90° a 0° sobre sua costura em 320 ms. Os dois podem ficar marcados. A frase muda no mesmo toque. | Abertura do WhatsApp apenas no clique, com a mensagem visível. | Escolhas lado a lado. Revisão e botão logo abaixo, sem overlay nem arrasto obrigatório. |

## Três momentos principais

- **A meia vira o sorriso.** A boca da mascote nasce de uma peça de roupa, em vez de repetir o giro da versão anterior.
- **A peça desgruda do vidro.** O visitante vai para dentro do tambor e, no retorno, o tecido vem na direção dele. O mesmo cálculo de posição reconstitui água, compressão e espuma ao subir.
- **A etiqueta decide o cuidado.** O visitante vira os símbolos costurados de bacia e ferro de forma independente. A combinação escolhida é o pedido. A interface não exige conhecer símbolos de lavanderia.

## Pedido e limites

Começa com os dois serviços marcados. As frases possíveis são “lavar”, “passar” e “lavar e passar”. Sem seleção, mostrar “Marque pelo menos um serviço.” e desativar a saída. Bairro opcional, sem pedir endereço completo. O aviso “Varal é um conceito da GuDev. Você decide se envia a mensagem no WhatsApp.” aparece junto ao botão.

> Oi, GuDev! Vi o conceito da Varal e quero pedir uma coleta{local} para {serviços} minhas roupas. Podem confirmar o atendimento, o valor e os horários de coleta e entrega?

Sem bairro, {local} fica vazio. Com bairro, usar “ no bairro ” seguido do texto digitado sem espaços nas pontas. O destino é o WhatsApp da GuDev autorizado por Davi para a Varal no PR 324. O link leva o texto para revisão. Não há envio automático.

**A confirmar antes de publicar como negócio real** — número definitivo, endereço, área atendida, peças aceitas, condições para só passar, preços, taxas, horários e prazos. Não inserir depoimentos ou notas sem fonte.

## Acabamento para o Claude

- Azul #143EBB para ação e títulos, tinta #102657, céu #E3F4FF, laranja #FF692E no tecido e nos tênis, branco #FFFEF7. Bricolage Grotesque 800 para títulos e Instrument Sans 500/700 para leitura na versão final. O rascunho usa fonte do sistema.
- Usar a lavadora do PR 324 como referência de volume e expressão. Para a dobradiça e o mergulho, preparar a mascote com porta e tambor independentes. Na saída, simular tensão na gola, peso da malha, gotículas e sombra no aro. A meia deve conservar calcanhar e punho enquanto faz a curva.
- Não precisa de fotos de fachada, banco de imagens ou vídeo de cliente. As formas vetoriais do estudo são originais. No acabamento, preferir quadros do próprio 3D e manter texto e controles em HTML. Sem captura da roda ou do toque. Com movimento reduzido, apresentar a sequência em leitura normal e deixar as opções operáveis.
