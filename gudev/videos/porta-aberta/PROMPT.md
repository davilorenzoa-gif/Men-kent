# PROMPT · Filme "PORTA ABERTA" (GuDev)

> Escrito pelo Claude em 06/12/2026, a pedido do Davi: "manda um prompt pra você fazer um vídeo do seu gosto, com referências e efeitos".
> **Status: só o prompt. Não produzido.** Pra fazer: abrir uma conversa e dizer "faz o vídeo do `gudev/videos/porta-aberta/PROMPT.md`".

---

**Papel:** atue como diretor de criação, motion designer e designer de som de uma produtora de filmes de marca. O vídeo inteiro é feito por código (Three.js + HTML + Playwright quadro a quadro + ffmpeg), com a trilha também original.

## A ideia em uma frase
Um quarteirão em miniatura vive 24 horas em 30 segundos: as lojas baixam a porta de aço, a rua dorme, e os sites continuam atendendo.
**"Sua loja fecha. Seu site não."**

## Por que esse vídeo
- **Dor real do comércio local:** o cliente procura à noite, no sofá, e a loja está fechada.
- **Nada inventado:** site fica no ar 24 h de verdade, e as funções mostradas existem nos sites da Katraka, Andrade e Péçaí.
- **Nada repetido:** a gente nunca fez maquete, plano-sequência sem corte nem trilha feita com os sons da rua.
- **A porta de aço laranja já é nossa** (página de venda em `sites/gudev/`). Vira o objeto-assinatura da marca.

## Formato
- Vertical 9:16, 1080×1920 (+ versão 4K), **30 s cravados**, 30 q/s com desfoque de movimento (render a 60, mistura em 30).
- **Um único plano-sequência:** a câmera nunca corta. Toda transição é movimento de câmera, de luz ou de objeto.
- Entende sem som (texto curto na tela) e fica melhor com som.

## Referências (estudar antes; nada copiado)
| # | Referência | O que pegar |
|---|---|---|
| 1 | Sam O'Hare, **"The Sandpit"** (2010) | Look de maquete: faixa fina de foco, cor saturada, gente acelerada |
| 2 | Keith Loutit, time-lapses em tilt-shift | A luz do dia passando como um dimmer |
| 3 | Michel Gondry, clipe **"Star Guitar"** (Chemical Brothers, 2002) | Cada coisa que passa na paisagem toca um instrumento. Aqui, cada evento da rua é uma nota |
| 4 | Wes Anderson, **"O Grande Hotel Budapeste"** | Fachadas de frente, simétricas, paleta controlada |
| 5 | Hitchcock, **"Janela Indiscreta"** | Várias janelas, várias vidas ao mesmo tempo. À noite, uma tela acesa em cada janela |
| 6 | Stomp / Matthew Herbert | Música feita com som de objeto do dia a dia |
| 7 | Originkit **Rain Pane** (recriar do zero) | Gotas na vidraça que escorrem e refletem a rua de cabeça pra baixo |
| 8 | Originkit **Liquid Mask Cursor** (recriar do zero) | A manhã "vazando" por cima da noite numa mancha líquida |
| 9 | Originkit **Light Shaft Text** (recriar do zero) | Wordmark final feito de traços de luz |
| 10 | Da casa | Logo 3D vetorizado (`beyond-digital`), iPhone real com encaixe por homografia (`cidade-invisivel/projeto/aparelhos2.py`), captura com relógio controlado (`capturar-sites2.js`), HDRIs `sunset`, `city`, `night`, `dawn`, `sunrise` em `gudev/efeitos/hdri/` |

## Roteiro (30 s, 5 momentos, um plano só)
| Tempo | O que se vê | Som | Texto na tela |
|---|---|---|---|
| **0,0–2,0 · Gancho** | Close na porta de aço laranja descendo com tudo. **BAM** no chão. A câmera recua e revela que é uma maquete: um quarteirão com 3 lojas, em tilt-shift. Relógio de rua: 18:00. | O baque da porta é o bumbo do 1º compasso | **FECHADO.** pintado na porta |
| **2,0–8,0 · A rua dorme** | Time-lapse 18h → 23h. Sol vira poste de sódio, as outras portas descem uma a uma, cada uma numa batida. Carrinhos passam com rastro de farol. Começa uma chuva fina. | Portas = bumbo, pingos = chimbal, vento no recuo | Sua loja fecha às 18h. |
| **8,0–12,5 · A virada** | A câmera sobe até a janela de um prédio. Lá dentro, um celular acende no escuro: 23:47. Gotas na vidraça (Rain Pane) refletem a rua. A câmera atravessa o vidro e entra na tela. | Tudo abafa. Sobra um "plim". O grave entra. | Seu cliente procura às 23h47. |
| **12,5–22,0 · O site atende** | Dentro do iPhone real, 3 funções de verdade, cada uma no tempo da música. Entre uma e outra, a câmera sai da tela e entra em outra janela do prédio (sem corte). **Péçaí:** monta o pedido, caixas empilham no palete (um toque por tempo), fecha na mensagem pronta do WhatsApp. **Katraka:** o interruptor do farol do Fusca acende em 4 estágios; lá fora, na maquete, o farol de um Fusca acende junto. **Andrade:** do vergalhão à armação (corte, dobra, armação, entrega); na maquete, o caminhãozinho sai do galpão. | A trilha cresce: toque = palma, farol = sintetizador, solda = caixa com chiado | Nome do negócio pequeno no canto. Nada além. |
| **22,0–26,0 · Amanhece** | A manhã vaza por cima da noite (mancha líquida). Todas as portas sobem juntas: é o drop. No balcão da Péçaí, um celular vibra com a mensagem montada pelo site durante a noite. | Drop: portas subindo = rufar + prato | **Sua loja fecha. Seu site não.** |
| **26,0–30,0 · Assinatura** | A câmera desce até a porta laranja do começo, que sobe e revela o logo GuDev em 3D atrás, com a luz laranja correndo no chanfro. Wordmark em traços de luz. | Último baque, eco, silêncio seco em 29,5 s | Sites que vendem. · @gudev.ofc · chama no link da bio |

## Direção de arte
- **Maquete de verdade:** escala de ferromodelismo (1:87), madeira, papelão pintado e acrílico, cantos levemente gastos. Nada de "cidade low-poly de jogo".
- **Tilt-shift de lente, não de Photoshop:** profundidade de campo real com bokeh, faixa de foco em ~15% da altura, vinheta e grão leves.
- **A luz conta a hora:** 18h âmbar baixo com sombra longa (`sunset`) → 21h azul com poste de sódio (`city`) → 23h47 só janelas e telas (`night`) → 5h30 rosa frio (`dawn`) → 7h branco quente (`sunrise`).
- **Paleta:** preto azulado da noite. O laranja GuDev aparece em 3 coisas só: a porta de aço, o poste e o logo. A cor de cada cliente fica só na tela e no reflexo do aparelho.
- **Fachadas** inspiradas nas 3 lojas (cores e letreiro de cada marca), mas claramente maquete: nada que pareça foto falsa da loja real.
- **Texto:** Bricolage Grotesque pesada (a da página de venda), no máximo 6 palavras por tela, sempre no terço de cima ou no chão escuro, nunca em cima do site. Área segura do Reels: nada nos 15% de baixo nem nos 8% da direita.

## Som (100% original)
- **Música concreta a 100 bpm:** a trilha é feita dos sons do próprio filme. Porta de aço = bumbo, pingo = chimbal, toque na tela = palma, plim do WhatsApp = sino, solda = caixa com chiado.
- Grave sintetizado entra na virada (8 s). Drop no amanhecer (22 s). Corte seco no fim.
- Vento em toda aproximação e afastamento de câmera.
- Entregar separado: música, efeitos e mix final (pra trocar música ou pôr voz no CapCut sem perder a sincronia).

## Técnica
- Three.js com tudo em função do tempo (`seek(t)`). Render quadro a quadro no Playwright a 60 q/s, mistura em 30 no ffmpeg.
- Maquete feita em código: caixas chanfradas, telhados, letreiros desenhados em canvas, carros e pessoas simples de miniatura (sem cara de boneco de IA).
- Sites gravados com o relógio da página controlado e encaixados no iPhone real por homografia, sem tone map na tela (cor do site fiel).
- **Ponte site ↔ maquete:** o mesmo objeto reage nos dois lugares no mesmo quadro (farol, caminhão, palete). É o momento que faz o filme.
- Batidas medidas no próprio áudio gerado. Cada evento visual conferido contra a batida.

## Regras
- Só Katraka, Andrade e Péçaí aparecem como trabalho feito.
- Nenhum número, depoimento, avaliação ou pedido inventado. A mensagem do WhatsApp é a que o próprio site monta. O 23:47 é cena, não estatística.
- Sem prazo e sem preço no vídeo.
- **Não repetir:** sem Möbius, túnel, TV de tubo, logo em lascas, palavra gigante por batida nem salão de telas flutuando.

## Entregas
- `gudev-porta-aberta.mp4` (1080×1920) + `gudev-porta-aberta-4k.mp4`
- `gudev-porta-aberta-musica.m4a` e `gudev-porta-aberta-efeitos.m4a`
- Capa: quadro do 1º segundo (porta laranja + FECHADO.)
- Legenda pro post: "Sua loja fecha às 18h. Seu cliente, não. 🌙 Site que atende enquanto você dorme. Chama no link da bio."
- README com roteiro, tempos, o que é real e o que é cena, e como refazer.

## Critério de pronto (reprovar se faltar)
1. Sem som, dá pra entender a ideia até os 12 s.
2. Algo novo na tela a cada ~0,5 s.
3. Todo evento da rua cai numa batida.
4. Visto no celular a 100%: texto legível, sites nítidos, nenhum corte de câmera.
5. Ninguém confunde a maquete com foto real da loja.
