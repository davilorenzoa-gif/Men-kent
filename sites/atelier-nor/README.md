# Atelier NØR · conceito (10/12/2026)

Estúdio **fictício** de arquitetura e interiores (São Paulo · Copenhague), feito para o "Desafio criativo Atelier NØR". **Conceito, nunca case.** As fotografias são de edifícios reais de outros arquitetos (Tadao Ando, Peter Zumthor e salas de chá japonesas), da Wikimedia Commons, com créditos e licenças no rodapé e na ficha de cada obra. Usar só como estudo e portfólio de técnica, nunca dizendo que as obras são da GuDev ou de um cliente.

## O que tem
- **Abertura (3.0, do Prumo):** um fio de prumo desce com o carregamento real (12 imagens e 3 fontes, contadas uma a uma; nunca por relógio) e balança como pêndulo. No fim ele para no prumo, o Ø se desenha em volta da ponta do peso e vira o óculo. A foto entra **crua** (cinza) e uma faixa de luz pinta a hora azul (passe de cor da Vistal).
- **NØR atrás do prédio (3.0, da Vistal):** o nome gigante fica no céu e o próprio edifício o corta. É o mapa de profundidade que decide onde é céu, então funciona em qualquer tela.
- **Topo com profundidade:** Langen Foundation à noite em WebGL, com mapa de profundidade (o dedo mexe a câmera e a água treme). O texto sai na rolagem.
- **Janela:** a folha de papel sobe com um vão recortado (cota "Ø 2.400"), e a luz da janela cai no papel.
- **Manifesto:** as palavras saem do desfoque com a rolagem, há fotos dentro da linha e as notas na margem ficam ligadas por fios que se desenham.
- **Corredor das obras (2.0, 10/12/2026):** depois do manifesto, a rolagem atravessa um corredor em WebGL1 puro, com ~80 fotos e materiais nas paredes e névoa da cor do papel. Cada obra sai da parede, enche a tela com nome, conceito e "Abrir a obra", e a câmera atravessa a foto. Cota "z X,X m" e "0N / 04" no rodapé. Sem WebGL, vira lista.
- **Índice:** a seção "As mesmas quatro, em lista." Lista com cotas. A foto segue o cursor e inclina com a velocidade. O clique faz a foto voar até a página da obra (`#obra/<id>`), que tem ficha, conceito, galeria que derrete em WebGL, planta esquemática em SVG e "próxima obra". 4 obras: Pavilhão Lâmina, Capela do Campo, Termas de Pedra e Casa de Chá.
- **Janela com caixilho de aço (2.0):** montantes, travessas e peitoril sobre a foto.
- **Processo:** fica preso na tela, com 5 estágios da mesma obra: escuta (curvas de nível), croqui a lápis, desenho, maquete branca e obra. Tem varredura, régua e cotas.
- **Matéria:** estudo de luz. São 5 materiais (concreto, madeira, gnaisse, travertino e vidro canelado) com relevo de verdade. Dá pra arrastar o sol das 6h às 18h, e a janela com caixilho projeta luz, raios e poeira.
- **Duas janelas (3.0, da Solua):** antes do texto do estúdio, duas janelas recortadas no papel sobem em alturas diferentes, se alinham e se tocam ("2 vãos" vira "1 vão"). O vão cresce até a foto tomar a tela e "Estúdio" ocupa a largura. As duas mostram a mesma foto presa à tela, por isso se fundem sem emenda.
- **Maquete na página da obra (3.0, do Arbo):** a planta em SVG se desenha, sobe e vira uma maquete branca cortada em WebGL puro, gerada da própria planta: parede e caixa de vidro, torre pentagonal com a gota por dentro, blocos de pedra e tatames. Dá pra girar arrastando, e os pontos abrem a foto daquele lugar na galeria.
- **Estúdio, contato e rodapé:** o formulário monta a mensagem na tela e não envia nada (canais `@ateliernor.exemplo`). O relógio mostra SP e CPH. Cursor de cota mostra "L × A".

## Arquivos
- `index.html`: o site. Usa GSAP, ScrollTrigger e Lenis locais (`js/`), e as fontes Geist, Geist Mono e Spectral locais (`fonts/`).
- `img/`: imagens geradas por `ferramentas/preparar_imagens.py <pasta com hi/ e th/> img`. Os originais em alta ficam fora do repo.
- `ferramentas/arquivo_unico.py <saida.html> [largura] [qualidade]`: gera a prévia num HTML só. A prévia atual saiu com `900 44` e ficou com 1,9 MB.
- `atelier-nor-arquivo-unico.html`: abre offline no celular.
- `favicon.svg`, `404.html` e `robots.txt` (bloqueia o Google: é conceito).

## Profitize e React Bits
**3.0 (10/12/2026, "usa as 4 cópias que sobraram"):** Prumo, Arbo, Vistal e Solua (4 cópias; a semana zerou até 16/12). Pegos por seção (`pegar_secoes`), estudados pelos prints e pelo código no cache, e tudo recriado do zero no NØR: fio de prumo (Prumo), maquete cortada (Arbo), nome atrás do prédio e passe de cor (Vistal), duas janelas que se fundem (Solua).

**2.0 (10/12/2026, com ok do Davi pra gastar):** Margem (grátis), Maison e Nook (1 cópia cada). O código e os prompts ficam só em `~/.cache/gudev-profitize/`, nunca no repo. O que foi recriado do zero: o túnel de imagens do Margem virou o corredor das obras, e o caixilho de aço da Maison virou a janela. O Nook foi só estudado (traço de croqui que vira obra).

**v1:** nenhuma cópia gasta. Tudo foi recriado do zero a partir da descrição e da prévia: Maison (janela), Margem (marginália, índice com foto no cursor, método), Solua (abertura pelo furo) e Aster como referência de tom. Do React Bits, o código foi lido pelo MCP e reescrito do zero, sem cópia no repo: Crosshair (virou o cursor de cota), Scroll Reveal, Morph Slider (galeria), Refine Frame (processo), Light Rays (raios da janela), Noise (grão) e Magnet (botões).

## Falta
- Ver no celular de verdade.
- Algumas fotos ainda vêm de miniaturas de 500 px (o Commons deu 429 em série). Para subir no Netlify, baixar as originais e rodar `preparar_imagens.py` de novo.
