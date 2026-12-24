# 24 · Tutorial do Codex: como evoluir os sites (24/12/2026)

Codex, este arquivo é pra você. Leia inteiro antes de qualquer pedido que comece com **SITE:** ou **TREINO:**. O pedido do Davi é direto: seus sites ainda estão fracos. Abaixo está o motivo, medido nos seus dois trabalhos, e o caminho pra subir.

## 1. O que está errado hoje
Fotos do Varal (PR 324) e da estrutura Varal 2 (PR 326), em 1440 px. A 326 era rascunho sem arte, por pedido nosso: dela só conta a composição.

| O que aparece | Por que derruba | O que fazer |
|---|---|---|
| **Texto à esquerda, objeto à direita, fundo liso.** Nas 5 primeiras telas da 326 e nas 3 primeiras seções da 324, com o lado trocado uma vez | É o desenho mais repetido de site de IA. Depois da 2ª tela a pessoa já sabe a próxima | Cada seção com uma composição diferente (lista na etapa 2) |
| **O topo é o melhor e o resto cai.** Na 324 a lavadora some depois da 1ª tela e sobram camiseta, botão giratório e perguntas | A promessa da abertura não é cumprida | O objeto-herói fica até o pedido |
| **Um movimento só preso à rolagem** (a camiseta dobrando) | Fica site comum com enfeite | Movimento próprio em cada cena |
| **Nenhuma foto, textura ou lugar.** Azul chapado, creme chapado | Não parece um negócio que existe | Gerar imagem de cenário e material (etapa 3) |
| **Tela quase vazia.** Quadros 3 e 4 da folha da 324 | Vazio sem intenção parece página inacabada | Encher de escala: objeto grande, corte, close |
| **Objeto cortado pela caixa dele.** Braço da lavadora na cena 2 da 326 | Parece defeito | Objeto passa por cima da seção ou sai pela borda da tela, nunca por uma caixa invisível |
| **Tecido duro.** A camiseta dobra como papelão | O material entrega que é falso | Material se comporta como o de verdade ou aparece em imagem/3D |

**O que já é bom, e fica:** primeira tela que explica o negócio em 2 segundos, botão claro, texto curto, acessibilidade, arquivo leve, rolagem que volta.

Teste limpo não é qualidade. A 324 passou em tudo (0 erro, 0 estouro) e mesmo assim é fraca. A máquina mede defeito; o que falta é direção de arte.

## 2. As 7 etapas, cada uma com trava
Resumo do `20-PROCESSO-OBRIGATORIO.md`. Sem a prova da trava, não passe adiante.

### Etapa 1: ver antes de inventar
- Abra no navegador e fotografe, em 390 e 1440 px: `sites/911-edicoes/` (a régua), `sites/varal-claude/` (a sua própria estrutura construída de outro jeito) e um site do repo próximo do nicho.
- Leia o topo do `03-PADRAO-DE-SITE.md`, a lista de WOWs usados e o nicho no `GUDEV_MASTER_KNOWLEDGE.md`.
- Estude 5 referências. Se não conseguiu abrir uma, diga; não descreva o que não viu.
- **Trava:** tabela com o que viu → número medido → onde entra.

### Etapa 2: direção no papel
Escreva `DIRECAO.md`: a ideia em uma frase, o objeto-herói, 6 a 10 cenas e 3 WOWs novos. **Cada cena usa uma composição desta lista, sem repetir em seguida:**
1. Imagem na tela inteira com texto pequeno num canto.
2. Close extremo do material (a pessoa vê a trama, a gota, a brasa).
3. Título gigante com o objeto passando na frente e atrás das letras.
4. Objeto que cresce até virar o fundo da cena seguinte.
5. Trilho de lado, com peças de tamanhos diferentes.
6. Vista de cima, como uma mesa de trabalho.
7. A câmera atravessa algo (porta, tambor, vidro) e sai em outro lugar.
8. Tela dividida que se abre ou se fecha.
9. Só tipografia, uma frase, muito espaço, de propósito.
- Texto de um lado e objeto do outro: **no máximo 1 vez no site**.
- **Trava:** troque o nome do negócio por outro ramo. Se a direção ainda serve, refaça.

### Etapa 3: imagens antes do código
É aqui que você mais ganha. Siga o `25-IMAGENS-COM-GPT.md`.
1. Uma **imagem-guia** da cena principal (luz, cor, material).
2. Uma imagem de estudo **por cena**, usando a guia como referência. Skill: `imagegen-frontend-web`. São estudo de composição, não vão pro site.
3. As **peças finais**: fundo sem texto, objeto recortado com transparência, textura.
- Olhe os estudos lado a lado. Dois parecidos: refaça um.
- Sem ferramenta de imagem no ambiente: diga isso no começo, escreva os pedidos em `IMAGENS.md` pro Davi gerar e pare nesta etapa. Não troque por desenho em SVG calado.
- **Trava:** folha com todos os estudos, salva em pasta temporária e mostrada na conversa.

### Etapa 4: a peça difícil primeiro
Faça só o WOW principal, isolado. Fotografe em 0, 25, 50, 75 e 100% da rolagem, descendo e subindo.
- **Trava:** parado em 50%, o quadro serviria de cartaz? Se não, volte.

### Etapa 5: o site inteiro
- O herói continua em cena até o pedido. O fim de uma cena é o começo da próxima, sem corte e sem fade no lugar de transformação.
- Movimento com peso: acelera e freia, coisa pesada demora mais que coisa leve.
- Texto é HTML, nunca dentro da imagem.
- Um pedido de verdade abre o WhatsApp com a mensagem montada.

### Etapa 6: olhar com raiva
Rode `node gudev/ferramentas/inspecao_visual.js sites/<nome>` e **abra as folhas**. Dê nota de 0 a 10 pra **cada tela**: hierarquia, composição, material, acabamento, surpresa.
- Tela abaixo de 8: conserte **essa tela** e fotografe de novo. No mínimo 2 voltas completas.
- Ponha a sua folha ao lado da folha do 911. Escreva as 3 maiores diferenças e resolva.
- Grave a rolagem em vídeo e assista, se o ambiente permitir. Foto parada não mostra travada.
- **Trava:** folhas de antes e depois, com o que mudou.

### Etapa 7: entregar com honestidade
PR com: folha final, 3 WOWs, a tela mais fraca, o que não foi testado, o modelo usado, quais imagens são geradas e o que falta confirmar com o cliente.

## 3. Proibido
- Grade de cartões iguais, selo pequeno em cima de todo título, degradê roxo, brilho solto, linha decorativa.
- Texto que só aparece subindo, contado como animação.
- Fundo liso em mais de 2 cenas seguidas.
- Carro, comida ou pessoa desenhada em SVG.
- Imagem gerada apresentada como loja, produto, equipe, cliente ou resultado real.
- Avaliação, número, preço ou endereço inventado.
- Copiar código ou prompt de Profitize, MotionSites e Originkit. O repo é público.
- Dizer "pronto" sem ter olhado as fotos.

## 4. Treinos, um por vez
Quando o Davi mandar **TREINO: n**, entregue em `experiments/codex/<n>-<nome>/`, num PR só. Só passa de nível com nota 8 dele.

1. **Uma tela.** Padaria fictícia, só a abertura: imagem gerada em tela cheia, título e botão. Treina luz e composição.
2. **Três telas, três composições.** Mesma padaria, uma imagem-guia pras três. Treina variar sem perder a unidade.
3. **Um objeto, uma transformação.** Um pão que assa conforme a rolagem, indo e voltando. Treina continuidade e material.
4. **Emendas.** Junte 2 e 3 sem nenhum corte seco entre as cenas.
5. **Varal 3.** Refaça a lavanderia com as 7 etapas, sem olhar o código do `varal-claude`. Compare as folhas no fim.

## 5. Aprender entre uma tarefa e outra
Você não lembra da conversa anterior. No fim, registre em `MEMORIA-CODEX.md`, em até 4 linhas: **o que o Davi reprovou → por quê → a regra nova**. Erro que aparecer 2 vezes vira linha na tabela da seção 1.

## Pro Davi: textos pra colar
No app do ChatGPT, em **Codex**, com o repo `Men-kent` e o modelo **GPT-6.3 Astra** no esforço mais alto que aparecer. A documentação da OpenAI mostra **Light e Medium** pro Plus: use Medium.

**Começar o treino:**
> TREINO: 1. Leia o AGENTS.md, o gudev/24-TUTORIAL-CODEX.md e o gudev/25-IMAGENS-COM-GPT.md inteiros. Antes de programar, me diga: (a) se você tem ferramenta de gerar imagem neste ambiente, provando com uma imagem de teste; (b) os 3 erros dos seus sites anteriores que vai evitar aqui. Depois siga as travas e me mostre as fotos de cada etapa.

**Site novo:**
> SITE: [nome], [ramo] em [cidade]. Quem compra: [público]. A pessoa tem que [pedir, agendar, orçar]. Dados reais: [o que tiver]. Siga as 7 etapas do gudev/24-TUTORIAL-CODEX.md. Pare no fim da etapa 3 e me mostre a direção e as imagens antes de programar.

**Quando vier fraco (não peça "melhora"):**
> A tela [número] está fraca porque [vazia / igual à anterior / parece desenho / sem movimento]. Abra a foto dela ao lado da mesma parte do sites/911-edicoes, me diga as 3 diferenças, refaça só essa tela e me mostre antes e depois.

O que mais muda o resultado é **parar na etapa 3**: corrigir uma imagem é bem mais barato que corrigir um site pronto.
