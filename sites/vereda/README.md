# VEREDA Veículos (conceito GuDev, 09/12/2026)

**Conceito, nunca case.** A VEREDA não existe. Pedido do Davi: "quero montar um site igual esse do vídeo" (vídeo do @gomesmarco_ fazendo de graça, com Claude Code, o site de uma revenda real de seminovos em Minas) + o prompt da landing page que veio junto (header fixo, hero escuro com picape preta, destaques, troca, banner escuro, entregas, dúvidas, estoque com filtros, simulador, "tem um carro para...", rodapé).

Por que marca fictícia: usar o nome da loja real obrigaria a inventar estoque, preço e taxa de uma empresa que existe. A estrutura é a do vídeo; nome, estoque e textos são de demonstração e a página diz isso.

## Arquivos
- `vereda-arquivo-unico.html` (1,97 MB desde a 3.0, **no limite**: qualquer coisa nova pesada exige recomprimir foto): a prévia pro celular. Fonte, fotos e o vídeo do topo dentro, abre sem internet.
- `img/hero-ram.mp4` (478 KB): o vídeo do topo (o que o Davi mandou, 720×1280, cortado em 9,2 s, H.264 CRF 33 + áudio AAC 40 kbps mono, `faststart`).
- `index.html`: o site (CSS e JS por seção). Tudo que é da loja fica no bloco **`DADOS · TROQUE AQUI`** no fim: `LOJA` (nome, WhatsApp, taxa, prazos, carro do topo e do banner), `CARROS`, `CATEGORIAS`, `FAQ`, `STORIES`, `JORNADA`, `CREDITOS`, `PADRAO`.
- Refazer o rastro dos faróis (3.0) se trocar o vídeo: `python3 sites/vereda/ferramentas/rastrear_farois.py sites/vereda/img/hero-ram.mp4` imprime `const FAROIS = '...'`; colar no lugar do atual no `index.html` (`--debug <pasta>` salva quadros com os pontos marcados).
- Refazer o arquivo único: `python3 sites/vereda/ferramentas/montar.py`. Ele avisa se alguma foto entrou duas vezes.
- Refazer as fotos: `python3 sites/vereda/ferramentas/preparar_fotos.py <isnet.onnx> <pasta-originais>` (recorte ISNet, placa borrada, adesivo apagado, sobra de fundo tirada, RAM 2500 repintada de preto). Na 2.0, `f-compass` (700 px, q58), `c-rs6` e `c-compass` (q64) foram recomprimidos à mão pra caber o vídeo: se rodar o script de novo, refazer isso ou o arquivo único passa de 2 MB.

## Direção
- Paleta do prompt: preto `#09090B`/`#111111`, branco `#FFFFFF`/`#F8F9FA`, azul `#2563EB`/`#3B82F6`; verde só no WhatsApp.
- Fonte: **Archivo** variável (local, OFL), títulos largos em caixa alta, números `tabular-nums`.
- JS puro, sem biblioteca. Rolagem nativa.

## Vereda 2.0 (09/12/2026): "coloca muitos efeitos, quero que surpreenda"
O Davi mandou um vídeo cinematográfico de uma RAM 2500 preta (estúdio escuro, faróis acendendo, fumaça no chão molhado) e pediu muito mais efeito e animação. O que entrou:
1. **Topo com o vídeo:** no celular ocupa a tela; no computador fica à direita com a borda esquerda sumindo no escuro e uma **luz ambiente** (o vídeo desenhado num canvas de 48×28 e borrado) vazando pro lado do texto. **O título entra no instante em que o farol acende** (2,45 s do vídeo, vigiado pelo `currentTime` num rAF), com clarão e o "movimento" chegando de lado com borrão; o cabeçalho desce junto. Rolando, a câmera chega perto, escurece e o texto sobe. No fim o vídeo para no último quadro e aproxima devagar.
2. **Botão "Partida" (ouvir o motor):** liga o som, reinicia o vídeo, o anel azul pulsa com o volume do motor (Web Audio, `AnalyserNode`) e **a tela treme no ronco** (3,25 s). Desliga sozinho se sair do topo.
3. **Fumaça que segue o dedo:** canvas em meia resolução com puffs que o ponteiro empurra e que nascem no rastro do dedo.
4. **Velocímetro da rolagem** (canto de baixo): a agulha marca a velocidade da rolagem em "km/h", o arco azul mostra quanto falta; toque = volta ao topo. No celular some quando a página para.
5. **Cursor** com rótulo ("Ver carro", "Arraste", "Filtrar", "Ligar"), **botões magnéticos** e **cards que inclinam em 3D** com brilho seguindo o mouse (só mouse).
6. **Títulos que passam como carro:** cada letra chega de lado, inclinada e borrada.
7. **Faixa de categorias e marcas** que corre na velocidade (e na direção) da rolagem e entorta com ela; clicar numa categoria filtra o estoque.
8. **Vitrine com vento:** na troca de carro, riscos de luz e a faixa do asfalto correm pra trás.
9. **Destaques:** arrastar com o mouse, com embalo, e assentar no card.
10. **Vistoria do 911:** uma linha de luz escaneia o carro e ele vira **planta técnica** (bordas tiradas da própria foto num canvas, filtro Sobel), depois acendem 5 pontos (Motor, Interior, Lataria, Faróis, Pneus) com o que a loja confere. Enviar a troca escaneia de novo antes de abrir o WhatsApp.
11. **Banner:** riscos de luz cruzam enquanto o card abre.
12. **"Quem compra, faz parte da nossa história" virou uma estrada** (seção própria, escura, presa na tela): a estrada se desenha com a rolagem, uma seta com farol anda nela e cada marco acende uma etapa com foto. No celular a estrada fica deitada.
13. **Estoque que se reorganiza:** filtrar ou ordenar faz os cards **andarem até o lugar novo** (FLIP) e o contador rolar.
14. **A foto do card voa até a galeria** da página do carro.
15. **Fim escuro com farol:** a frase fica apagada e um facho (mouse, ou varrendo sozinho no celular) acende o texto por onde passa.
16. **Rodapé:** a RAM cruza um "VEREDA" gigante e ele acende em azul por onde ela passa.
Tudo respeita "reduzir movimento" (vídeo parado no último quadro, sem cursor, sem faixa andando, estrada como lista, título e rodapé já prontos).

## Vereda 3.0 (09/12/2026): "faz uma 3.0 ainda melhor"
O que entrou por cima da 2.0:
1. **Clarões de lente nos faróis de verdade do vídeo:** o rastro dos faróis foi tirado do próprio vídeo, fora do site (`ferramentas/rastrear_farois.py`: ffmpeg em 180×320, pontos de luz por quadro, reflexo no chão descartado), e vai como 2 KB de base64 (`FAROIS`). Um canvas em `screen` desenha brilho, risco anamórfico e fantasmas na direção do centro em cima de cada farol, seguindo o vídeo quadro a quadro (inclusive com `object-fit:cover` e no computador, onde some na borda esfumada). A fumaça perto dos faróis fica iluminada.
2. **Topo que acelera:** rolando rápido aparecem riscos de velocidade saindo do centro.
3. **Para-brisa na chuva ("Sem letra miúda."):** seção presa na tela, WebGL. A cidade à noite desfocada e o título ficam atrás de um vidro com gotas que escorrem, se juntam e deixam rastro (cada gota é uma lente: mostra um pedaço da cena invertido e mais nítido). **Rolar, tocar no vidro ou "Passar o limpador"** passa o limpador: onde a palheta passa o vidro fica limpo e o texto aparece nítido; depois volta a molhar e, parado, o limpador passa sozinho a cada ~4 s. Os 3 itens são promessas que já estavam no FAQ (laudo cautelar; débitos, multas e restrições; garantia de motor e câmbio). Sem WebGL vira texto normal (`chuva--simples`).
4. **Simulador "Quanto do carro já é seu":** a foto do carro escolhido começa cinza e vai ganhando cor conforme a parcela; a régua de parcelas arrasta e mostra "Depois da 43ª parcela, 90% do carro é seu" (saldo devedor da tabela Price de verdade: entrada + amortização). Na 1ª vez que aparece, anima sozinho do 0 ao fim e volta.
5. **Câmera de ré no fim ("Tem um carro pra dar na troca?"):** os botões ficam dentro de uma tela de câmera de ré com linhas-guia (vermelho → amarelo → verde) que entortam com a rolagem, distância em metros e sensor de estacionamento. Chegando no lugar, "Estacionado. Agora é só chamar." e o WhatsApp acende verde. Com o som ligado, o bip acelera.
6. **Som do site** (botão de alto-falante no cabeçalho do computador, chip "Ligar som" no para-brisa; a Partida também liga): chuva, batida do limpador, bip da ré. Tudo sintetizado (Web Audio), sem arquivo. Desligado por padrão.
"Reduzir movimento": clarão parado no quadro final, vidro molhado parado (o texto continua legível), sem limpador, sem animação no simulador, câmera de ré parada.

## 3 WOWs da 1.0
1. **Topo em estúdio (trocado pelo vídeo na 2.0):** RAM 2500 preta num estúdio escuro; uma faixa de luz segue o dedo/mouse e "acende" a lataria por onde passa (camada clareada revelada por máscara em gradiente na posição do ponteiro); os faróis de LED acendem depois do título.
2. **Vitrine por categoria:** ao trocar de aba (SUV, Sedã, Picape, Hatch, Esportivo), o carro sai e o próximo entra **andando pro lado em que a frente aponta**, com 3 fantasmas borrados atrás e a suspensão assentando. Arrastar, setas e teclado.
3. **Banner que vira tela cheia:** o cartão escuro se abre até ocupar a tela na rolagem; o nome do carro se digita com cursor e o preço conta até o valor.

Mais: página de cada carro (`#carro/id`, galeria, ficha que "decifra" os números, procedência, itens, simulador, troca, parecidos, barra fixa), estoque com busca, filtros com contagem, faixa de preço dupla, favoritos e gaveta no celular, simulador Price (entrada, 12 a 60x, hodômetro, cartão que inclina), "Chaves entregues" em stories com barra de progresso, jornada em sanfona, FAQ, palavras que acendem no fim.

## Dados de demonstração (e marcados como tal)
- 13 carros com ano, km e preço **ilustrativos** ("Valor ilustrativo" em todo preço, aviso no estoque e na ficha).
- Taxa do simulador 1,49% a.m. **ilustrativa**, com aviso (sem IOF/tarifas, depende do banco).
- Stories e jornada: fotos de carros de salão, com a nota "Demonstração: numa loja de verdade, aqui entram as fotos das entregas...".
- Endereço, horário e Instagram: "(exemplo)" / "(perfil fictício)".
- Todo WhatsApp abre uma folha com a mensagem editável e vai pro **WhatsApp da GuDev** (avisado na folha). Nada é enviado sozinho.
- `noindex`.

## Vídeo do topo
Feito pelo próprio Davi no **Google Flow** (confirmado em 09/12/2026): é da GuDev, pode usar. Nos créditos do site: "GuDev · gerado no Google Flow". Pra uma revenda de verdade, gerar outro no Flow com o carro-chefe da loja (mesmo enquadramento: estúdio escuro, faróis acendendo por volta de 2,5 s, ronco perto de 3,3 s; se os tempos mudarem, ajustar `FAROL` e `RONCO` no JS).

## Fotos (Wikimedia Commons; créditos no rodapé, em "Créditos das fotos e da fonte")
CC0: RAM 2500, RAM 3500, Compass (HJUdall). CC BY 4.0: Toro, HB20 (Just a Man). CC BY-SA: Strada, Hilux, Corolla Cross, Corolla, T-Cross, e 911/M4/RS6/AMG/interior (do APEX). Modificações declaradas: recorte, RAM 2500 repintada de preto (a original é branca), placas desfocadas.

## Se virar cliente de verdade (revenda)
- Trocar `LOJA` (nome, WhatsApp, taxa real ou tirar a taxa), `CARROS` (estoque real com fotos próprias), endereço, horário, Instagram.
- Foto do topo: o ideal é a picape (ou o carro-chefe) da loja fotografada em fundo escuro. A repintura da RAM serve pra prévia, não ampliar mais do que está.
- Stories com fotos reais de entrega, **com autorização de cada cliente**.
- Tirar o `noindex` e pôr o endereço completo no `og:image`.

## QA (09/12)
Playwright em 390 (toque), 768, 1024 e 1440 + "reduzir movimento" + arquivo único aberto do disco: abas e troca de carro da vitrine, destaques, formulário da troca → folha do WhatsApp com a mensagem, stories (abrir, avançar, Esc), jornada, FAQ, estoque (busca, categoria, câmbio, preço, limpar, vazio, ordenar, favorito), página do carro (abrir, parecido, voltar duas vezes, abrir direto pelo link e voltar sem sair do site), simulador (60x confere com a fórmula Price), menu, sem rolagem lateral, sem erro no console, nenhum pedido externo no arquivo único.
**Não verificado:** celular de verdade (fluidez da luz do topo e do banner), leitor de tela real.

QA da 2.0 (09/12): Playwright em 360/390 (toque), 768, 1024, 1280, 1440, 1920 + "reduzir movimento" + arquivo único do disco. Vídeo toca (inclusive como data: no arquivo único), título entra com o farol (pronto ~2,5 s), Partida liga o som (anel com volume medido), treme no ronco e desliga; vistoria escaneia, gera a planta e abre os pontos; troca escaneia e abre a folha com a mensagem; estrada acende 1, 3 e 5 marcos; velocímetro mostra o progresso; faixa filtra Esportivo (3); estoque com filtros e ordem (contagem certa depois da animação); foto voa e some no fim; todo o roteiro da 1.0 de novo; sem erro no console; sem rolagem lateral (a faixa e o 911 entrando passam da tela mas ficam cortados); nenhum pedido externo. Em "reduzir movimento" o quadro final foi conferido desenhando o vídeo num canvas (a captura de tela do navegador sem tela não repinta vídeo pausado).
**Não verificado na 2.0:** celular de verdade (fluidez da fumaça e do vídeo, som do motor no alto-falante, iPhone pintando o último quadro), servidor local sem "Range" não deixa pular no vídeo (no Netlify e no arquivo único funciona).

QA da 3.0 (09/12): Playwright em 360/390 (toque), 768, 1024, 1440, 1920 + "reduzir movimento" + sem WebGL + arquivo único do disco + arquivo único com CSP rígido (`connect-src 'none'`, como a prévia do app). Clarões em cima dos faróis no celular e no computador; para-brisa molhado → limpador passando → texto nítido → volta a molhar; itens do vidro empilham quando não cabem numa linha (1024 e 768); simulador anima e mostra a porcentagem; câmera de ré chega em "Estacionado"; todo o roteiro da 2.0 de novo (vitrine, vistoria, estrada, faixa, estoque, página do carro, simulador 60x = R$ 2.054,88, menu, WhatsApp); sem rolagem lateral; sem erro no console; nenhum pedido externo. Os avisos "GPU stall due to ReadPixels" do teste vêm do driver gráfico de software do Chromium sem tela (aparecem até numa página WebGL vazia), não do site.
**Não verificado na 3.0:** celular de verdade (fluidez da chuva em WebGL: no teste sem placa de vídeo deu ~29 q/s; som da chuva, do limpador e do bip no alto-falante; Safari, que não tem `ctx.filter` e usa o desfoque reserva).
