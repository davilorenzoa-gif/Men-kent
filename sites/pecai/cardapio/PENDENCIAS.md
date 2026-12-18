# Pendências: cardápio impresso Péçaí (16/12/2026)

Nada aqui foi inventado no cardápio. Quando faltou informação, ficou o que estava na página atual do Drive, e a dúvida veio pra cá. **Antes de imprimir, confirmar os itens 1 a 5.**

## Mexem em preço ou produto (confirmar antes de imprimir)
1. **Preço da Hamburgueria de açaí.** A página Gourmet atual diz **R$ 37,90**. A página antiga dos cantos dizia **R$ 23,99** (com "4 complementos"). Usei **37,90**, porque é a página que a planilha cita (pág. 04) e é a versão mais nova.
2. **Planilha.** Só veio a aba de **09/12** (Planilha1). Se existem alterações de **07/12** ou **15/12**, preciso delas: a mais recente vale.
3. **Sorvete de 1 L sabor Doce de leite (R$ 38,99).** A planilha manda tirar o doce de leite da pág. 03 (complemento) e das tapiocas. O sorvete é outro produto e ficou. Confirmar.
4. **"2 canudos de waffle" na barca.** A planilha manda tirar "o waffle" (o produto saiu). O canudo faz parte da barca e ficou. Confirmar.
5. **Frutas mistas (R$ 9,99).** Não está na planilha; ficou com o preço da página atual. Confirmar.

## Detalhes de texto
6. **Tortinha de morango, "creme com morango" (R$ 16,99).** A planilha tira a "tortinha de morango com chantilly". Na página atual só sobrou esta. Ficou. É outra tortinha mesmo?
7. **Brigadeiro ao leite: "uma fruta*".** O asterisco não tinha explicação em lugar nenhum, então saiu. Se tem regra (qual fruta, se tem custo), me manda que eu ponho.
8. **"Chocolate paçoca" (especiais, R$ 8,80)** e o "creme de paçoca" do Gourmet Paçoca: são a mesma coisa? Mantive os dois nomes como estavam.
9. **"H2O" (R$ 10,99):** é o H2OH!? Ficou "H2O", como na página.
10. **Chamadas novas** (o texto manuscrito em cima de cada título): "Do seu jeito", "Passo 3", "Linha", "Açaí por", "Pra levar e", "Gelados", "Na chapa", "Pra adoçar", "Quentinhos", "Pra beliscar", "Pra acompanhar". Mais "Sabor o ano inteiro" na capa e na contracapa (vem do pote de 1 L). Aprovar ou trocar.

## Contracapa
11. **Sem WhatsApp e sem horário:** não tem no material. Se quiser, me manda os dois (das 2 lojas) e eu coloco. O WhatsApp antigo da loja que temos anotado, (11) 96465-0080, **não foi usado** porque não está confirmado.

## Fotos
12. **Copos do "Açaí por todos os cantos":** são as fotos reais da página antiga, mas lá elas tinham só ~200 px. Ampliei 4x; no impresso elas ficam pequenas (bolinha de 33 mm) e passam, mas não são nítidas. O modelo do cliente usava copos de IA, e eu não usei (cardápio com foto que não é o produto dá problema no balcão). **Ideal: fotografar os 7 copos** (fundo claro, mesma luz, de frente). Troca em 1 minuto: é só pôr em `img/fotos/`.
13. **Foto da sobremesa** na página de doces (2 bolas de sorvete com calda e gotas de chocolate): veio da página atual, sem nome. Está como foto de clima, sem legenda. Qual produto é? Se não for nenhum do cardápio, trocar.
14. **Banana split:** recorte da página atual, um pouco mole. Foto nova melhora.
15. **Milk-shake Mais Sabor:** a planilha pede uma 2ª foto de outro sabor, mas ela não veio. Qual é o sabor da foto atual?
16. **Logo:** usei o logo da capa atual, recortado em alta (927 px). Serve no tamanho do cardápio. Pra banner ou fachada, precisa do logo em vetor (PDF, AI ou SVG).

## Novas da versão 2
21. **Barca:** as 2 bolas de sorvete têm sabor à escolha? Os 7 complementos podem ser qualquer um da pág. 03 (inclusive Nutella e especiais)? Hoje o cardápio diz "Escolha 7 complementos · veja todos com foto na página 03" e mostra 6 exemplos (frutas, granola, leite em pó).
22. **Sorvetes:** no cascão, colegial etc., cada bola pode ser de um sabor diferente?
23. **Milk-shake Mais Sabor:** a 2ª foto (shake de chocolate com biscoito) é mesmo um sabor do Mais Sabor? Se não for, tiro.
24. **Ícones dos complementos** são as fotos de banco que o Pablo usou na página dele. Se a mãe preferir, dá pra fotografar os potes de verdade (fundo branco, de cima) e trocar 1 por 1 em `img/comp/`.
25. **Delivery (Rua Campo Maior):** pedido é pelo Anota AI, WhatsApp ou iFood? Se mandar o link ou número, ponho um QR code na capa e na contracapa.
26. **Logo em vetor:** apareceu `LOGO/logo_curvas.pdf` no Drive. Pra fachada/banner, já tem.
28. ~~Foto do Açaí Gourmet Nutella~~ **Resolvido (16/12, v2.2):** entrou a foto do "Copo de Açaí com Nutella" do iFood da Péçaí (prints do Davi). Hamburgueria e Marmita também ganharam a foto do iFood, e o pote de 2 L virou a foto real que o Davi tirou na loja. As fotos do iFood são pequenas (~280 px, ampliadas 4x com Real-ESRGAN): no tamanho do cardápio ficam boas, mas se tiverem o original em alta, melhor ainda.
27. Pendências 10, 12, 13 e 15 da v1 mudaram: não há mais chamadas manuscritas, a foto sem nome dos doces saiu, os cantos e o Mais Sabor ganharam fotos novas da sessão do Yago.

## Gráfica
17. **Cor:** o PDF sai em RGB (o navegador não exporta CMYK). **Pedir prova de cor** antes da tiragem: o roxo pode sair mais escuro.
18. **Sangria:** usar `cardapio-pecai-A4-sangria-3mm.pdf` (216 × 303 mm, 3 mm de cada lado, sem marca de corte). Se a gráfica quiser marca de corte, ela põe, ou eu gero.
19. **Fontes:** vão embutidas no PDF (algumas como Type 3). Quase toda gráfica aceita. Se reclamarem, é só converter em curvas no Acrobat ou Illustrator (aqui não tem a ferramenta pra isso).
20. **Papel (sugestão):** couché 250 a 300 g com laminação fosca, ou plastificar. Cardápio de balcão pega mão molhada e copo gelado.
29. **Foto do sundae com cereja e canudo de waffle** (mandada em 16/12): qual produto é? (Taça de sorvete, Sundae, Colegial?) Dizendo, eu coloco na página de Sorvetes.
30. ~~Taça Cupkids~~ **Resolvido:** o Davi mandou a foto da taça enquadrada (16/12).
31. **QR do cardápio digital** (pedido da mãe, 16/12): qual é o link? O do Instagram (@curtapecai) já está na contracapa; mandando o link, entra o 2º QR do lado.
32. ~~Descrição dos doces~~ **Resolvido (18/12, v3.0):** Grand gâteau e Brownie com o texto que o Davi passou. **Petit gâteau** com o texto do Davi (bolinho de 100 g, sorvete de creme, calda de chocolate); no Grand gâteau o picolé é **Master**, não "massa". Os espetinhos continuam sem descrição.
33. **Açaí por todos os cantos** agora sai em arquivo separado: `acai-por-todos-os-cantos-A4.pdf` (e `-sangria-3mm`). O cardápio ficou com 14 páginas. A foto do Carnaval já é a do guarda-chuva.
34. ~~Foto do grand gâteau~~ **Resolvido (17/12):** o Davi mandou a foto certa (picolé sobre o gâteau com morango e amendoim).
35. **Trufados** ainda usam a foto no copo de isopor (de viagem). O pedido foi só no Tradicional; se quiserem trocar também, mandar foto do trufado na tigela.
36. **Impressão:** 3 versões. `cardapio-pecai-A4-com-margem.pdf` = margem branca de 6 a 8,5 mm em volta (impressora comum ou gráfica que não refila); `-sangria-3mm.pdf` = gráfica que corta; o normal = ver na tela. Mesmo esquema pro Açaí por todos os cantos.
37. **v3.0 (18/12):** o Gourmet Nutella perdeu o "Acompanha banana e uma opção: granola ou Sucrilhos" (fica só "1 fruta à sua escolha"). A foto do escondidinho foi pra baixo do Escondidinho (coluna da esquerda) e aparece inteira, sem corte. Pra imprimir em casa ou numa gráfica que não refila, usar o `-com-margem.pdf`.
38. **v3.2 (18/12, lista da mãe):** cantos com preço novo (Piauí 16,99 · Gramado 15,99 · Águas Belas 14,90 · Arraial 14,90 · Maragogi 16,99 · São Thomé 14,90). A linha "Açaí – 18,99" veio **sem nome**: pus no **Salvador** (o único que sobrava). **Confirmar.** O Guarulhos já tinha saído na v1.
39. **Saladas de frutas:** "Escolha no mínimo 4 frutas: abacaxi, banana, kiwi, mamão, manga, melão, morango e uva." A lista de frutas **não veio na mensagem**: usei as frutas da página de complementos. **Confirmar quais frutas vão na salada.** Copo 500 ml: "Pode mesclar uva com morango."
