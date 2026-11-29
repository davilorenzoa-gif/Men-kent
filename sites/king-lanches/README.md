# King Lanches · prévia de site com pedido pelo WhatsApp (29/11/2026, versão 2.0 no mesmo dia)

Hamburgueria artesanal, **lead**. WhatsApp Business **(11) 96843-9158**, "Responde rapidamente", horário no perfil **18h30 às 23h**, slogan "O verdadeiro hambúrguer artesanal com uma deliciosa maionese caseira #vemprokinglanches". Logo: "BBQ King Lanches, hambúrguer artesanal" (preto, vermelho, chamas).
Fonte de tudo: o print do perfil do WhatsApp que o Davi mandou (logo e as 2 fotos do catálogo, lidas em baixa resolução). Endereço e Instagram: **não informados**.

Pedido do Davi: prompt grande "agência internacional" (React/TS/Tailwind/GSAP de preferência). Ficou em **HTML único** (padrão GuDev pra lead, lição no `05`): sobe direto no Netlify, abre rápido no 4G e o Gu troca preço sem build. Todo o resto do prompt foi seguido.

## Arquivos
| O quê | Onde |
| --- | --- |
| Site (Netlify, base directory = `sites/king-lanches`) | `index.html` + `img/` + `fonts/` + `404.html`, `privacidade.html`, `robots.txt`, `sitemap.xml`, `_headers`, `netlify.toml` |
| Prévia pro celular (abre sem internet) | `king-lanches-arquivo-unico.html` |
| Refazer a prévia | `python3 sites/king-lanches/ferramentas/previa.py` |
| Refazer fotos e logo | `ferramentas/preparar_fotos.py` (precisa do modelo `isnet-general-use.onnx` do rembg, baixado do GitHub releases) |
| **Cardápio, preços, horário, combo, link da GuDev, analytics** | bloco `DADOS · TROQUE AQUI` no começo do `<script>` do `index.html` (`CONFIG`, `CATEGORIAS`, `PRODUTOS`) |

## Direção
- Paleta do logo: carvão `#0d0a08` (fundo), vermelho King `#d7261e` (só no botão de pedido), creme `#f4ebdd` (o branco do "BBQ"), brasa `#ff7a1a` (só luz), maionese `#f3e7c9` (papel da comanda).
- Fontes: **Fraunces** 900 com eixo SOFT 100 (é o mesmo serifado gordo e arredondado do "BBQ" do logo) + **Archivo** no texto. Auto-hospedadas em `fonts/` (só latin).
- Princípio: "carvão e maionese". Tudo no escuro com luz de brasa; o único papel claro é a comanda do pedido.

## Os 3 WOWs (novos, não repetem Malibu nem Eduburger's)
1. **Brasa (abertura):** o hambúrguer (recortado com ISNet) começa como silhueta no escuro e uma linha de fogo sobe por ele e acende (máscara = a própria foto). Fagulhas em canvas sobem atrás e na frente do lanche; o mouse abana a brasa (as fagulhas fogem e acendem) e o toque solta faíscas. O lanche inclina com o mouse e respira sozinho no celular.
2. **Coroa de maionese (Nossa essência):** seção presa; a rolagem faz uma bisnaga desenhar uma **coroa de maionese** em cima do hambúrguer (canvas: sombra no pão, corpo, miolo claro, brilho tracejado, reflexo do fogo), as pérolas caem nas pontas e um brilho corre pela coroa pronta. "Não é apenas um hambúrguer. É King Lanches." e os 4 pilares acendem um por um. Junta o "King" com a maionese caseira do slogan.
3. **A comanda (pedido):** o carrinho é uma comanda de papel pendurada no trilho da chapa; cada item novo é "impresso", dá pra mudar quantidade, tirar, pôr nome, retirada/entrega, endereço e observação; ao enviar, o WhatsApp abre no próprio clique (sem bloqueio de pop-up) e a comanda leva o carimbo "Pedido enviado" com a coroa. Pedido salvo no aparelho (localStorage).

## Versão 2.0 (29/11/2026, prompt "Upgrade 2.0" do Davi: em cima do site, sem refazer)
Ordem da página: abertura → **Vitrine (nova)** → Cardápio → Nossa essência → **A experiência King Lanches (nova)** → O sabor em primeiro plano → Contato.
- **Vitrine do King (carrossel 3D):** os 5 burgers com foto viram recortes sem fundo (`img/v-*.webp`, ISNet) que saltam pra fora do card. O do meio fica em foco; os do lado ficam girados, mais fundos e apagados. Arrasta com dedo ou mouse (com inércia do arremesso), setas, teclado (←/→, Enter abre), gesto de lado no trackpad, clique no card do lado leva até ele, clique no do meio abre a janela do produto. Nome, descrição e preço trocam com animação; o nome do burger aparece gigante e vazado ao fundo. "Adicionar ao pedido" usa o mesmo pedido da comanda (`data-add`). Entra no site pelo campo `recorte` do item no `PRODUTOS`.
- **A experiência King Lanches (editorial):** só com textos da casa. "O verdadeiro / hambúrguer / artesanal." em tipografia gigante sobre a foto alta, linhas que sobem com escala; "com uma deliciosa maionese caseira." com sublinhado laranja que se desenha; fotos que abrem (clip-path) e andam devagar na rolagem; selo laranja "Hambúrguer artesanal • Maionese caseira" com a coroa, o anel gira com a rolagem; faixa `#vemprokinglanches` vazada que acelera e muda de direção com a rolagem.
- **Abertura:** "KING" gigante vazado atrás do lanche e holofote laranja, os dois em camadas de profundidade diferentes seguindo o mouse; cada palavra do título sobe da máscara; ao rolar, a vitrine sobe por cima da abertura (folha com canto arredondado) e a abertura escurece.
- **Microinterações:** barra de progresso laranja no topo; cursor extra só com mouse (anel laranja que vira "Arraste" na vitrine e "Ver" nos cartões; o cursor normal continua); luz que segue o ponteiro nos botões, cartões e setas; botões principais magnéticos; o lanche (miniatura sem fundo) voa até a sacola e o número da sacola pula quando chega; filtros do cardápio com itens entrando em cascata; pulso no botão do WhatsApp; título do contato acendendo palavra por palavra.
- **King Magnífico** agora usa a mesma foto do "O sabor em primeiro plano" (que diz "Isso é o King Magnífico"), no cartão e na vitrine. A foto antiga do Magnífico tinha a parte de baixo transparente no recorte.
- Bibliotecas: as mesmas (GSAP + ScrollTrigger + Lenis). Nada novo foi adicionado; carrossel, cursor, editorial e faixa são JS puro.

Apoio: "O sabor em primeiro plano" (câmera sai do close do cheddar até o lanche inteiro, linhas do King Magnífico e botão que abre o produto), botão "Adicionar" que enche de fogo, fagulha que voa até a sacola, filtros com pílula que desliza, janela do produto (combo + quantidade + observação), barra "Ver meu pedido" no celular, menu do celular que abre em círculo.

## O que está no cardápio (e como foi lido)
- **Lido do print com boa confiança:** Frango Crispy Empanado (R$ 45, descrição completa), King Magnífico (ingredientes parciais, **sem preço**), Receitas especiais com preço (Linguiça Artesanal King 35, King Vegetariano 35, King Chicken 44, King Carnívoro 48, King Picanha 52, King Pepper 55), 10 lanches no pão francês com preço e descrição (20 a 45), 5 hot dogs (**sem preço**), "Transforme em combo" + R$ 15.
- Descrições das receitas especiais estavam ilegíveis: no site aparecem como "Ingredientes a confirmar"; o que deu pra ler está no campo `conferir` de cada item (não aparece no site).
- **Guardado sem mostrar:** o nº 1 da página de fotos (R$ 42, pão australiano e cebola caramelizada), porque o nome saiu cortado (`visivel: false`).
- **Categorias prontas e vazias (não aparecem):** Porções (no cardápio impresso há preços de R$ 20, 30 e 40, nomes ilegíveis) e Bebidas.
- Item sem preço pode ir pro pedido: aparece "a confirmar" e o subtotal avisa.

## Confirmar com o dono antes de subir
1. **Fotos da casa** (todas as fotos dos lanches são ilustrativas do Unsplash, com selo "Foto ilustrativa"). Trocar mantendo o mesmo nome de arquivo e pôr `ilustrativa: false`.
2. Preço do King Magnífico, dos 5 hot dogs e o resto dos ingredientes; ingredientes das receitas especiais.
3. Nome do lanche nº 1 (R$ 42).
4. O que vem no combo de R$ 15 (o print parece dizer "200 g de batata frita ou nuggets e refrigerante lata").
5. Dias de funcionamento (o cardápio impresso parece dizer "de terça a sábado"); se confirmar, dá pra ligar o "aberto agora".
6. Se faz entrega, bairros e taxa (hoje o site só pergunta a preferência e diz que a King confirma).
7. Endereço (pro mapa e "Como chegar"), Instagram e se tem nota no Google (avaliações reais).
8. Porções e bebidas (nomes e preços).
9. Conferir os preços lidos do print (baixa resolução).

## Checklist dos 19 itens
Feito: 404 com marca e WhatsApp, CTA repetido (topo, abertura, cardápio, essência, contato, flutuante, barra do pedido), mensagem com origem ("montei pelo site"), estado de "obrigado", FAQ com 6 perguntas reais, promessa de resposta só "a King confirma no WhatsApp", WhatsApp flutuante, robots + sitemap, título, description, og:image, alt, schema `Restaurant` (sem nota e sem endereço), política de privacidade, analytics pronto (GoatCounter: preencher `CONFIG.goatcounter`).
Falta (depende do dono): cases não se aplicam; mapa e "Como chegar" (sem endereço); avaliações do Google; domínio (canonical e sitemap apontam pra `proposta-king-lanches.netlify.app`).

## QA (29/11/2026, Playwright)
- 320, 390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral, textos cabendo nos botões (`texto.js`), links internos ok (`links.js`).
- 25 testes de interação ok: menu do celular (abre, Esc, link), filtros, adicionar, janela do produto (combo x2 = R$ 140), item sem preço, barra do pedido, subtotal, mais/menos/remover, nome/entrega/endereço/obs, mensagem do WhatsApp, pedido salvo depois de recarregar, Esc fecha e devolve o foco, Tab começa no "Pular para o cardápio", movimento reduzido (tudo no estado final), `?embed`, sem JS (abertura visível).
- Arquivo único testado offline: 12/12 fotos, fonte embutida, nenhum pedido pra fora, carrinho e WhatsApp funcionando.
- **Não testado:** celular de verdade (desempenho das fagulhas e da coroa num aparelho fraco), Safari/iPhone e o WhatsApp abrindo de fato (no teste a abertura foi interceptada).

## QA da 2.0 (29/11/2026, Playwright)
- 320, 390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral, textos cabendo, links ok. Os 23 testes de interação da 1.0 continuam passando (carrinho, janela, comanda, WhatsApp, teclado, movimento reduzido, `?embed`).
- 15 testes novos da vitrine: arraste com mouse, arraste com dedo (toque de verdade via CDP), dedo na vertical rola a página sem mexer na vitrine, setas, teclado, clique no card do lado, clique no do meio abre o burger certo, adicionar pela vitrine entra na comanda, gesto de lado no trackpad, cursor "Arraste".
- Bug achado e corrigido: o trilho 3D (transparente) ficava na frente dos cards de trás e "roubava" o clique. Agora só os cards recebem toque.
- **Não testado:** celular de verdade (o carrossel 3D e as fagulhas num aparelho fraco), Safari/iPhone (o `preserve-3d` do carrossel é o ponto a olhar) e o WhatsApp abrindo de fato.

## Créditos
Fotos ilustrativas: Unsplash (licença Unsplash, uso comercial sem crédito obrigatório). IDs em `ferramentas/preparar_fotos.py`. Logo recortado do print do perfil do WhatsApp da King. Ícones: desenhos do Lucide (ISC) e o glifo do WhatsApp.
