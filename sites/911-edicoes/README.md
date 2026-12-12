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
