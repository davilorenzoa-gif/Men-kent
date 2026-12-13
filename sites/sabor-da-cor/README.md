# Sabor da Cor · prévia de site (13/12/2026)

Lead do Radar: **Sorveteria Sabor da Cor**, Gonzaguinha, São Vicente-SP (Av. Embaixador Pedro de Toledo, 507, CEP 11320-440), @sorveteriasabordacor, WhatsApp (11) 98505-9975, nota 5,0 (707) no card do Radar. Bio: "Saúde & qualidade / Sorvetes de frutas / Paletas sem açúcar". Posts: Gram Bazar de Natal (Santos Convention Center) e Feira Preta Ocupa SP ("Sorvete sem aditivos é tecnologia afro-indígena").
Pedido do Davi: site no nível do `911-edicoes` pra cima, com animação, React Bits, Profitize e Awwwards; fotos da internet **só como referência** (todas marcadas "foto ilustrativa"). Ele disse que mandaria um site de sorveteria de exemplo, mas **não veio anexado**.

- `index.html` + `js/` + `img/` + `fonts/`: versão pro Netlify (servir por http; em `file://` o canvas suja e as partículas não leem a foto).
- `sabor-da-cor-arquivo-unico.html` (1,62 MB): tudo dentro, gerado por `python3 montar.py` (mantém a transparência das paletas; o `arquivo_unico.py` geral tira).
- Dados editáveis no topo de `js/site.js` (bloco `TROQUE AQUI`): WhatsApp, frutas do capítulo "fruta → paleta", cores da roda e mensagens.

## A ideia: "A cor vem da fruta."
A marca chama Sabor **da Cor** e vende sorvete de fruta sem aditivo: a cor do sorvete é a prova. O site inteiro conta isso.
1. **Abertura**: o selo da marca (logo vetorizado com potrace do print) se desenha em contorno com a porcentagem do carregamento, enche e a tela encolhe até virar o selo do topo.
2. **Topo · sorvete que o dedo mexe** (WebGL1, advecção de fluido): faixas de manga, morango, amora, limão e creme com relevo e brilho de sorvete cremoso; uma colher fantasma desenha um 8 sozinha, o dedo/mouse arrasta. Selo inclina com o mouse e o giro do celular.
3. **Manifesto**: palavras acendem com a rolagem.
4. **Fruta → paleta** (WebGL2, até 30 mil partículas): a manga se desfaz em pontinhos de cor que giram e remontam a paleta; morango → sorvete, amora → paleta, melancia → paleta. Capítulos presos na tela, rolagem em scrub (volta igual), fundo muda de cor.
5. **Rótulo**: "Ingredientes:" com a lista de aditivos de sorvete de mercado riscada um por um, que voam e somem; sobra só **fruta.** (escala 2,1x).
6. **Escolha pela cor** (números do MotionSites *Gelatolab*): roda de 6 cores arrastável, parado 1,4 s + giro 0,5 s, fundo e tinta se misturam, nome gigante troca; "Quero essa cor" voa a foto até o pedido.
7. **Raiz**: a frase da Feira Preta em destaque sobre grafismo do próprio selo + 3 pilares da bio (cartões com tilt) + CTA de evento (eles fazem feiras e bazares).
8. **Monte seu pedido**: jeito (paleta, paleta sem açúcar, copinho, casquinha) + cor + quantidade → comanda que monta a mensagem e abre o WhatsApp **perguntando os sabores do dia e o preço** (nada inventado).
9. **Pé na areia**: onda revela a foto da praia, cartão com endereço, "Perguntar o horário" e "Como chegar".
10. **Fim**: "SABOR" em letras das cores das frutas que derretem em pingos.
Extras: faixa de texto (React Bits marquee reescrito), clickSpark, cursor, botão "Pedir" flutuante que some nas seções com gesto, menu que some ao descer.

## Referências usadas
- **MotionSites Gelatolab** (prompt grátis lido): números da roda (quadro 1440×900, R 430, giro 500 ms em cubic-bezier(.42,0,.58,1), parado 1400 ms).
- **Profitize** Scoopie, Purpa e Cherry: só vistos pelo `ver_item`/prévia (estrutura de capítulo por sabor e cor de fundo por produto). **Nenhuma cópia gasta.**
- **React Bits** (kit GuDev): Marquee, TiltedCard, ClickSpark.
- **Awwwards / 07**: EISLAB e sites de gelato com cor de fundo por sabor; Originkit (curadoria de comida) pra o fluido do topo.
- Fotos: Rawpixel CC0 via Openverse (versão `editor_1024`, sem marca d'água), recortadas (ISNet) e ampliadas 4x (Real-ESRGAN).

## Falta confirmar com o cliente
- **Fotos reais** dos sorvetes e da loja (todas as atuais são ilustrativas).
- Sabores de verdade por cor (hoje a roda diz "frutas dessa cor: manga, maracujá, abacaxi" etc. como exemplo; trocar em `CORES`).
- Se vendem **casquinha / copinho** além das paletas, e preços.
- Horário, se entregam (delivery/iFood), Instagram de eventos.
- A nota **5,0 (707)** veio do Radar: conferir no Google antes de subir.
- O "sem aditivos" vale pra todos os sabores? (o site afirma no rótulo e na seção Raiz, com base no post da Feira Preta).

## Autocrítica
- O topo em fluido é bonito no computador; no celular fica mais "mancha laranja" porque a tela é estreita. Se o Davi achar fraco, trocar por bolas de sorvete 3D derretendo.
- O "fruta → paleta" depende de foto recortada boa: com foto real da loja fica bem melhor.
- Sem o site de exemplo que o Davi ia mandar: quando chegar, ajustar estrutura e ritmo.
