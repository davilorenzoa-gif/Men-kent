# Design de site no Instagram das contas renomadas: só o visual, sem animação (16/12/2026)

Pedido do Davi: "busca no Instagram somente design de site, das contas mais renomadas, só o design mesmo, sem animação".

**Fonte:** API da Meta (`business_discovery`, token curto do Davi, usado só na hora). Li os últimos 40 posts de cada conta, filtrei os de site e **olhei as imagens** (capturas estáticas dos carrosséis). Nada curtido, seguido ou comentado. As imagens são de terceiros e ficaram fora do repo.

| Conta | Seguidores | O que serve |
|---|---|---|
| **@awwwards** | 210 mil | **A melhor pra isso.** Cada post é o Site do Dia em capturas estáticas (computador, celular, detalhe). 39 de 40 posts são de site. |
| **@siteinspire** | 3,8 mil | Só a 1ª dobra de sites escolhidos a dedo. É o retrato mais puro de "topo bem resolvido". |
| **@webflow** | 165 mil | Carrossel "as 5 combinações de fonte mais amadas nos sites Webflow" (abaixo). |
| **@framer** | 305 mil | Post "tendências de design" (portfólios ousados, textura, diário/scrapbook) com os links. |
| **@pentagramdesign** | 1 mi | Identidade, não site. Serve pra **tipografia e cor de marca** (Poetry Foundation, 23 mil curtidas). |
| @itsnicethat (1,1 mi), @behance (1,9 mi), @dribbble (780 mil), @abduzeedo | | Pouco site: ilustração, marca e vaga de emprego. |
| @lapaninja | 1 mil | Landing pages, mas os posts são de 2018–2019. Velho. |

Não abrem pela API (pessoal ou nome diferente): landbook, onepagelove, godly, minimal.gallery, mobbin, refero, typewolf, fontsinuse, cssdesignawards, thefwa, collins, muzli.

## Os sites que mais apareceram e o que cada um ensina de design

| Site (Awwwards Site do Dia) | Nicho | Lição de design |
|---|---|---|
| **La Revoltosa** (estudiowaka) | Bebida/bar espanhol | **2 cores só**: creme `#f5f2eb` + vermelho-tomate. Ilustração de **gravura antiga** em 1 cor (sereia, crocodilo), letra condensada gigante misturada com slab ("MEJOR SOLA QUE MAL ACOMPAÑADA"). O site fala em 1ª pessoa como o bar ("Estou nos bares há 70 anos"). **Modelo perfeito pra bar, boteco, cervejaria, açaí com personalidade.** |
| **Boc Studio** | Estúdio | Tela inteira de **uma cor só** (laranja `#fd3a1a`) com o nome no meio. Nada mais. Confiança = coragem de deixar vazio. |
| **Kononenko** (arquitetura) | Arquitetura | Branco e cinza, **fotos grandes sem moldura**, nome da empresa em **letra gigante na vertical** ocupando a lateral (KNKO), texto corrido em serifa pequena. Cartões brancos de contato flutuando sobre a foto da obra. |
| **Alethia** (hellohello) | Ambiental/dados | **Cartão branco por cima de foto aérea** (floresta, plantação): a foto vira fundo e o conteúdo fica limpo no cartão. Rótulo minúsculo em pílula verde ("OUR FOUNDERS"), lista numerada 01–05 com linha fina entre itens e texto técnico em mono. |
| **Indigo Laboratory** | Joias | Fundo preto, foto de joia ocupando o celular inteiro, **rótulos em mono maiúsculo** colados na foto (STERLING SILVER 925 / HANDCRAFTED), título em grotesca condensada. Retrato da modelo em fundo azul-claro liso. |
| **Butter** | App | Branco + objetos 3D coloridos (chaveiros) só no topo; título em grotesca leve, centralizado, 1 botão preto. |
| **Tresmares Capital** | Investimento | Luxo: fundo escuro, uma frase, muito espaço. |
| **Revelatio Studio** (Recife!) | Estúdio | Tela escura, foto do time distorcida como lente, frase curta embaixo à esquerda. |
| **"You Believed"** | Beta de app | Script caligráfico + serifa sobre branco esverdeado, pílula preta de botão. |
| **Pensatori Irrazionali** | Estúdio | Logos dos clientes como fitas coloridas soltas num fundo claro. |

Da **@siteinspire** (1ª dobra): **Sqirl** (restaurante de LA: o topo é **um parágrafo em serifa grande**, sem foto, com MENU e CART nos cantos), **INPULS** (interiores: "IN" ocupa metade da tela), **Extract**, **THU**, **Cam Hicks**, **Orchid** (serifa enorme por cima da foto), **The Monkey** (foto dramática + título condensado vermelho), **Charmony** (foto de gente real com a palavra gigante cortada pela borda).

## Combinações de fonte mais amadas (@webflow, levantamento nos sites deles)
1. **Archivo + Inter** (SaaS, limpo)
2. **Cormorant + Roboto**: o exemplo deles é um **restaurante** ("Slow cooking, twelve seats only.", verde-garrafa escuro, CTA laranja "Reserve a table" e o cardápio num cartão creme à direita). **Modelo direto pra restaurante, padaria, café.**
3. **IBM Plex Mono + Libre Franklin** (estúdio, técnico)
4. **Roboto + Roboto Condensed**
5. **Lora + Oxygen** (revista, editorial)

## Tendências citadas pela @framer (com os sites de exemplo)
- **Portfólios ousados:** clemenceguillemot.com, southwest.global, ramaarro.com, lolilaboureau.com
- **Textura:** oakline.studio, pp-frama.com, prkrstudio.com, bysaurabh.com (papel, etiqueta, carimbo, camiseta, fita adesiva)
- **Diário/scrapbook:** caitlinlam.com, jackiezhang.co.za, uthinhpham.com (carta, selo, foto colada, letra de mão)

## O que se repete (as regras de design que tirei)
1. **A letra é a imagem.** Nos melhores, o topo é o nome ou uma frase em tamanho absurdo (ocupa metade da tela, sai pela borda, fica na vertical). Fonte display com personalidade (condensada, serifa editorial, slab) + uma sem serifa neutra pro resto.
2. **Contraste extremo de tamanho.** Título gigante e todo o resto **pequeno**: menu, rótulos e legendas em 11–13 px, muitas vezes em mono maiúsculo. Quase não há tamanho "médio".
3. **Poucas cores.** Base neutra (creme `#f5f2eb`, branco `#f9f9f9`, cinza-claro ou quase-preto) + **1 cor de destaque** forte (laranja, vermelho, verde). Duas cores no máximo. Nenhum gradiente roxo, nenhum vidro fosco, nenhum ícone em cartão de 3 colunas.
4. **Foto grande e sem moldura**, de ponta a ponta. Quando precisa de texto por cima, ele vai num **cartão branco limpo sobre a foto** (Alethia, Kononenko), não num degradê escuro.
5. **Ilustração própria de 1 cor** dá identidade que foto de banco nenhuma dá (gravura da Revoltosa, pégaso da Poetry, rodapés em nanquim).
6. **Espaço vazio é proposital.** Boc Studio é uma cor e um nome. Sqirl é um parágrafo. Quanto mais premium, menos coisa por tela.
7. **Serifa voltou** como voz de marca (Sqirl, Orchid, Kononenko, Cormorant no restaurante).
8. **Detalhes de "documento":** números 01–05, linhas finas separando itens, rótulos em pílula pequena, texto técnico em mono. Passa precisão sem enfeite.
9. **Textura e colagem** (papel, carimbo, etiqueta, fita) estão em alta e combinam com comércio de bairro (padaria, sebo, brechó, doceria).
10. **Como eles mostram o site:** sempre em **aparelho de verdade num ambiente** (monitor numa sala de concreto, num jardim, celular na mão). Vale pras nossas propostas e posts.

## Traduzindo pra comércio local (o que usar em cada nicho)
- **Bar, boteco, açaí com atitude:** receita La Revoltosa (creme + 1 cor forte, gravura em 1 cor, condensada gigante, texto em 1ª pessoa).
- **Restaurante, café, padaria:** receita Maison Verde/Sqirl (verde-garrafa ou creme, Cormorant ou outra serifa, cardápio num cartão creme, 1 CTA laranja ou terroso).
- **Barbearia, oficina, academia:** nome gigante condensado que sai da tela + foto dramática (The Monkey, INPULS).
- **Arquitetura, imobiliária, construção (Andrade):** receita Kononenko (branco, foto grande, nome vertical, serifa pequena).
- **Joia, ótica, estética:** receita Indigo (fundo liso, foto ocupando tudo, rótulos em mono colados na foto).
- **Doceria, brechó, papelaria:** textura/scrapbook (papel, carimbo, foto colada).

## Conferindo com o nosso padrão
Bate com o filtro anti-"cara de IA" do `03` (sem gradiente roxo, sem vidro à toa, sem grade de ícones). O que muda na prática: **ser mais radical no tamanho do título e mais econômico na cor**. Nos nossos sites a gente costuma usar 3–4 cores e tamanhos médios; os premiados usam 2 cores e só "gigante" ou "pequeno".
