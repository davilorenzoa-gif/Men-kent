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

## Os 10 padrões que mais aparecem nos melhores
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
