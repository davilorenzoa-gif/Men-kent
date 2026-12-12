# 911 · Edições (estudo de design GuDev, 12/12/2026)

Pedido do Davi: "site da Porsche 911", com o vídeo de referência (Black Badge Wraith, Dribbble: tela dividida estúdio claro + painel escuro, 01/06) e 6 fotos + 1 folha de 16 vistas (imagens de IA que ele mandou).
**Marca real: estudo e vitrine da GuDev, nunca case nem venda.** Sem brasão na interface, sem preço; aviso no rodapé.

- `index.html` + `js/site.js` + `img/` + `fonts/` + `js/` (GSAP, ScrollTrigger, Lenis, kit GuDev de React Bits): versão pro Netlify.
- `911-edicoes-arquivo-unico.html` (1,78 MB): tudo dentro, **sem reduzir as fotos** (gerado por `python3 montar.py`; o `arquivo_unico.py` padrão corta em 560 px).
- No celular: https://claude.ai/artifact/8dbA4uBLJCAqRroV1BCDjQ

## O que tem
1. **Edições em tela dividida** (ref. do vídeo): 4 edições, cortina na curva medida do MotionSites *Car Configurator* (1,4 s) + carro entrando freando (1,8 s), título letra a letra, painel com traço vermelho, mini 360 no lugar do "watch video", contador 01/04, setas, teclado, deslizar, índice pela aba "Descubra as edições". Cor do palco e do texto por edição (`ED` no topo do `site.js`).
2. **Estúdio 360°**: a folha de 16 vistas virou 10 vistas de uma volta (1–7, 9–11); rolagem dá a volta, arrasto soma, borrão com a velocidade, régua de graus. 4 pinos (farol, roda, asa, lanterna) abrem a **lupa** com os closes 13–16 (disco na tabela de raio do MotionSites).
3. **Ficha do 992 GT3 RS**: dados oficiais Porsche (525 cv, 465 Nm, 9.000 rpm, 3,2 s, 296 km/h, 860 kg a 285 km/h, 1.450 kg DIN) em odômetro (CountUp do kit) e fios que se desenham.
4. **Trigo em WebGL**: 2.800 hastes (1.500 no celular) na frente da foto do Carrera, vento e rastro do dedo abrindo caminho, rajada fantasma ao entrar, câmera avança com a rolagem, 3 capítulos.
5. Faixa que acelera com a rolagem (ScrollVelocity), mira no cursor (TargetCursor), "segure pra dar a partida" (HoldToConfirm, rpm subindo) → WhatsApp da GuDev. Loader = faixa da lanterna enchendo pelo carregamento real.

Profitize: **Rastro** (já era nosso, sem cópia) deu o método: máscara com folga .16/.24em, deslocamento 130%, expo.out/power3.in/expo.inOut, Lenis 0,09, sticky em vez de pin. Akool: pediu assinatura de novo (não usado). Lovable: não usado (gasta crédito e gera React, não HTML único).

## Antes de mostrar pra alguém
- Imagens são de IA (vieram do Davi); a da folha tem pequenas diferenças entre as vistas (por isso o giro é por vistas com transição, não vídeo).
- QA feito: Playwright 390/768/1024/1440, sem rolagem lateral, console limpo, lupa, menu, índice e troca de edição testados. **Não visto em celular de verdade** (o WebGL foi testado em software).
