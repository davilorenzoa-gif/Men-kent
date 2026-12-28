# Um fio de lã pra Bianca (presente, não é cliente)

2º site-presente da Bianca (27/12/2026). Pedido: "mais fofo, estilo do da Ana, mas algo novo, com 3D e WOWs". Tom de **amizade**, sem nada romântico. Não é case; não usar em post sem ela autorizar. O 1º (máquina de cápsulas) continua em `sites/bianca/`.

- `bianca-croche-arquivo-unico.html`: tudo dentro (0,77 MB), abre offline. Celular: https://claude.ai/artifact/86QqQmHGBAdVxfdwLwxqsi
- **Mandar como link:** a prévia de HTML do WhatsApp no iPhone não roda script (sem script aparece a foto do coelho e os 12 textos).

## O que tem
1. **"Bianca" escrito em lã 3D**; o dedo puxa as letras e elas voltam com mola. O pingo do i é um botão.
2. **O nome desmancha na rolagem e vira um coelho de crochê**, 3.027 pontos na ordem de quem faz (cabeça, orelhas, barriga, braços, pés, cachecol, rosto), com agulha e novelo que vai acabando. Vai e volta. "Puxar o fio" rola sozinho em 21 s; qualquer toque para.
3. **Coelho vivo:** olha pro dedo, pisca, gira no arrasto e responde ao toque em cada parte. Nome vai na etiqueta, a cor troca ponto por ponto; os dois ficam salvos no aparelho.
4. **Coberta de 12 quadradinhos** que chegam voando e se costuram; cada um tem um recado pra um tipo de dia.
5. **Noite:** a coberta cai por cima dele, nuvem de crochê, lua e estrelas penduradas, cantiga de caixinha de música.

## 2.0 (28/12/2026, versão principal: "faz uma 2.0 ainda melhor")
- **A coberta voa:** entre os quadradinhos e a noite entrou um voo por um planeta de retalhos de crochê (`src/mundo.js`), tudo preso à rolagem e reversível. O coelho vai sentado olhando pra quem rola, e o mundo vem de trás dele: a **ovelha** pula na coberta, a **baleia** salta por cima (ele vira a cabeça), o nome "Bianca" aparece num letreiro e o **pintinho, que era o pingo do i,** vai pra cabeça dele, túnel de arco-íris, sol de lã, anoitecer. Na nuvem dorme a turma toda. Os bichos respondem ao toque.
- **Pelinhos** na lã (linhas curtas por ponto): tira a cara de plástico. Somem sozinhos em aparelho lento.
- Começo com câmera de perto nos primeiros pontos; novelo saiu de cima do texto no celular; vento, ovelha, pintinho e baleia sintetizados.
- Legendas do voo em `VOO`, no `src/textos.js`. A 1.0 ficou em `bianca-croche-v1-arquivo-unico.html`.
- Conferido: fotos em 390, 768, 844×390 e 1200; toque nos 3 bichos, nome, cor, quadradinho, voltar ao topo, offline, sem JavaScript, movimento reduzido. Pico de ~1 milhão de triângulos no voo: **ver a fluidez no celular**.

## Pra editar
Textos e cores em `src/textos.js` (a lista sem JavaScript, no `index.html`, repete os 12 recados). O nome é um traço desenhado à mão em `src/cenario.js` (`N`): outro nome pede outro traço. Depois: `NODE_PATH=<pasta com three@0.188 e esbuild>/node_modules node build.mjs && python3 montar.py`.
Tudo é código (sem Tripo, sem cópia do Profitize). Letra: Grandstander (OFL).

## Verificado (Chromium daqui, sem placa de vídeo)
Fotos em 390, 768, 1024, 1200, 1440 e deitado 844×390; toque em cabeça, cachecol, orelha e barriga; nome, cor, recarregar, quadradinho, Outro, Fechar, puxar e parar; sem JavaScript, movimento reduzido, offline, console limpo.
**Não verificado:** celular de verdade (fluidez) e o som ouvido.
