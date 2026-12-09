# VEREDA Veículos (conceito GuDev, 09/12/2026)

**Conceito, nunca case.** A VEREDA não existe. Pedido do Davi: "quero montar um site igual esse do vídeo" (vídeo do @gomesmarco_ fazendo de graça, com Claude Code, o site de uma revenda real de seminovos em Minas) + o prompt da landing page que veio junto (header fixo, hero escuro com picape preta, destaques, troca, banner escuro, entregas, dúvidas, estoque com filtros, simulador, "tem um carro para...", rodapé).

Por que marca fictícia: usar o nome da loja real obrigaria a inventar estoque, preço e taxa de uma empresa que existe. A estrutura é a do vídeo; nome, estoque e textos são de demonstração e a página diz isso.

## Arquivos
- `vereda-arquivo-unico.html` (1,33 MB): a prévia pro celular. Fonte e fotos dentro, abre sem internet.
- `index.html`: o site (CSS e JS por seção). Tudo que é da loja fica no bloco **`DADOS · TROQUE AQUI`** no fim: `LOJA` (nome, WhatsApp, taxa, prazos, carro do topo e do banner), `CARROS`, `CATEGORIAS`, `FAQ`, `STORIES`, `JORNADA`, `CREDITOS`, `PADRAO`.
- Refazer o arquivo único: `python3 sites/vereda/ferramentas/montar.py`. Ele avisa se alguma foto entrou duas vezes.
- Refazer as fotos: `python3 sites/vereda/ferramentas/preparar_fotos.py <isnet.onnx> <pasta-originais>` (recorte ISNet, placa borrada, adesivo apagado, sobra de fundo tirada, RAM 2500 repintada de preto).

## Direção
- Paleta do prompt: preto `#09090B`/`#111111`, branco `#FFFFFF`/`#F8F9FA`, azul `#2563EB`/`#3B82F6`; verde só no WhatsApp.
- Fonte: **Archivo** variável (local, OFL), títulos largos em caixa alta, números `tabular-nums`.
- JS puro, sem biblioteca. Rolagem nativa.

## 3 WOWs
1. **Topo em estúdio:** RAM 2500 preta num estúdio escuro; uma faixa de luz segue o dedo/mouse e "acende" a lataria por onde passa (camada clareada revelada por máscara em gradiente na posição do ponteiro); os faróis de LED acendem depois do título.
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
