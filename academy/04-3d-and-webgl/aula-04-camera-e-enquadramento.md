# Aula 4 · Câmera e enquadramento

**Em uma frase:** o 3D que corta, gira sozinho ou pula de pose parece amador, por melhor que seja o modelo.

## As lições do Fusca Itamar (`gudev/05`, 3 pedidos do Davi)
1. **Não girar sozinho.** De lado, o carro é ~2,5x mais largo, estoura o celular e cai no título. Parado na pose da seção; arrastar gira; 1,2 s depois de soltar, volta.
2. **Distância calculada, não fixa.** Medir a caixa do modelo (8 cantos), projetar pela câmera real e achar por busca binária a menor distância em que cabe no **retângulo livre da seção** (medido no DOM). `setViewOffset` centraliza nesse retângulo.
3. **Girar 360° sem cortar:** refazer o enquadramento a cada quadro no ângulo atual, nunca chegando mais perto que a distância de descanso.
4. **Não encaixar pelo pior ângulo** (a diagonal deixa o carro pequeno): descanso pelo ângulo da seção (±6°) + correção ao vivo.
5. **Entre seções, interpolar** a câmera pela rolagem (smoothstep), andando junto com o dedo. Pose que pula = "scroll estranho".

## Gesto x rolagem
O dedo sempre anda um pouco pro lado ao rolar. Só é "girar" se passar de 12 px e for 1,6x mais horizontal que vertical. Senão, é rolagem e o objeto não mexe.

## Medir o texto de verdade
A caixa do bloco engana (um flex com a largura do pai). Use `Range.getBoundingClientRect()` no texto. E teste com a fonte real (a reserva é mais larga e o layout mente).

## Celular em pé
- Ficha longa come o espaço do objeto: no celular, mostrar só o que muda.
- Nada de lista com rolagem própria dentro do palco preso.

## Objeto-herói preso (MotionSites)
Câmera com FOV 18° a `CAMZ = (vh/2)/tan(9°)`: **1 unidade = 1 pixel**. Assim o 3D se alinha com o HTML pixel a pixel (lab MotionSites, `gudev/16`). Útil quando o objeto precisa encaixar em elementos da página.
