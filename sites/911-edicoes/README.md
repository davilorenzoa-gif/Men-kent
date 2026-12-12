# 911 · Edições (estudo de design GuDev, 12/12/2026)

Pedido do Davi: "site da Porsche 911", com o vídeo de referência (Black Badge Wraith, Dribbble: tela dividida estúdio claro + painel escuro, 01/06) e 6 fotos + 1 folha de 16 vistas (imagens de IA que ele mandou).
**Marca real: estudo e vitrine da GuDev, nunca case nem venda.** Sem brasão na interface, sem preço; aviso no rodapé.

- `index.html` + `js/site.js` + `img/` + `fonts/` + `js/` (GSAP, ScrollTrigger, Lenis, kit GuDev de React Bits): versão pro Netlify.
- `911-edicoes-arquivo-unico.html` (1,83 MB, **2.0, versão principal**): tudo dentro, **sem reduzir as fotos** (gerado por `python3 montar.py`, que põe cada foto uma vez só num mapa `window.__IMG`; o `arquivo_unico.py` padrão corta em 560 px). A 1.0 ficou em `911-edicoes-v1-arquivo-unico.html`.
- No celular (2.0): https://claude.ai/artifact/8dbA4uBLJCAqRroV1BCDjQ

## 2.0 (12/12/2026, versão principal)
Feedback do Davi na 1.0: o 360 "não rolou" (as vistas não formam volta de verdade), faltou WOW e letra de impacto, o trigo parecia "mato saindo da Porsche", e ele quer interação, minigame sem bug, túnel de fotos, site que desmonta e que mexe com o celular, com só 25 a 40% da página animada.
1. **Topo** mantido (cores aprovadas) + costura com rótulo "02 — 992" correndo junto da cortina e arrasto que puxa o carro a 0,35x com leve giro (números do MotionSites *Lookbook*); parallax pelo giro do celular. O cartão do painel virou o **desafio** (luzes de troca subindo).
2. **Portal no 911**: tela preta com o "911" gigante vazado, o carro aparece por dentro das letras; a rolagem mergulha pela haste do último "1" (ponto achado nos pixels) até a foto encher a tela, e a frase acende palavra por palavra com "silhueta" em bronze e "1963." em vermelho.
3. **Túnel de fotos**: 40 fotos do ensaio voando em CSS 3D (sem WebGL), frases "Cada *ângulo.* / Cada *detalhe.* / Um carro *só.*", km/h da rolagem e clarão no fim.
4. **Coleção holográfica**: 4 cartas (TiltedCard do React Bits reescrito) com folha arco-íris em color-dodge e reflexo que seguem o mouse ou a inclinação do celular; toque vira a carta (verso com a ficha da edição).
5. **Ficha**: "525" gigante vazado que enche de vermelho na rolagem + odômetro.
6. **Largada perfeita (minigame)**: 5 luzes, reação em ms, queima de largada, luzes de troca azuis (janela 8.500–8.950 rpm), corte de giro, 3 marchas calibradas pra trocas perfeitas darem 3,2 s (o número de fábrica), resultado com reação e rpm de cada troca, recorde salvo, tecla espaço. Testado jogando no Playwright: 3,19 s com trocas certas.
7. **Trigo corrigido**: as hastes agora moram no espaço da foto e só nascem abaixo das rodas (base y .70–1.03, ponta nunca acima de .645); espiga mais larga e borda suave.
8. **A página desmonta** (FallingText do React Bits reescrito, Matter.js MIT): as letras de "Sua loja merece uma vitrine assim." e 8 etiquetas caem sozinhas uma vez, dá pra pegar e jogar, a gravidade segue a inclinação do celular; "Montar de novo".
Tipografia: Archivo expandida 800 em caixa alta + **Instrument Serif itálico** nas palavras de cor. Giro do celular: Android liga sozinho; iPhone pede no botão "Ligar o giro do celular".

## Auditoria do 3D (12/12/2026, mesmo dia)
Pedido: "o modelo está artificial" + auditoria completa (malha, PBR, materiais, luz, trocar ou corrigir) e fotos de referência de todos os ângulos de um 992.
**Diagnóstico:** o modelo do Karol Miklas é um **991 (2013)**, não 992 (lanternas separadas, grelha horizontal): nunca vai bater com as fotos de 992. A conversão antiga ainda jogava fora as 8 texturas (lanterna virava bloco vermelho), simplificava a pintura pela metade e usava 1 cor por grupo; luz em HDRI genérico sem sombra de contato.
**Troca:** o "grátis" do Rigmodels é o 992 Carrera 4S do NLM Group **vendido a US$ 39,99 no Sketchfab** (licença Standard, download grátis desligado): é cópia pirata, não usado. Opções legais no `gudev/05`. O Davi escolheu melhorar o 991 enquanto isso.
**Feito no 991 (converter v2 + motor):**
1. Pintura com a malha inteira (398 mil triângulos, nada simplificado).
2. **Oclusão de ambiente assada em cada vértice** (grade de voxels de 2 cm, 20 raios nos dois lados, alisada pela malha) no byte livre da normal: peso de contato nas caixas de roda, frisos e soleira.
3. **Texturas do próprio modelo de volta** (UV só nos grupos que usam): lanterna com a luz acesa, letreiro e brasão; relevo do pneu por normal map sem tangente (derivadas de tela).
4. **Estúdio claro de configurador** desenhado em código (`ferramentas/estudio_sintetico.py`: ciclorama, softbox no teto, tubos de luz nas laterais, bandeiras pretas) + botão Claro/Noite. O HDRI real de estúdio (Poly Haven studio_small_08) foi testado e reprovado: o carro refletia cabo e tripé e a pintura parecia suja.
5. Rodas em metal acetinado, verniz com Fresnel, piso com sombra larga e reflexo fraco; no computador o estúdio ocupa só a coluna da direita (texto não cobre o carro).
Modelo: 1,52 MB (gzip). Arquivo único: 4,26 MB (no celular usar o artifact). Para trocar pelo 992: rodar `ferramentas/converter_911.mjs` com o GLB novo e conferir o `MAPA` de materiais.

## 3.0 (12/12/2026, versão principal)
Pedido: "a primeira parte está com delay pra mudar" + briefing "Evolução do projeto" (configurador, cinema, galeria, ficha, refinamento) sem refazer do zero.
1. **Topo sem atraso:** as 4 camadas nascem decodificadas (antes criava a imagem no toque), toque no meio de uma troca termina a anterior na hora (antes ia pra fila), cortina 1,4 → 0,95 s, textos saem em 0,2 s e entram aos 0,26 s, sem `filter` no celular (véu escuro por opacidade), parallax sem `querySelectorAll` por quadro. Saiu o cartão do minijogo do topo; entraram **miniaturas das 4 edições** (navegação direta) e o "Quero um site assim" no painel. Palco 72svh no celular.
2. **Estúdio 3D** (`#estudio`, `js/estudio3d.js`): **911 Carrera 4S (geração 991, não 992; corrigido na auditoria) 3D de verdade** (Karol Miklas, CC BY-SA 4.0, crédito na página) em WebGL2 puro, motor reaproveitado do AUREON. Arrasto 360 com inércia, giro do celular, 4 ângulos + volta 360, 7 cores de fábrica (nomes Porsche, tom aproximado) em que **a tinta nova corre do nariz até o motor com um fio de luz**, 4 cores de pinça, régua de graus, moldura que abre e carro que chega girando com a rolagem. No celular o carro fica preso no alto enquanto você escolhe. Sem WebGL2: foto de estúdio + aviso.
3. **Galeria** (`#galeria`): 8 fotos em grade editorial assimétrica, revelação de baixo pra cima + parallax, **tela cheia que abre a partir da própria foto** (clip-path), troca com cortina, arrastar, setas, teclado, fita de miniaturas, Esc, foco preso.
4. **Ficha em apresentação** (`#ficha`): presa à rolagem, 5 números (525 cv, 9.000 rpm, 3,2 s, 296 km/h, 860 kg) contando num mostrador de 270° com a escala de cada um, índice clicável com progresso; a ficha completa continua embaixo.
- Modelo: `ferramentas/converter_911.mjs` (do AUREON: grupos por material, meshopt + gzip, pintura simplificada só nas quinas, sombra gerada da pegada) → `modelo/carro911.bin` (945 KB) e `modelo/carro911.js` (o mesmo em base64, porque o artifact não serve `.bin`).
- Arquivo único: 3,12 MB (passa dos ~2 MB da prévia do app; no celular usar o link do artifact, que é em vários arquivos).
- QA: Playwright 390/768/1024/1440, sem rolagem lateral, console limpo, links internos ok, troca do topo, 3D (cores, ângulos, arrasto, giro simulado), galeria (abrir, passar, Esc) e ficha testados; arquivo único testado. **Não visto em celular de verdade.**

## O que tinha na 1.0
1. **Edições em tela dividida** (ref. do vídeo): 4 edições, cortina na curva medida do MotionSites *Car Configurator* (1,4 s) + carro entrando freando (1,8 s), título letra a letra, painel com traço vermelho, mini 360 no lugar do "watch video", contador 01/04, setas, teclado, deslizar, índice pela aba "Descubra as edições". Cor do palco e do texto por edição (`ED` no topo do `site.js`).
2. **Estúdio 360°**: a folha de 16 vistas virou 10 vistas de uma volta (1–7, 9–11); rolagem dá a volta, arrasto soma, borrão com a velocidade, régua de graus. 4 pinos (farol, roda, asa, lanterna) abrem a **lupa** com os closes 13–16 (disco na tabela de raio do MotionSites).
3. **Ficha do 992 GT3 RS**: dados oficiais Porsche (525 cv, 465 Nm, 9.000 rpm, 3,2 s, 296 km/h, 860 kg a 285 km/h, 1.450 kg DIN) em odômetro (CountUp do kit) e fios que se desenham.
4. **Trigo em WebGL**: 2.800 hastes (1.500 no celular) na frente da foto do Carrera, vento e rastro do dedo abrindo caminho, rajada fantasma ao entrar, câmera avança com a rolagem, 3 capítulos.
5. Faixa que acelera com a rolagem (ScrollVelocity), mira no cursor (TargetCursor), "segure pra dar a partida" (HoldToConfirm, rpm subindo) → WhatsApp da GuDev. Loader = faixa da lanterna enchendo pelo carregamento real.

Profitize: **Rastro** (já era nosso, sem cópia) deu o método: máscara com folga .16/.24em, deslocamento 130%, expo.out/power3.in/expo.inOut, Lenis 0,09, sticky em vez de pin. Akool: pediu assinatura de novo (não usado). Lovable: não usado (gasta crédito e gera React, não HTML único).

## Antes de mostrar pra alguém
- Imagens são de IA (vieram do Davi); a da folha tem pequenas diferenças entre as vistas (por isso o giro é por vistas com transição, não vídeo).
- QA feito: Playwright 390/768/1024/1440, sem rolagem lateral, console limpo, lupa, menu, índice e troca de edição testados. **Não visto em celular de verdade** (o WebGL foi testado em software).

## 3.1 (12/12/2026)
- **Jogo da Largada removido** ("tá ruim"). No lugar: **06 · Cores** (`#cores`): 81 quadros do vídeo do Google Flow do Davi (`img/cores/c00–c80.webp`, 1200 px, ampliados com Real-ESRGAN, sem a tela de interface do 1º quadro) num canvas preso; a rolagem passa vermelho → grafite → bronze e o fundo da seção + luz ambiente seguem a cor média da pintura de cada quadro (tabela `COR` no `site.js`). Nome da cor troca com máscara.
- **Topo:** a cortina virou só transform (camada entra de lado, foto dentro anda o contrário); o clip-path repintava a foto de 1200×2500 a cada quadro, era o atraso do vídeo. Textos saem em 0,12 s.
- **Túnel:** no celular entra 1 foto de cada 2, menores e mais abertas; o fim escurece na cor da página (o clarão bege virava um bloco).
- **3D:** estúdio noite novo desenhado em código (`ferramentas/estudio_sintetico.py saida.jpg noite`: paredes pretas, tubos em V, linha longa no teto, como no vídeo do Flow); o HDRI do Poly Haven saiu.
- Arquivo único com 1 quadro de cada 2 (5,67 MB). As 4 fotos e o grid de 12 que o Davi mandou ficaram de fora: resolução baixa demais.

## 3.2 (12/12/2026)
- **00 · Abertura** (`#abertura`, antes das Edições): vídeo do Google Flow do Davi (478×850, 15 s) em 200 quadros ampliados pra 900×1600 (`img/abertura/`, `ferramentas/quadros_abertura.py`). O loader espera os 54 quadros da lanterna; a faixa vermelha encolhe até a lanterna do carro na tela (y 49,2%, x 18–85% do quadro), o estúdio acende sozinho (24 q/s), a nav e os textos entram, e a rolagem dá a volta (graus e nome da cor embaixo).
- **Fantasma fora:** os quadros 55–69 do vídeo (preto → vermelho com dois carros sobrepostos) não entram. No lugar, nos primeiros 7% da rolagem, uma faixa de luz de estúdio corre da direita pra esquerda e troca o quadro atrás dela.
- PC: o vídeo em coluna no meio, com o próprio quadro borrado nas laterais (miniatura 18×32 esticada = desfoque barato) e bordas sumindo por máscara.
- A entrada do topo das Edições agora roda quando ele aparece na tela.
- Arquivo único 8,7 MB (volta com 1 quadro de cada 2): no celular, só o artifact.

## 3.3 (12/12/2026) · portal do "911" nítido
- O Davi achou a foto dentro do "911" ampliada demais. Causa: era a `giro-03` (um quadrinho de 418 px da folha de 16 vistas, esticado pra 1400) e ainda com zoom de 1,3x.
- Agora é `img/portal-gt3rs.webp`: o quadro 86 do vídeo de cores do Flow (GT3 RS grafite, estúdio escuro com tubos de luz), ampliado 4x com Real-ESRGAN (2560×1440, 80 KB).
- O zoom caiu de 1,3x pra 1,06x. No celular em pé a foto entra inteira (135vw de largura, bordas somem no escuro) e sobe 11vh no fim, pra frase não cobrir o carro.
- QA: 390/768/1024/1440 sem erro e sem estouro (index e arquivo único). Arquivo único 8,8 MB: no celular, usar o artifact.
