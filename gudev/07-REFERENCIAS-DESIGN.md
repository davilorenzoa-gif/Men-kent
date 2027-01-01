# Referências de design por nicho

Estudo feito em 23/10/2026: 330 referências de 15 nichos (Behance: 14 por nicho; Dribbble: 8 por nicho).
São quase todas **conceitos de designer**, não sites de comércio real no ar. Servem pra ideia de composição, tipografia e WOW. Nunca copiar inteiro.

Pra achar uma referência: buscar o nome entre aspas no Behance ou no Dribbble.

## Onde dá pra buscar (testado)
- **Abrem bem:** Behance (busca), Dribbble (busca), godly.website (hoje redireciona pra recent.design, mais tech que comércio), onepagelove.com (muitos sites antigos ou fora do ar), motionsites.ai, Framer Marketplace, originkit.dev, 21st.dev, naocodei.com, gsap.com/showcase, Google Maps, Google Fonts, GitHub.
- **Ferramentas que geram prompt de efeito (o Davi copia e cola aqui):** getlayers.ai (Refract: vidro com refração; 9 padrões). O prompt já vem com o shader GLSL exato, os valores e o layout: é só converter pro padrão GuDev (ver `05`, "Prompt pronto de ferramenta de efeito"). Exemplo convertido: `efeitos/vidro-fosco-refracao.html`.
- **3D grátis (CC0, pode usar em cliente sem crédito):** polyhaven.com/models (modelos glTF prontos pro Three.js), mais HDRIs (luz e reflexo realista em metal e vidro) e texturas no mesmo site. Baixar em **1K** e comprimir (Draco/meshopt): em 2K/4K cada modelo tem 5 a 50 MB, estoura os ~2 MB da prévia e trava no celular. São objetos genéricos (móveis, ferramentas, louça, plantas, comida), sem marca: servem pra cenário e detalhe, não como produto real do cliente. Anotado em 13/11/2026. **Desde 18/11/2026 é a fonte padrão de 3D da GuDev** (regras de uso no `03`, "Poly Haven como fonte padrão de 3D").
- **Abre e bloqueia depois de algumas buscas:** land-book.com.
- **Mostra só ~20 pins e pede login:** Pinterest.
- **Bloqueados:** Instagram, iFood, CodePen, lapa.ninja, Awwwards, Pexels.
- **Teste de 20/11/2026** (hosts liberados no ambiente "GuDev sites (fotos livres)"): Awwwards dá 502, Lapa Ninja trava na verificação anti-robô da Cloudflare, Dribbble devolve página vazia (202) e o Behance só mostra os títulos da busca, sem as imagens. A raspagem automática foi barrada pela proteção do próprio Claude Code (os sites recusam robô). **Caminho que funciona:** o Davi abre no celular e manda print, gravação de tela ou o link do projeto específico. Retestado depois: o servidor do Awwwards derruba a conexão vinda da nuvem (connection reset), então liberar host no ambiente não resolve. **Pra eu navegar sozinho:** Claude no computador do Davi (app Claude Desktop + extensão Claude in Chrome), usando o Chrome e a internet de casa dele. Títulos que apareceram na busca "restaurant website" do Behance e valem abrir: DIRTY BURGERS, OY BAR (Studio NinetyOne), Nona, Promeat, The Octopus (frutos do mar), SUCRER (confeitaria), Taste the story (jantar de cinema), Soumaki, NYVA.
- **Dados do cliente** que vêm do Instagram ou do iFood: o Davi manda print.

## Biblioteca oficial de referências (pedido do Davi, 12/12/2026, vale pra todo projeto)
Fontes prioritárias: Awwwards, Recent (ex-Godly), SiteInspire, CSS Design Awards, Codrops, GSAP Showcase, Three.js (exemplos e fórum), Spline, Poly Haven, Sketchfab, Behance, Dribbble, Mobbin, Land-book, One Page Love, Hoverstates. Também: Lapa Ninja, LottieFiles, React Three Fiber, Bruno Simon (experiência 3D), Scroll-driven Animations; docs técnicas: GSAP, Three.js, Lenis, MDN, Motion, web.dev.
Regras antes de programar: (1) segmento e público; (2) pelo menos 5 referências relevantes; (3) analisar o site original quando der, não só print (daqui muitos bloqueiam robô: ver acima; o caminho é busca na web + MotionSites/Profitize/Originkit/React Bits + print do Davi); (4) olhar animação, transição, tipografia, composição, luz, profundidade e interação; (5) achar tutorial/doc pra cada efeito; (6) dizer o que se adapta. **Apresentar a análise das referências e as técnicas ao Davi antes de programar.** Nada de hero/cards/botões sempre iguais: cada projeto com identidade própria.

### Automotivo (12/12/2026, projeto 911 · Edições)
- **Black Badge Wraith (Dribbble, vídeo do Davi):** tela dividida, estúdio branco com o carro + painel azul-marinho com traço vermelho, título fino espaçado, contador 01/06, "Discover models" em aba vertical, "Watch video" em miniatura. Virou o topo do 911 · Edições.
- **Awwwards:** Porsche Motorsport Hub (AKQA, menção honrosa 08/2026) e WebGL Porsche (Damn Good Brands); Porsche Panamera. Webflow: "Porsche by Joao" (3D na rolagem com GSAP + Three.js). Contra: 911 GT3 RS com rolagem cinematográfica. Vistos pela busca (o Awwwards derruba a conexão daqui).
- **Codrops:** cenas 3D guiadas pela rolagem (GSAP), galeria por caminho de câmera do Blender; fórum do Three.js: configuradores de carro.
- **MotionSites car-configurator** (grátis, lido) e **Profitize Classe G / Rastro** (automotivo).

1. **Palavra gigante como imagem.** O nome ou uma palavra ocupa a largura toda, e o produto recortado fica na frente, cobrindo parte das letras.
   - Exemplos: Poilâne (padaria), Golden Crust (padaria), "IS BACK" da Quick (hamburgueria), Mello (pizzaria), NAILS (manicure), SNAPCUT (barbearia), Barkly (pet shop), Fight Club (academia).
   - É o WOW de abertura mais comum e mais forte.
2. **Produto recortado, sem fundo**, flutuando com sombra suave. Ex.: croissants da Poilâne, cookies do PICS.
3. **Uma cor saturada dominando a página inteira.** Ex.: vermelho na Norm's Pizza, amarelo no Drip Riot, azul no Radiant e no Harbor, verde no Ravo Kafe. Nada de fundo branco com um botão colorido.
4. **Faixa correndo (marquee)**, às vezes inclinada, com produtos ou palavras. Ex.: Ravo Kafe (até "pão de queijo" na faixa), Marco's Gym, SNAPCUT, Sushi Bowl.
5. **Selos e adesivos** girando ou colados tortos ("crunchy", "tasty", "since 19xx"). Ex.: Golden Crust, ApexFit, Plumy.
6. **Desenho por cima de foto real:** mãos de desenho animado segurando o produto, rabiscos, setas. Ex.: PICS (cookies), Burger & Beyond.
7. **A marca em coisa física:** embalagem, sacola, copo, carrinho na rua. Ex.: Harbor, Chompo, Chik, SOGO, Dal Vento.
   - Quando o cliente tem embalagem ou fachada bonita, isso é o melhor hero que existe.
8. **Bordas com forma:** ondulada, picotada, recorte de selo. Ex.: Golden Crust (borda ondulada), BakeJoy (foto com borda de selo).
9. **Salão e beleza:** serifa alta + itálico misturado + **foto pequena dentro da frase do título**. Ex.: Luma ("the [foto] care you deserve"), Radiant, CHARME.
10. **Interação que é o próprio cardápio:**
    - Pizza House: um "dial" pra escolher a pizza e o tamanho que vira pedido.
    - Barbr: os cortes de cabelo em círculos coloridos pra escolher.
    - Canada Meat Group: catálogo de cortes de carne.

## Destaques por nicho
- **Padaria:**
  - Poilâne: marca gigante em serifa + croissants recortados no branco.
  - Crumbs (Praga): "Still warm." gigante + hora que saiu do forno.
  - Golden Crust: tipo condensado laranja atrás do doce, borda ondulada.
  - PICS: palavra repetida 3x + mãos de desenho.
  - Plumy: texto girando em volta do pão, fundo listrado.
- **Pizzaria:**
  - Norm's: objetos retrô sobre toalha xadrez vermelha.
  - Pizza House: dial que leva ao pedido.
  - Crazy Pizza: fatias no fundo de lousa preta.
  - Mello: queijo puxando + letra gigante.
  - &Pizza: colagem de cartaz.
- **Hamburgueria:**
  - Quick: "IS BACK" repetido com o burger no meio.
  - Smoky Cheesy: o lanche atravessa o título.
  - Chompo: produto em azulejo vermelho com embalagem da marca.
  - Chik: caixinha preta na mão.
- **Cafeteria:**
  - Drip Riot: amarelo + condensado preto gigante.
  - Ravo Kafe: verde, selo e marquee de produtos.
  - Martin: nome em script enorme sobre a foto da xícara.
  - TARAQ: estilo de revista.
- **Sorveteria:**
  - SOGO: copos repetidos formando padrão.
  - EISLAB: textura do próprio sorvete no fundo + título azul condensado.
  - Amanda's Churn: logo script sobre foto azul.
  - Lumé: pote contra o céu.
  - Leo: casquinhas sobre padrão ondulado.
- **Salão:**
  - Radiant: azul royal + itálico + colagem.
  - CHARME: serifa enorme sobre rosto.
  - Luma: foto dentro do título.
  - Bubbles: letra só de contorno.
- **Manicure:**
  - Serene Luxe: "NAILS" gigante atrás da modelo, vinho escuro.
  - NAIL ROOM: escolher serviço e horário em cards.
  - Floranta: verde escuro, nada de rosa clichê.
- **Barbearia:**
  - Pente Fino (Profitize): cadeira 3D sob canhão de luz, ferramenta por serviço seguindo o mouse; virou a base da Tribunal (10/12/2026).
  - Ficha policial (mugshot): régua de altura + placa no peito; virou o "Retrato falado" da Tribunal.
  - SNAPCUT: laranja + título atrás do barbeiro + faixa correndo.
  - BRAVE: tesoura dentro do logo.
  - Barbr: escolha o corte em círculos coloridos (foge do preto e dourado).
- **Floricultura:**
  - "Flowers for your feelings": flores saindo da moldura.
  - FLORA: papel de embrulho como fundo.
  - FLORM: preto e branco com uma letra em itálico.
  - Peaches: título com textura.
- **Pet shop:**
  - Barkly: cachorro saindo da moldura sobre título gigante.
  - Zoony: os "O" viram olhos.
  - Pupp's: cachorro real na frente do notebook, fundo laranja.
- **Academia:**
  - Fight Club: condensado gigante.
  - Marco's: faixa inclinada.
  - ApexFit: selo girando "get started".
- **Construção:**
  - Pruda: azul e amarelo de loja de ferramentas.
  - Profix: ferramentas sobre azul.
  - Arka: ferragens em fundo escuro.
  - O nicho mais fraco de referência: espaço aberto pra GuDev se destacar (o demo Prumo já vai nessa linha).
- **Açougue:**
  - Canada Meat Group: catálogo de cortes.
  - Fresh Meat Market: peça de carne recortada sobre vermelho.
  - El Salchichero: selo vintage + ícones de bicho.
  - Corte Maestro: azulejo + vermelho.
- **Sushi:**
  - Baransu: letras japonesas montadas com ingredientes.
  - Kokoro: fachada azul com logo de nó.
  - Nigiri Perfected: hashi segurando o sushi atravessando a tela.
  - Sushi Bowl: verde-limão + marquee.
- **Doceria:** BakeJoy (fotos com borda de selo). O resto é quase tudo template rosa genérico.

## O que é template e a gente evita
- Hero "Delicious [produto]" com a foto na direita e botão laranja. Aparece em quase todo nicho.
- Barbearia preta e dourada com barbudo sério. É tudo igual.
- Doceria e manicure rosa-claro com fonte script fininha.
- Fileira de cards idênticos com "Our Specialties".
- Números de prova social inventados ("98%", "20k+", "15 anos"). A gente nunca inventa.
- Notebook e celular de mockup como hero (isso é apresentação de portfólio, não site).
- Foto de banco de "chef sorrindo de braço cruzado".

## Ideias de WOW novas (ainda não usadas pela GuDev)
- **Vidro que sai da frente** (com `efeitos/vidro-fosco-refracao.html`): a foto do comércio começa atrás de vidro canelado/fosco e a rolagem "limpa" o vidro (relevo de 1,3 até 0). Box de banheiro (vidraçaria/marmoraria), vitrine na chuva (padrão gota), bar à noite. O dedo inclina o vidro.
- **Palavra gigante + produto recortado na frente com parallax:** na rolagem, as letras andam devagar e o produto anda mais rápido.
  - Pro Chersoni já usamos a pizza dentro do "O". Esta é outra composição.
- **Foto pequena dentro do título** que cresce até virar a tela inteira na rolagem (salão, estética).
- **Faixa correndo com os produtos reais** que para quando o dedo encosta e vira link pro WhatsApp.
- **Açougue: o boi desenhado e clicável.** Toca na parte e aparecem o corte, o preço por kg e "pedir pelo WhatsApp".
- **Pizzaria: dial do meio a meio.** Gira um sabor de cada lado e o pedido sai montado. É diferente da roda com rolagem do Chersoni.
- **Barbearia: escolha o corte** em círculos com foto real dos cortes do próprio barbeiro, que já marcam o horário.
- **Pet shop: o bicho do cliente "sai" da moldura** da foto ao passar o mouse ou rolar.
- **Floricultura: o buquê se monta** flor por flor (a pessoa escolhe) e vai pro WhatsApp com o preço.
- **Sushi: o nome do restaurante montado com as peças** (salmão, arroz, nori) caindo no lugar.
- **Selo giratório da marca** com o ano de fundação ou o slogan real. Fica como detalhe, não como WOW.

## Referências de motion que o Davi mandou (Pinterest, 10/11/2026)
Gravações de tela, analisadas quadro a quadro com ffmpeg.
- **"Rolex Luxury Branding" (Burzaev Studio):** vídeo editorial de marca em fundo cinza-claro com névoa.
  - Tipografia mista: itálico serifado fino + caixa alta serifada na cor da marca ("watch how / ROLEX / became one of / THE MOST ICONIC").
  - Palavras entram uma por vez, saindo do desfoque. Uma grade de pontinhos fica atrás do nome.
  - Produto (relógio) entra girando com motion blur. Uma faixa diagonal varre a tela. Coroas grandes e desfocadas em primeiro plano. Notas de dinheiro voam com blur e fazem a transição.
  - **Na web dá:** texto palavra por palavra com blur→nítido, produto entrando com rotação, faixa diagonal (clip-path/transform), objetos passando com blur. Precisa de **foto recortada (PNG sem fundo)** do produto pra ficar bom. Usar blur com moderação no celular (só em 2 ou 3 elementos).
  - Serve pra: abertura de marca premium, Reels da GuDev, comércio com produto icônico.
- **"Shape Blend" do Spline (fluido):** bolhas de líquido azul neon (metaballs) que se juntam, se separam e seguem o cursor.
  - **Na web dá**, sem o Spline (o runtime dele pesa ~1 MB+): shader WebGL 2D de metaballs, leve, com plano B em canvas. Segue o dedo no celular.
  - Serve pra: açaí/sorvete/milkshake (líquido na cor do produto), bebidas, estética. Fundo de hero ou "toque e mexa" numa seção.

## PSP Production (Awwwards, gravado pelo Davi em 20/11/2026)
Produtora de filmes (productionportugal.com). Fundo rosa-pink saturado, texto menta, grotesca pesada em caixa alta + serifada itálica. Demo das técnicas: `demos/psp-tecnicas/` (README) e `demos/psp-tecnicas-arquivo-unico.html`.
- **Manifesto que vira janela:** o parágrafo cresce na rolagem até as letras virarem buracos e mostrarem o vídeo atrás. Na demo: palavra recortada (SVG mask) e zoom pela haste do T. Serve pra: oficina, estética automotiva, academia, qualquer um com vídeo bom do lugar.
- **Tarjas pretas** sobre as palavras da manchete que somem uma a uma ("documento censurado"). Leve, só CSS. Serve pra: barbearia, tatuagem, oficina, abertura de marca.
- **Transição em blocos em escada** (quadrados que enchem a tela e esvaziam). Serve pra trocar de seção ou de página.
- **Parede curva de logos** ("Marcas com as quais trabalhamos") num cilindro 3D. Pra comércio: marcas atendidas (oficina de moto: Honda, Yamaha…; Fusca Itamar; Andrade: marcas de aço), produtos ou serviços. Logo de marca só se for verdade que o cliente trabalha com ela.
- **404 "sem sinal":** número em serifa com separação RGB, grade de pontos que incha no dedo e blocos de pixel. A grade que incha a gente já tem na Retícula; a 404 com glitch vale pra qualquer site.
- **Lista de trabalhos sobre vídeo** com barras horizontais que crescem por item, e "Voltar / Próximo".
- **"Toque para ativar a câmera"** no topo (usa a câmera do visitante). Não usar em comércio: pede permissão e assusta.

## Música, artista e banda (10/12/2026, fan site da Daniela)
- **Profitize, o que serve pra artista:** *Bounce* (escola de dança: pessoa no centro com cartões em órbita, "festivais, line-up"), *Kromo* (nome gigante atrás do retrato + assinatura; "músicos com marca pessoal"), *Lusco* (vídeo atrás da página por furos; estúdios de música e palco), *Sinal* (1-bit, "marcas de música e eventos").
- **React Bits, o que serve pra artista:** TextPressure (nome que reage ao grave), ScrollStack (história em capítulos), ChromaGrid (foto em P&B, cor no dedo), ClickSpark (aqui como pétalas), VoicePill (barras de equalizador), FlyingPosters/CircularGallery (discografia ou turnê).
- **Edit do TikTok como interação:** onda neon no meio, cortes na batida, P&B → cor. Virou o jogo "Faça o seu edit" (toque no ritmo e cada toque corta a foto).
- **Padrão de música pra web:** medir bpm e fase no áudio (fluxo espectral do grave + grade do padrão rítmico), tocar com Web Audio a partir do base64 (`decodeAudioData`, sem fetch) e usar `AnalyserNode` pra grave e onda. Código em `sites/katseye-daniela/index.html`.

## Hamburgueria com gesto (10/12/2026, Drive Burguer v2)
- **Profitize Brasa:** o nome é esmagado na chapa (smash) com faísca e gordura, manifesto que acende letra por letra, faixa duotone em paralelogramos, FAQ com comentário irônico, "TÁ COM FOME DE [logo]?" no fim. Serve pra qualquer hamburgueria/espetinho/churrasco.
- **Profitize Rastro:** cartaz noturno de uma cor só; loader de conta-giros ligado ao carregamento real com limitador; agulha ancorada nos fatos da rolagem; rota que se desenha com ponto brilhando; fecho vermelho que sobe por cima. Serve pra oficina, moto, auto, delivery.
- **Profitize Capiá:** painel por categoria com borda de papel rasgado, ingredientes flutuando em volta do prato, abas em forma de pão, troca em cascata. Serve pra qualquer cardápio.
- **React Bits ClickSpark e CurvedLoop:** faísca em todo toque; texto em curva arrastável no rodapé.

## Arquitetura e interiores de alto padrão (10/12/2026, Atelier NØR)
- **Norm Architects** (normcph.com): muito vazio, foto grande com luz natural lateral, tipografia pequena e precisa, materiais como protagonistas. Princípio: a foto respira, o texto não disputa.
- **Studio MK27** (studiomk27.com.br): índice de projetos em lista (nome, local, ano) e não em grade de cards; páginas de projeto com ficha técnica seca. Princípio: a lista é o portfólio.
- **Aesop**: tom de voz literário, serifa clássica ao lado de sans neutra, papel quente, nada de ícone decorativo. Princípio: a marca fala como um livro.
- **Apple** (páginas de produto): uma ideia por tela, rolagem presa que conta um processo passo a passo. Princípio: rolagem como narrativa.
- Godly e Awwwards (categoria arquitetura): cursor como instrumento (cota, régua), transição FLIP da miniatura para a página, galeria com distorção sutil, grão de papel.
- Os sites acima dão 403 daqui: o estudo foi pelo que se sabe deles e pelas prévias do Profitize (Maison, Margem, Solua, Aster).
- **Fotos de arquitetura real com licença livre:** Wikimedia Commons (Ando, Zumthor, salas de chá japonesas). Sempre com crédito e como ilustração quando a marca é fictícia.

## "3D websites" de Reels (10/12/2026, 2 vídeos que o Davi mandou: MotionSites "Pour the gold" e @textura.eu "Build beyond all limits")
- **O segredo não é código, é o asset.** O "3D" das duas é **vídeo de IA** (Veo/Kling/Flow): ouro derretendo no cadinho, anel caindo no copo, orbe roxo, estrela cromada. A página só **passa o vídeo pela rolagem** (sequência de quadros num canvas, scrub) e põe tipografia editorial grande por cima (serifada no ouro, grotesca fina no roxo). Fundo liso (marfim / preto-roxo), quase nada de UI.
- Estrutura das duas: hero com objeto-herói central → capítulos numerados (01, 03, 06) em que o vídeo continua → vitrine de produto limpa no fim. Textura também usa nuvem de partículas e cartões 3D girando.
- **Receita GuDev:** 1 objeto-herói do cliente (o burger, o pote, a peça) → o Davi gera 2–3 clipes no Google Flow com **fundo liso da cor da página, câmera travada, 1 movimento contínuo** (primeiro quadro = foto real do produto) → aqui viram quadros WebP (~40–80 por clipe, 540–720 px) → canvas com scrub e mistura entre quadros (já na lição do `05`, zoom do carro) → texto grande entra entre os quadros. Pesa ~0,5–1 MB por clipe, cabe no arquivo único.
- Regra: o vídeo de IA mostra **o produto real do cliente** (I2V a partir da foto dele), nunca um produto inventado.

## Produto de áudio/tecnologia premium (11/12/2026, ORBIT AUDIO)
- **Apple (páginas de AirPods Max):** produto como herói, texto mínimo, câmera muda com a rolagem. Virou: o fone 3D fixo que muda de pose por seção.
- **Bang & Olufsen:** materiais como argumento (alumínio, couro). Virou: seção de materiais em stills do macro e a vista explodida nomeando cada material.
- **Nothing:** luz pontual como identidade. Virou: o azul só no anel de luz, no cursor e nos estados ativos.
- **Bruno Simon / Locomotive:** 3D que se mexe com a mão; composição editorial com rolagem. Virou: arrastar com inércia + títulos enormes com o objeto por cima.
- **Profitize Tecla** (só a ficha, sem cópia): produto 3D atrás da página, carregamento com planta técnica, vista explodida, nav em pílula.
- **Vídeo @o.yagorocha "10 efeitos de site que a IA só faz se você PEDIR" (11/12/2026):** foto de partículas, planta que vira casa, página que cai, relógio explodido que remonta, galeria gelatina, estrada na página (deserto "Siroco · Chegada · 1.400 km"), giro de sabor, túnel de fotos, galeria em espiral, portal na letra ("MIN" → paisagem). Virou o padrão "site de 10 mil" no `03`. Usados no ORBIT 2.0: 1, 3, 4, 5, 7, 8, 10.


## Referências ao vivo: Awwwards, out a dez/2026 (pesquisa de 11/12/2026, masterclass)
Lista tirada da página "Sites of the Day" e da categoria Food & Drink do Awwwards, mais a página de cada projeto. **Tecnologia, paleta e "elementos" são os que o próprio Awwwards lista** (o júri e o estúdio declaram); não inventei biblioteca. **Limite:** os sites ao vivo não abrem daqui (a rede do ambiente bloqueia cada domínio; só `awwwards.com` abre pelo WebFetch), então mouse e rolagem não foram testados por mim. Coluna "como reproduzir" é a minha proposta técnica, não o código deles. Pra navegar de verdade: o Davi abre no celular e manda gravação de tela, ou libera o domínio no ambiente.

| Projeto (data) | URL | Nicho | Tecnologia declarada | Paleta declarada | O que tem de especial (elementos premiados) | Como reproduzir na GuDev |
|---|---|---|---|---|---|---|
| Delta Cafés (SOTD 13/11) | deltacafes.com/en | Café (marca, 60 anos) | Vue.js, Sanity, **Blender** | #35221A | Storytelling do grão à xícara, foto/vídeo, 404 própria; nota de animação 8,2 | Cena 3D renderizada no Blender vira vídeo/sequência; storytelling preso (receita da CURVA) |
| Dialed Coffee (Honorable 15/11) | dialedcoffee.com | Café e-commerce | Three.js, WebGL, Webflow | #c10017, #fcfcfc | Slider de produto em WebGL, transição de produto, **água derramando**, easter egg de desconto | Slider: troca de textura num plano WebGL com deslocamento; água: shader de fluido (`efeitos/fumaca-fluido-gpu.html` adaptado) |
| Agrumea Farm (SOTD 05/11) | agrumeafarm.it/en | Fazenda/alimento (Sicília) | GSAP, Three.js, Nuxt, Lenis | #762530, #E94E1B | Hero na rolagem, loading, página de produto, miniaturas | Hero 3D + Lenis só no PC; página de produto por hash |
| Thunderbuns (Honorable 12/11) | thunder-buns.com | Hamburgueria (rede, 135 lojas) | Astro, GSAP, Sanity | #12220f, #cfea3d | Loader temático, mapa de lojas, **troféu 3D na rolagem** | Selo/troféu 3D girando na rolagem (Three.js leve) pra prêmio real do cliente |
| Casa Momo (SOTD 02/12) | casamomo.at | Hospedagem/apartamentos | Framer, Figma | #0E1201, #FFF0CA | Minimalismo quente, parallax, tipografia; nota de usabilidade 7,55 (a mais alta da lista) | Prova de que **calma ganha**: 2 cores, foto grande, parallax CSS |
| PDA Architecture (SOTD 05/12) | pda.archi/en | Arquitetura (reforma de prédios) | Sanity, After Effects, Figma | #161616, #ECEAE5 | Galeria, texto bem escrito ("copy design"), limpo | Índice de obras + `lista-com-foto` + `revela-imagem` |
| SANTAL (SOTD 15/11) | santalarch.com | Arquitetura de luxo | WebGL, GSAP, Blender | #F0F0F0, #0F0F0F | Rolagem infinita, storytelling, 3D; animação 8,6 | Atelier NØR já cobre (corredor WebGL, maquete cortada) |
| Spyker Cars (SOTD 30/10) | spykercars.com | Automotivo de luxo | 3D, WebGL, GSAP | #000, #FFF | **"Um dia com o carro"** (manhã, serra, noite) com troca de hora na rolagem; boutique; agendar visita | Já temos Poente (17:40→21:10); o novo é amarrar a narrativa ao dono: "um dia com o seu carro" |
| Forge Automotive (SOTD 25/10) | forgeautomotive.co.uk | Oficina premium (carroceria, rodas, PPF) | WebGL, GSAP, Next.js | #0C0C0C, #410306 | Luz pontual com 3D falso no rodapé, **menu com clip-path**, introdução por scrub, **404 com fumaça de escapamento em WebGL** | 404 com fumaça (`efeitos/fumaca-fluido-gpu.html`) pra oficina/estética; menu em círculo (biblioteca) |
| ESR Bespoke (SOTD 23/10) | esrbespoke.au | Funilaria de luxo | Sanity, After Effects | #000, #fff | Foto grande de fundo, navegação, marcas credenciadas | Oficina séria: foto grande + credenciais reais (sem efeito pesado) |
| Monument (SOTD 10/12) | monument.tv | Produtora de TV | WordPress, GSAP | #F85E34, #760000 | Tipografia experimental, colorido | Mostra que WordPress + GSAP ganha: o design faz o prêmio, não a stack |
| premotio (SOTD 07/12) | premotio.com | SaaS de motion | GSAP, Three.js, Nuxt | #F5F5F7, #1D1D1F | Nota de animação **9,2** (a maior da lista): loading, galeria, interação de mouse, página de preço | Referência de acabamento de microinteração |
| Monet 100 (SOTD 06/12) | 100yearsmonet.com | Cultura/arte | WebGL, GSAP, Three.js | #FBF4E6, #1C2440 | "Andar sobre a água" pelas pinturas até a sala das Ninfeias | Câmera atravessando quadros (técnica do corredor do NØR) |
| Huxley Saga (SOTD 26/11) | huxleysaga.com | Ficção/entretenimento | WebGL, GSAP, Vue | #000, #FFF | Abertura em sequência de título, cards de produto em vídeo, linha do tempo, rodapé que se revela | Rodapé que se revela (sticky por baixo do conteúdo) |
| Night Drive (SOTD 21/11) | threejspunk.com | Jogo de corrida no navegador | Three.js, WebGL (WebGPU), GSAP | #B555C6, #3F46DC | Jogo completo com chuva, física, garagem | Teto do que Three.js faz hoje; pra cliente, só pedaços (chuva, garagem) |
| Cyera AI Guardian (SOTD 11/11) | secure-the-unknown.cyera.com | Segurança de dados (B2B) | WebGL (Active Theory) | #441363, #6D2D93 | Microsite de minijogos explicando o produto | "Explicar jogando" funciona até em B2B sério |
| Sweet Tape (SOTD 17/11) | sweet-tape.com | Produto (fita adesiva) | WebGL, GSAP, Figma | #B6FE00, #0D470C | **Fita 3D**, rolagem horizontal, menu que desce, rodapé interativo | Produto banal virando objeto 3D com personalidade |
| Two26 Studio, Garcy Studio, Kiss Branding, Griflan Labs (nov/dez) | two26.studio, garcy.studio, kissbranding.co.uk, labs.griflan.com | Estúdios | (ver página) | — | Portfólios de estúdio | Referência pro site da própria GuDev |

### Padrões que se repetem (o que isso ensina)
1. **Duas cores.** Quase toda paleta declarada tem 2 cores (uma escura, uma clara ou um acento forte). Cor vem da marca, nunca de gradiente genérico.
2. **GSAP está em quase tudo**, com Three.js/WebGL nos que ganham nota alta de animação. O framework varia (Vue, Nuxt, Next, Astro, Framer, Webflow, até WordPress): **a stack não ganha prêmio, a direção ganha.** Pra GuDev (site de comércio, HTML único) isso confirma GSAP + Three.js só quando a cena pede.
3. **CMS (Sanity) nos sites de marca grande.** Pra cliente local não faz sentido; o bloco `DADOS · TROQUE AQUI` cumpre o papel.
4. **Blender + After Effects** aparecem como ferramenta de imagem: 3D renderizado vira vídeo/sequência, mais leve que cena ao vivo.
5. **Narrativa com tempo** (Spyker: um dia; Delta: do grão à xícara; Monet: atravessar os quadros). O site conta um processo com começo, meio e fim. Foi o que a CURVA aplicou (a torra em 12 minutos).
6. **404 caprichada** aparece como elemento premiado em 3 sites (Delta, Forge, Thunderbuns): já é item 1 do nosso checklist, agora com motivo.
7. **Usabilidade alta e calma ganham juntas** (Casa Momo teve a maior nota de usabilidade com o site mais quieto).

### Fontes que funcionam daqui (11/12/2026)
- `awwwards.com` abre pelo WebFetch (lista do dia, categoria, página de cada site com tecnologia, paleta e nota). **É o melhor caminho pra pesquisa daqui.**
- Os sites premiados, `tympanus.net` (Codrops) e `utsubo.com` não abrem (bloqueio de rede do ambiente). Liberar o domínio no ambiente se precisar navegar.

## MotionSites, biblioteca inteira (11/12/2026)
Conector ligado; 767 designs lidos pelo `find_designs`. Curadoria por nicho, regras e o que cada prompt ensina: `16-REFERENCIA-MOTIONSITES.md`. Os 4 grátis estudados a fundo:
- **Hot Sauce:** um frasco de vidro de verdade fica preso no meio, a página inteira é desenhada em WebGL atrás dele e ele refrata; letreiro troca com uma onda líquida em S.
- **Cold Brew Can Slider:** troca de produto que sai acelerando com rastro e entra freando; lata voa em arco até o carrinho.
- **Pancake Café:** história presa na tela com 3 clipes de IA tocados pela rolagem (quadro a quadro, com mistura entre quadros), a calda tinge a panqueca com uma mancha que cresce, as camadas apagam as outras no toque.
- **Soda Bottles:** garrafas 3D num carrossel arremessável; o rótulo de trás acende linha por linha enquanto o título se decifra.
Virou: `gudev/aprendizados/motionsites-lab/` (laboratório com a King Lanches).

## Cafeteria: vídeo do @devppe (11/12/2026, Pingado)
TikTok "Como vender sites para cafeterias": landing **BODRIN** do Pinterest (fundo chocolate, título pêssego grosso, copos com coroa de respingo, botões em pílula ciano, cards Cappuccino/Latte/Mocha com preço, "A BODRIN é isso" com 4 diferenciais numerados em volta de um copo, CTA "Descubra qual café combina com você"). Virou `sites/pingado` (hierarquia e paleta da referência, conteúdo e efeitos nossos).

## Loja de roupa / vitrine com pinos (11/12/2026, HorizonX "Meridian Runway")
Template pago da HorizonX que o Davi mandou em zip (licença **pessoal, não comercial**; nunca no repo, que é público). Seis looks numa roda sobre palco cinza-ardósia com grade fina e marcas de corte, modelo do meio em foco e os outros desfocados atrás, pinos quadrados numerados em cada peça, câmera que aproxima ~2,3x na peça tocada, painel "In this look" com tamanho, preço e "Complete the look" com 10% de desconto, sacola. Etiquetas em mono e caixinha de "dados" que muda com o look. Recriado do zero como `gudev/efeitos/vitrine-de-pinos/` (demo de hamburgueria). Pra loja de roupa de verdade: precisa de fotos de corpo inteiro com fundo liso (o cliente tira ou a gente recorta).


## Cerâmica / ateliê de artesanato (12/12/2026, Oleira)
- **Ōmbia Studio** (Awwwards SOTD, cerâmica escultural em Los Angeles), **Con.Creta Ceramics** (Awwwards, indicado 03/11/2026, WordPress sob medida a partir do logo), **CaiYawen Ceramics** (Framer, menção honrosa), **Big Sur** (coleção de cerâmica): só a ficha do Awwwards, os sites não abrem daqui.
- MotionSites: `pottery-spiral` (grátis, lido), `ceramics-portfolio` e `ceramics-shop` (grátis, não lidos), `pottery-studio` (premium).
- Profitize: nenhuma landing de cerâmica; as que servem pela estrutura são **Nook** (objeto 3D por seção), **Vulto** (peça 3D girando presa à rolagem) e **Veio** (ateliê claro, filme preso).
- Poly Haven: `ceramic_vase_01..04`, `antique_ceramic_vase_01`, `ceramic_pot`, `jug_01` (CC0). Os brancos (01, 02, 04) funcionam como biscoito pra esmaltar em shader; HDRIs `artist_workshop` e `art_studio` servem de ateliê.

## Sorveteria (13/12/2026, Sabor da Cor)
- MotionSites **Gelatolab** (grátis, lido): roda de sabores com produto no centro, nome gigante e fundo que troca de cor. Números: quadro 1440×900, R 430, item grande 470 / pequeno 292, parado 1400 ms + giro 500 ms cubic-bezier(.42,0,.58,1).
- Profitize **Scoopie**, **Purpa** e **Cherry** (só vistos): capítulo por sabor com fundo da cor do produto.
- Ideia de nicho que funcionou: em sorvete de fruta, **a cor é a prova** (fruta → paleta em partículas, rótulo que risca aditivo).


## Áudio / fones pelo Pinterest (13/12/2026, 1ª busca no Pinterest; estudo ORBIT · referências)
Busca "music audio headphones website design landing page" (40 pins). As 8 escolhidas e o que vale de cada uma (imagens delas **nunca** no site):
- **Audix:** fundo preto, título serifado centralizado, fone saindo de baixo da tela.
- **Fynite Echo:** nome da marca gigante vazado atrás do produto + linhas finas apontando peças (callouts).
- **OCRA:** quase vazio, "Pure sound. No distractions.", fone cortado na borda. O mais "caro".
- **Marshall:** a página inteira no tom do material (couro marrom).
- **Volt:** grade editorial com números enormes (40h, −35 dB) e legenda curta.
- **AirPods Max:** cinza claro, texto fantasma gigante, blocos produto/pessoa.
- **Apple cards (animação):** trocar a cor troca fone e fundo juntos. Melhor ideia de movimento da busca.
- **Soniqo:** rosto + fone, rosa/preto. Descartada (neon briga com couro; sem foto de pessoa).
Lição: a maioria dos pins é print parado de Dribbble/Behance; pra movimento, buscar com "animation"/"motion" no termo.

## Vídeo de IA amarrado à rolagem, 10 estilos (14/12/2026, Reels do @rashad.ashur mandado pelo Davi)
"10 3D Website Styles": Flame Assembly (burger que se monta com chamas), Liquid Glass, Clay World, Paper-Cut Depth, Cinematic Journey, Architectural Assembly (casa que se constrói), X-Ray Reveal (fone fica transparente com rótulos), Particle Formation (pó de ouro vira frasco), Macro Luxury (safira), Living Print (estampa que ganha vida). **Todos são a mesma técnica** (vídeo de IA quadro inicial → final rodando pela rolagem, receita do Pingado) com texto trocando por capítulo e, no X-Ray, um painel de cor que varre junto. Análise, nicho de cada um e ordem de prioridade em `gudev/aprendizados/10-estilos-3d-rashad.md`. Prompts dele fora do repo.

## TikTok: vídeos de site com animação (15/12/2026, busca pelo conector HasData)
Só descrição, números e link (o vídeo não abre daqui; capa e transcrição sim). Nenhum assistido ainda.
- @webloved "Claude + 3D animation" (965 mil plays): plano de animação cinematográfica na rolagem pedido ao Claude. https://www.tiktok.com/@webloved/video/7636095739738737952
- @webloved, desmonte de um site real (646 mil): GSAP + Shopify headless, produto flutuando. https://www.tiktok.com/@webloved/video/7653149652379897110
- @webforge6, fluxo "site 3D preso à rolagem" (271 mil): animação do produto gerada por IA → sequência de quadros. https://www.tiktok.com/@webforge6/video/7673176970087173408
- @webforge6, site Pear (12 mil): sequência de imagens controlada pela rolagem (= receita do Pingado). https://www.tiktok.com/@webforge6/video/7674668344519249184
- @steve8708, rolagem 3D estilo Apple com GSAP + Veo 3 (245 mil, 4:41). https://www.tiktok.com/@steve8708/video/7556420018041343287
- @wearebrand.io "Crazy website animation" (785 mil). https://www.tiktok.com/@wearebrand.io/video/7647153776352120097
- @vixcee.design, hotel de luxo com rolagem animada (11 mil). https://www.tiktok.com/@vixcee.design/video/7686105755031784724
- @originaldr.c, site animado de restaurante (28 mil). https://www.tiktok.com/@originaldr.c/video/7681348875617062176
- @settigation, skincare com problema → solução animado (14 mil). https://www.tiktok.com/@settigation/video/7702211966592486676
- @charles.unemployed, nomes dos efeitos de rolagem (IB: Shohei Ohtaki). https://www.tiktok.com/@charles.unemployed/video/7715897304170941702
- PT: @ph_paivads, animação com código escrito pelo Claude (171 mil). https://www.tiktok.com/@ph_paivads/video/7704421841926065416 · @sujeitoprogramador, skills pra sites animados. https://www.tiktok.com/@sujeitoprogramador/video/7712919956509166869

## Suco/bebida engarrafada (15/12/2026, PRENSA)
- Formato viral do TikTok (lista acima) + estilos 01/08 do @rashad.ashur → sequência presa feita no Blender.
- Profitize **Pomo** (sucos: fila de garrafas que gira) e **Taboa** (cachaça: garrafa no centro, fundo/líquido/rótulo trocam por versão; virou a vitrine de sabores). Só olhados, sem cópia.
- MotionSites **Blendy** (smoothie-slider): números da cortina e do parallax por camada. Também achados: Juno (chá gelado proteico), Sunbrew (kombucha), Mint Tin (grátis).

## Estúdio/agência digital premium (15/12/2026, GuDev Digital Experience 2.0)
- CSS Design Awards (site do dia 14/12: **The Fold**, OFF+BRAND, jornal editorial em 3D). Vistos ao vivo: **latentelight.com** (escultura escura com luz quente, "Editor's Note" em serifa itálica, hora no canto: a direção mais próxima do "Dev" itálico), **unanim.studio** (marca gigante, painéis de info pequenos no canto: virou o `.heroi-info`), **viziom.si** (robô 3D no centro, escuro, acento vermelho), **emblematica.agency** (personagens 3D em fundo claro). ardor.cloud bloqueado (Cloudflare).
- **One Page Love tem MCP grátis e sem chave** (`https://api.onepagelove.com/mcp`, ferramentas `search_inspiration` com filtros de cor/estilo/tecnologia e `search_sections`). Testado com color=dark, style=3d: premotio, wowww.art, mathiasadolfsson.dev, duocase.lol, Swash, congrue.ai. **Não está no `.mcp.json`** (pedir ok do Davi pra ligar).
- Pinterest (pasta "uyyy" do Davi): estátuas de mármore e asas cromadas. O gosto dele é clássico + cromo: virou o cromo do "Gu".
- MotionSites **Norro** (`curved-reel`, grátis): parede curva de vídeos; os números viraram o rolo dos trabalhos. `cast-and-render` (3D) não abriu ("Could not load this prompt").

## Joalheria / pedras (15/12/2026, FACETA)
- Profitize **Lavri** (pedra lapidada por um fio de luz na rolagem; feita com par de imagens, a FACETA fez em 3D) e **Corda** (vista explodida com rótulos). Sem gastar cópia (semana zerada até 16/12).
- MotionSites **Aperture** (`camera-shop`, grátis, prompt lido): suavização `1 − e^(−dt·11)`, curvas `.16,1,.3,1` e `.77,0,.18,1`, troca de título (sai −108% em 0,6 s, troca em 300 ms, entra +108%, 70 ms entre blocos), barra 84 → 70 px. Joias premium vistas só pela miniatura: Halvane (`diamond-journey`), Aurel (`gold-rings`).
- Originkit `originkit_sugerir.py joalheria`: **Single Clear Faceted** (gema por planos com refração por canal) e **Refract Gem** (perfil de lapidação girado, 3 índices). Recriados do zero no shader da FACETA.

## Cardápio impresso/PDF de açaí e lanchonete (16/12/2026, redesign do cardápio da Péçaí)
- **OAKBERRY** (oakberry.com, cardápio por país): 3 tamanhos com nome e volume; "monte o seu" separado das tigelas da casa. Virou: escada de copos + página "Monte seu açaí" antes dos gourmet.
- **Yang (2012), Int. J. Hospitality Management, rastreador de olho:** as pessoas leem o cardápio em sequência, como livro; não acharam "ponto doce". Virou: ordem das categorias = caminho do pedido, cabeçalho forte por página. (eurekalert.org/news-releases/829582)
- **Yang, Kimes e Sessarego (2009), Cornell:** formato de preço (com/sem símbolo); efeito pequeno e incerto. Virou: "R$" pequeno, número grande, sem linha pontilhada. Quando o cliente pede preço fácil de achar, clareza vence truque.
- **Açaí no delivery (The Best e lojas de Guarulhos no 99Food):** número fixo de complementos por copo + adicionais à parte. Virou: quantidade de complementos sempre no mesmo lugar em cada tamanho, adicionais em lista própria.
- **Guias 2025/26 (DesignRush, Creative Market, UpMenu):** uma letra forte e legível, categorias marcadas, identidade igual em todas as páginas.
- **Regra:** a identidade do cardápio sai da embalagem/fachada do cliente (no caso, o pote de 1 L "Sabor o ano inteiro").

## Devs gringos no Instagram/TikTok (16/12/2026, pesquisa pedida pelo Davi)
Estudo completo em `gudev/aprendizados/instagram-gringos-devs-2026-12-16.md`. **Seguir de perto:** @charles.unemployed (nomes de efeito + antes/depois + polimento; IB de Jakub Antalik, Shohei Ohtaki, Yasir Noori) e @webforge6 / @aiwebforge (desmonta sites premiados com prompt ruim × bom e números). **Não vale o tempo:** @lucaswebq (705 mil, mas os mais curtidos são papel de parede de PC), @frontendjoe (componente de painel), @coding.stella e coração em JS. Referência por área (@yatesvids): Apple animação, Duolingo onboarding, Linear UI, Pentagram tipografia, Muji minimalismo, Airbnb filtros, Aesop direção de arte, Stripe landing, Framer microinteração.

## Design estático dos premiados, pelo Instagram (16/12/2026)
Estudo em `gudev/aprendizados/design-instagram-2026-12-16.md` (só visual, sem animação). Fontes boas no Instagram: **@awwwards** (Site do Dia em capturas), **@siteinspire** (1ª dobra), @webflow (5 pares de fonte: Archivo+Inter, **Cormorant+Roboto pro restaurante**, IBM Plex Mono+Libre Franklin, Roboto+Roboto Condensed, Lora+Oxygen), @framer (tendências: portfólio ousado, textura, scrapbook), @pentagramdesign (marca). Sites-modelo por nicho: **La Revoltosa** (bar: creme + vermelho, gravura em 1 cor), **Sqirl** (restaurante: parágrafo em serifa como topo), **Kononenko** (arquitetura: nome vertical gigante, foto sem moldura), **Indigo Laboratory** (joia: rótulo mono sobre foto), **Alethia** (cartão branco sobre foto aérea), **Boc Studio** (1 cor + nome).

## Estúdio de tatuagem (16/12/2026, MÃO FIRME)
- **Flash tradicional antigo (SAAM, CC0):** 6 folhas c. 1900–1940 (dama, andorinha, rosa, adaga, cartas, coração, navio, âncora, caveira, borboleta). A fonte de ilustração real pra tatuagem, barbearia old school, bar e marca de roupa.
- **Profitize Pente Fino** (barbearia, já nosso): ferramenta seguindo o mouse em mola no cardápio de serviços + gaveta de agendamento em passos. Serve igual pra estilos de tatuagem.
- **MotionSites abyssal-ink-reveal** (grátis): tinta em metaballs revelando outra camada de texto. Bom pra tatuagem, caligrafia, papelaria e bar escuro.
- Direção: papel de flash + tinta + vermelho do flash; Archivo condensada gigante + mono pequeno; ilustração sempre real (flash), nunca desenhada por IA.


## Sites em alta no TikTok, dez/2026 (17/12/2026)
- Logística "Scrolling telling" (@wearebrand.io, 2 mi): contêiner que passa de empilhadeira → caminhão → navio visto de cima → avião. Serve pra Andrade/indústria.
- Loja de roupa com arara (@wearebrand.io, 1,4 mi): clicar traz a peça pra frente e apaga o resto; troca de cor.
- Hamburgueria All Star (@wearebrand.io): "THE STACK" com o burger em camadas, combo na caixa, "THE LINEUP".
- Joalheria OBSIDIA (@ab.sitelab): nichos com holofote (virou `gudev/efeitos/vitrine-holofote/`).
- Agro/sementes (recriação Awwwards, @peterkyot): DNA de partículas, broto em corte, número grande com a semente 3D.
- Relats (Firma, SOTD) e Terminal Industries: vídeo preso à rolagem; no celular viram seções normais.
Análise e como cada um vira GuDev: `gudev/aprendizados/tutoriais-e-tendencias-2026-12-17.md`.


## Automotivo premium (18/12/2026, missão GT3 RS)
- d-lab Atlas e Bonhomme Touareg: um objeto de luz que conduz a página inteira; capítulos com ritmo diferente (presos à rolagem × respiro claro).
- Groove Jones Toyota Mirai e workshopbuilt Avatr: dado técnico virando cena (fluxo, energia), não tabela.
- Aplicado em `sites/gt3rs/` (DIRECAO.md tem o que abriu e o que não abriu).

## Refrigerante / bebida de bairro (18/12/2026, Faceira)
- **La Revoltosa** (larevoltosa.es, Waka, Site do Dia no Awwwards, maio/2026): garrafa 3D refratando o título dentro da cena, letras como peças, SVG que cresce até os copos tomarem a tela, um "mundo" de rolagem por sabor (fundo, paleta, ilustração e texto trocam juntos), alternar experiência/grade, voz em 1ª pessoa com ironia, flash de tatuagem em 1 cor. Creme `#f4f2ea`, vermelho `#fe3e29`, verde `#009a66`; GT America + Teko + Vulf Mono. Estudo de caso: awwwards.com/la-revoltosa-rebooting-a-70-year-old-spanish-soda-brand-for-the-scroll-generation.html. Virou `sites/faceira/`.
- **MotionSites Redtile** (`cherry-float-build`, grátis): copo montado por vídeo em chroma na rolagem; anotação à mão (Gaegu, −6°, seta curva) que aponta o passo; seguir a rolagem com `1 − e^(−9·dt)` limitado a ±4·dt.


## Marcenaria / móvel autoral (21/12/2026, RESPIGA)
- **Woodwrights** (medido): Plantin 22–28 px, Monument 12–13 px, #fbfbf9 / #e8dfd0 / #262525, margem 40 px, conteúdo 1360 px, sem raio nem sombra, lista 01–04.
- **ekomia** (medido): #f5f4f1, serifa 32–40 / grotesca 18, conteúdo 1296 px, configurador 3D do móvel.
- **MotionSites Ravel/Knitwear** (grátis): um fio desenhado à frente do leitor (scrollY + 72%), bolinha no trilho girando p × 900°, suavização τ = 0,1, atraso de linha 0,18 × n.
- **Profitize Nook** (já nosso): troca com desfoque 0,42 s / 0,8 s, arrasto 2,4 rad por largura de tela.
- Aplicado em `sites/respiga/` (tabela em `DIRECAO.md`).

### Médico em 3D (21/12/2026, Dr. Renan 5.0)
- **Solarly** (MotionSites, `lumen-roof-hero`): a cena troca dentro de uma forma que fecha e abre → íris do mergulho. **Alvio** (Profitize, só a descrição): um objeto acompanha a página mudando de pose → o fígado. **Zygote Body**: camadas do corpo por transparência → corpo translúcido com órgão em cor e o resto em porcelana.

## Letreiros de neon (24/12/2026, medidos pro Gás Nobre)
sygns.com (grade branca de fotos, configurador chapado em 2D "em menos de 2 minutos"), neonmuseum.org (Trade Gothic pesada, colorido), godsownjunkyard.co.uk (Georgia 16 px no preto, foto manda). Ninguém mostra o letreiro iluminando a parede do cliente: foi o que fizemos.

## Reel do @kevin.snippet: 5 animações (24/12/2026)
Cartões que viram anel e tapete, página que repele como água, fichário que folheia, chão infinito de projetos e cluster de folhas em 360°. Movimento, receita e nicho em [aprendizados](aprendizados/kevin-snippet-5-animacoes-2026-12-24.md). Prioridade: fichário como cardápio.

## Pesquisa nas redes (24/12/2026)
7 premiados de comida e hospedagem abertos no computador e no celular (Tacos Aqui, Dialed Coffee, Casa Momo, Baan Tepa, Loaf & Purr, Lët'z Kola, Delizie del Tartufo): botão de reservar/comprar preso na tela, 1 ou 2 cores fortes, faixa "HOJE", mapa visto de cima com pontos. Lista de ideias por nicho em [pesquisa](aprendizados/pesquisa-redes-2026-12-24.md), seção 5.

## Humor com acabamento (25/12/2026, Rola-Bosta)
Katamari Damacy (coisas grudando na bola), MotionSites `honey-bee` (bicho como ator) e `balloon-drop` (produto com física), Bruno Simon (mundo pequeno), neal.fun (piada com fato). O que saiu de cada um: `sites/rola-bosta/DIRECAO.md`.

## Loja de material e marcenaria (25/12/2026, Mix Ferragens)
teenage.engineering (1 fonte, 2 fundos, objeto solto) e eucatex.com.br (institucional médio, o que evitar), medidos. MotionSites `mint-tin` (abre e volta), Profitize `alvio` e `dowel` (prévia). Tabela em `sites/mix-ferragens/DIRECAO.md`.

## Cara de gente (26/12/2026)
6 sites abertos no computador e no celular: Bub & Grandma's (fachada desenhada + 3 botões de pedir), Délice (letra que vira a forma da foto), MANA (sabor troca o cenário), Chambres d'Amis (nome em dois cantos), B.Y.O.B. (letra que é o objeto), MOXIE (1 cor + 1 letra, bom pra lead sem foto). Tabela por nicho e números de 137 sites em `gudev/aprendizados/pesquisa-geral-2026-12-26.md`, seção 5.

## Estrada e viagem (01/01/2027)
Endless Road (mundo leve, carro parado e estrada correndo; sem licença, só observar), MotionSites `Alpine Tower Ride` (palco fixo, contador de altitude, 4% de descanso no fim) e 24 fotos reais da Serra do Rio do Rastro no Wikimedia. Tabela em `sites/primeira-marcha/DIRECAO.md`.

**Realismo sem pagar IA (01/01/2027, Primeira Marcha 2.0):** propaganda de carro em CGI (*backplate*: foto do lugar + carro renderizado com a luz dela); "How to Make an Ultra-Realistic 3D Environment Using Claude" (Mr omi, YouTube `Udahf4a0UwQ`, assistido pelo Gemini): o autor joga fora o que a IA modela do zero e usa material escaneado, comparando lado a lado a cada passo.

## Vitral e luz (01/01/2027, Réstia)
Litho "Build with light" (luz como assunto), Atrium MTL e Foldcraft (material em close), MotionSites `record-wall` e `facet-glass-hero`. Vistas só por imagem ou prompt, não medidas. Tabela em `sites/restia/DIRECAO.md`.
