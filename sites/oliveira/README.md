# Oliveira · Panificadora e Pizzaria (prévia de site, 29/11/2026)

**Lead.** WhatsApp Business **+55 77 9851-6911** ("Responde rapidamente"), DDD 77 = sudoeste/oeste da Bahia (cidade **não informada**). Horário no perfil: **domingo 05:40–11:00 e 17:00–23:00** (os outros dias estavam recolhidos no print). Logo: selo vermelho com "Oliveira" em pincel, rolo de massa, trigo dourado, pães e pretzel.
Fonte de tudo: o print do perfil do WhatsApp que o Davi mandou (logo + 6 fotos do catálogo, 5 diferentes). Endereço, Instagram, cardápio completo e preços: **não informados**.

Pedido do Davi: prompt grande "Projeto Oliveira, experiência digital de alto padrão" (pesquisa, 3D, Poly Haven, carrossel diferente, React/Next de preferência).

## Decisões (e o que ficou de fora do prompt)
- **HTML único + JS puro + GSAP/ScrollTrigger + Lenis + Three.js empacotado** (`js/cena3d.js`), não React/Next: padrão GuDev pra lead (sobe direto no Netlify, abre rápido no 4G, o Gu troca dado sem build). O 3D é o único arquivo gerado (`node build.mjs`, a partir de `src/cena.js`).
- **Pizza 3D desenhada em código: não.** Regra da casa (`gudev/05`: comida em código vira "bolacha recheada"). A pizza da transição é **foto real** recortada (ISNet) e o 3D só dá relevo (mapa de altura tirado da foto), luz, corte em 8 fatias e sombra. O 3D "de verdade" é o **selo da marca** (objeto de marca pode).
- **Pesquisa:** polyarix.com (Sebastiano) e polyhaven.com não abrem deste ambiente (DNS bloqueado). Nada foi inventado sobre eles. Do Poly Haven entrou o HDRI `studio` (CC0) que já estava no repo (`gudev/efeitos/hdri/`).
- **Fotos:** as 4 do catálogo do WhatsApp são reais (ampliadas 4x com Real-ESRGAN, selo "Foto do catálogo"). As outras são do Unsplash (licença Unsplash), sempre com selo "Foto ilustrativa". IDs em `ferramentas/preparar_fotos.py`.
- **Cardápio:** só 3 itens confirmados (Calabresa e Meio a meio pelas fotos do catálogo; Vegetariana pela página do cardápio impresso na 6ª foto, ingredientes lidos dela). Mussarela, Frango com catupiry e Portuguesa entram como **exemplo** (chip "exemplo" e aviso no topo do cardápio), como o prompt pediu. Preço: nenhum ("Preço no WhatsApp").
- Ficou de fora: cursor personalizado no site todo (só aparece como rótulo "Arraste"/"Sopre" onde se arrasta; o cursor normal continua), integração com Instagram (não há conta informada: o botão só aparece com `CONFIG.instagram`), mapa (sem endereço).

## Direção
- **Princípio:** a casa tem dois turnos reais (05:40 padaria, 17:00 pizzaria). **A rolagem é o dia passando**: o topo é metade manhã, metade noite; a página começa clara (padaria) e termina escura (pizzaria).
- Paleta: farinha `#f4eee4` (manhã), carvão `#15100c` (noite), vermelho do logo `#c8161d` (só pedido/WhatsApp), trigo `#e3a622` (só linha e detalhe), tinta `#1d1510`, creme `#f6efe3`, brasa `#ff7a2e` (só luz).
- Fontes (auto-hospedadas em `fonts/`): **Gloock** (títulos, serifa editorial de contraste) + **Schibsted Grotesk** (texto).

## Os 3 WOWs (novos, não repetem Chersoni, Fornalha nem King Lanches)
1. **Selo 3D + emenda dia/noite (abertura):** o logo vira medalha de verdade em Three.js: esmalte vermelho com verniz, trigo e aro em **ouro metálico** com o HDRI do Poly Haven, letras e pães **em relevo** (mapa normal e mapa de metal/rugosidade gerados no navegador a partir das cores do próprio logo). Cai girando de lado, assenta como moeda e solta farinha; inclina atrás do mouse; tocar gira. O topo é dividido por uma **emenda curva**: manhã clara à esquerda ("Manhã de pão,"), noite à direita ("noite de pizza."); o mouse empurra a emenda e a medalha recebe luz creme de um lado e laranja do outro, na proporção. Farinha flutuando na luz. No celular a emenda fica deitada e respira.
2. **A farinha vira pizza (meio da página, 440svh):** mesa de ardósia vista de cima coberta por um monte de farinha; o relógio vai de **11:00 a 17:00** com a rolagem; a farinha é **soprada** do centro pra fora (30 mil grãos no shader + véu granulado que se dissolve com ruído) e revela a pizza; a câmera inclina, a luz vira fim de tarde (spot laranja rasante que mostra o relevo), a pizza se abre em 8 fatias com vão escuro e sombra macia, e no fim uma fatia vem pra frente ("Pega a sua."). Dá pra passar o dedo/mouse na farinha (os grãos abrem em volta). Vapor quando escurece.
3. **Seu pedido na hora certa (interativo):** um arco do dia de 05:00 a 23:30 com os dois turnos reais acesos (dourado = padaria, vermelho = pizzaria, fechado no meio). Arrasta o **sol** pela manhã ou a **lua** pela noite (ou teclado, Home/End, setas pulam o horário fechado). A seção inteira **amanhece** (fica clara) quando a hora cai na padaria e mostra os itens da manhã; à noite, o **montador meio a meio** (foto real da meio a meio do catálogo, toque numa metade, escolha o sabor, a linha do corte se desenha). Tudo cai numa **sacola de papel de pão** (kraft, borda serrilhada, carimbo do logo), salva no aparelho. A mensagem do WhatsApp separa padaria e pizzaria, cada uma com o horário escolhido. Obrigado abre em círculo a partir do botão.

Apoio: vitrine do catálogo num **prato que gira** (a foto nova abre em círculo, o prato gira 90°, arrastar gira junto, anel de progresso), corte do pão que abre (máscara de duas circunferências = a "pestana" do pão), 05:40/17:00 gigantes como capítulos, cardápio em abas com marcador que desliza, faixa que acelera com a rolagem, galeria em mosaico com legenda no toque, FAQ (6), horário da semana com "hoje" destacado, botões magnéticos, gota no clique, barra de progresso, topo que some ao descer.

## Arquivos
| O quê | Onde |
| --- | --- |
| Site (Netlify, base directory = `sites/oliveira`) | `index.html` + `img/` + `fonts/` + `js/cena3d.js` + `404.html`, `privacidade.html`, `robots.txt`, `sitemap.xml`, `_headers`, `netlify.toml` |
| **Dados da casa (WhatsApp, horário, vitrine, cardápio, Instagram, endereço, analytics)** | bloco `DADOS · TROQUE AQUI` no começo do `<script>` do `index.html` (`CONFIG`, `HORARIOS`, `VITRINE`, `CARDAPIO`) |
| Prévia pro celular (abre sem internet, ~2 MB) | `oliveira-arquivo-unico.html` · refazer: `python3 sites/oliveira/ferramentas/previa.py` |
| Cenas 3D (selo e forno) | `src/cena.js` → `cd sites/oliveira && npm install && node build.mjs` |
| Fotos e texturas | `ferramentas/preparar_fotos.py` (precisa do print, das fotos ampliadas, das fotos do Unsplash e do `isnet-general-use.onnx`) |
| Imagem de compartilhamento | `ferramentas/og.html` (abrir por http e tirar print 1200×630 → `img/og.jpg`) |

Detalhes técnicos que valem pra outros sites:
- **Pizza com relevo a partir de 1 foto:** recorte (ISNet) → distância até a borda vira a borda alta da massa; saturação vira o recheio um pouco mais alto → mapa de altura 512 px. No JS: grade polar por fatia (26×12) deslocada pelo mapa + mapa normal; faces do corte usam a cor da borda de cima escurecida pra baixo; embaixo, a silhueta borrada da pizza escurece o vão entre as fatias.
- **Mesa sem repetição:** ardósia procedural no shader (fbm + manchas + grãos) e a foto real da mesa por cima, sumindo num círculo × borda (alfa calculado por pixel).
- **Selo:** HSV de cada pixel do logo decide altura/metal/rugosidade (dourado = metal 1, branco = mais alto, vermelho = esmalte, grafite = fundo); caixa borrada + Sobel = mapa normal. `NeutralToneMapping` pra não desbotar o vermelho.
- A abertura só começa quando o 3D desenha o 1º quadro (`aoComecar`), senão o GSAP pula a animação (ver `05`).

## Confirmar com o dono antes de subir
1. **Cidade e endereço** (mapa, "Como chegar", schema) e se tem **Instagram**.
2. **Horário de segunda a sábado** (hoje só domingo; o status "Aberta agora" e o relógio do pedido usam o `HORARIOS`).
3. **Cardápio de pizzas** (nomes, ingredientes, tamanhos, preços) e trocar os 3 "exemplo". Conferir os ingredientes da Vegetariana (lidos do print: "...ervilha, to[mate], palmito...").
4. Nome dos doces do catálogo ("Doces com morango" é descrição da foto) e quais pães/doces saem de manhã.
5. Se faz **entrega** (o site só oferece "Entrega (a combinar)").
6. O número pra ligação: no WhatsApp aparece **(77) 9851-6911** (formato antigo, sem o 9 da frente); o link `wa.me/557798516911` segue o WhatsApp. Se for pôr botão de ligar, confirmar se é (77) 99851-6911.
7. **Fotos da casa** pra trocar as ilustrativas (mesmo nome de arquivo em `img/`, tirar o selo "Foto ilustrativa").
8. Analytics: preencher `CONFIG.goatcounter`. Domínio: canonical e sitemap apontam pra `proposta-oliveira.netlify.app`.

## Checklist dos 19 itens
Feito: 404 com marca e WhatsApp, CTA repetido (topo, abertura, vitrine, padaria, forno, cardápio, pedido, contato, flutuante), mensagem com origem ("Pedido pelo site"), estado de obrigado, FAQ com 6 perguntas reais, promessa de resposta só "a Oliveira confirma no WhatsApp", WhatsApp flutuante (some em cima do formulário no celular), robots + sitemap, título, description, og:image, alt em todas as imagens, schema `Bakery`+`Restaurant` (sem endereço e sem nota), privacidade, analytics pronto (GoatCounter).
Falta (depende do dono): cases não se aplicam; mapa e "Como chegar" (sem endereço); avaliações do Google (sem print do Maps); domínio.

## QA (29/11/2026, Playwright com WebGL por software)
- 390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral, prints de todas as seções conferidos (topo, vitrine, padaria, as 6 fases da transição, pizzaria, cardápio, pedido, casa, galeria, FAQ, contato).
- 27 testes de interação: setas, miniatura e arrastar do prato; aba do cardápio e "pôr na sacola"; contador da sacola; relógio (Home/End/setas, pulo do horário fechado, arrastar a alça até 19:00, seção que amanhece); montador meio a meio e inteira; validações (sem item, sem nome, entrega sem endereço); mensagem do WhatsApp (conferida, separando padaria e pizzaria); obrigado + Esc; sacola salva depois de recarregar; links e âncoras; alt.
- Celular (toque de verdade via CDP): dedo na vertical em cima do prato, do 3D do forno e do relógio **rola a página**; arrastar de lado no prato troca o produto; menu abre, leva ao lugar e fecha.
- Movimento reduzido (tudo no estado final, forno parado no meio da história), `?embed`, sem JS (topo aparece com o logo 2D).
- Prévia de arquivo único: offline, com toda a rede bloqueada e com `connect-src 'none'` (o bloqueio do app que deixou a faca do Fio preta): selo 3D, forno 3D, fotos, fonte e GSAP funcionando, nenhum pedido pra fora, 390 e 1440.
- **Não testado:** celular de verdade (FPS do selo e dos 30 mil grãos num aparelho fraco; aqui a GPU é emulada), Safari/iPhone (máscara `mask-composite` do pão e WebGL), e o WhatsApp abrindo de fato (no teste a abertura foi interceptada).

## Ajuste 29/11 (print do Davi: "não gostei disso")
- A foto da vitrine ficava cortada em forma de olho depois da troca (o círculo da revelação não cobria o lado oposto). Agora a foto nova abre do centro como íris enquanto o prato gira, o recorte é tirado no fim e a foto antiga só escurece (antes ela piscava preta).
- Prato menor no celular (76% da largura) e fotos do catálogo em 720 px na prévia: menos borrão.
- Celular: depois do topo, o cabeçalho ganha um degradê na cor da seção, e o logo não fica mais por cima do texto.
- Conferido em vídeo (Playwright, 390 px) nas 4 trocas: uma camada só e sem recorte no fim de cada uma.

## Créditos
Fotos ilustrativas: Unsplash (licença Unsplash). HDRI `studio`: Poly Haven (CC0). Three.js (MIT), GSAP (licença padrão GSAP, grátis), Lenis (MIT). Fontes Gloock e Schibsted Grotesk (OFL, via Fontsource). Logo e fotos do catálogo: perfil do WhatsApp Business da Oliveira.
