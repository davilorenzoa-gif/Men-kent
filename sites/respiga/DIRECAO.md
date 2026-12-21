# RESPIGA · direção (processo obrigatório, `gudev/20`)

Pedido do Davi (21/12/2026): "faz um site usando tudo que você sabe. Além do Profitize, usa o Tripo (3D). Busca referências na web, Instagram, Pinterest." Nicho escolhido por mim: **marcenaria** (nunca feito na GuDev; o Tripo vai melhor em objeto fosco que em lataria brilhante, lição do NOVANTA). Marca **fictícia**: conceito, nunca case.

*Respiga* = a "língua" de madeira que entra no furo (mecha) num encaixe. É o nome e é a ideia.

## 1. Referências (estudadas; 2 medidas com `extract-style`)
| Referência | Detalhe observado (número medido) | O que ensina | Onde entra |
|---|---|---|---|
| **Woodwrights** (Studio Almond, Awwwards Honorable Mention 03/10/2026), medido a 1440 | Serifa Plantin 500 em 22–28 px e grotesca Monument 12–13 px (caixa alta 12 px, tracking 0,04em); fundo #fbfbf9 (34%) e areia #e8dfd0 (7%); tinta #262525; margem 40 px, conteúdo 1360 px; **sem raio nem sombra**; "Our approach" como lista 01–04 em 12 px | Marcenaria premium fala baixo: tipo pequeno, muito ar, a madeira é a cor | Tokens de cor e tipo, lista numerada do processo, botões retos |
| **ekomia** (Awwwards Nominee 06/02/2026, Three.js + configurador 3D), medido a 1440 | Fundo #f5f4f1 (71%) + #edece7; título serifa 32–40 px / 1,2, corpo grotesca 18 px / 1,5; conteúdo 1296 px (margem 72 px); 19 seções alternando foto inteira e texto + foto em 2 colunas; ícones de traço fino (cadeira, tábua) | Configurador com madeira de verdade + ritmo cheio/vazio | Seção "Escolha a madeira" e ícones de traço |
| **Ravel / Knitwear** (MotionSites, grátis, prompt lido inteiro) | Um fio vermelho atravessa a página "logo à frente do leitor" (dashoffset por `scrollY + 72% da tela`); bolinha no trilho da direita gira `p × 900°`; rolagem suavizada com τ = 0,1 s; linhas de texto sobem com atraso `0,18 × n` e saem com `b²`; o filme **freia onde entra o texto** (curva Hermite com trechos planos) | Uma linha só costura o site inteiro; a rolagem desacelera onde há leitura | A **linha de giz vermelha** do marceneiro costura a página; lápis de carpinteiro no trilho; números de entrada do texto |
| **Nook** (Profitize, já é nosso, prompt lido inteiro) | Maquete 3D com desfoque de miniatura (28 amostras), troca de projeto: desfoca e encolhe em 0,42 s, troca no auge, volta em 0,8 s; arrasto 2,4 rad por largura de tela, fica onde soltou; "marcenarias: trocando as maquetes pelas peças em 3D" | O objeto 3D é a página; troca sem fade (no auge do borrão) | Troca de madeira com desfoque no auge; arrasto da cadeira |
| **Heritage Grove** (MotionSites, grátis, rodapé) | Entrada `rise-in` 0,72 s `cubic-bezier(.22,1,.36,1)`, 14 px, cascata de 0,08 s por coluna; no celular a imagem vira item depois do texto, nunca `cover` zoom 2,5x | Rodapé calmo e escalonado; celular recompõe em vez de cortar | Rodapé e entradas de texto |
| **Exploded Sneaker Slider** (MotionSites, premium, só a prévia) | Produto aberto em peças com rótulos | Vista explodida como forma de explicar o feito à mão | Montagem encaixe por encaixe |

Pinterest (pastas do Davi via Zapier): as pastas novas (J, Heve) são de desenho e anime; nada de site. Instagram: token da Meta expirado (não usado).

## 2. Direção
**Frase:** quem chega traz uma sala sem cadeira boa, monta a cadeira peça por peça, escolhe a madeira e passa o óleo com o dedo, e sai com o pedido pronto no WhatsApp com as iniciais gravadas a fogo.

**Ideia central:** a **linha de giz** do marceneiro. Antes de qualquer corte, ele estica um fio com giz e bate na tábua: fica a linha reta. No site, a abertura é essa batida, e a linha vermelha continua costurando a página até o pedido.

**3 WOWs** (nenhum repete os do `03`):
1. **Bater a linha** (abertura): o fio se estica com o carregamento real, o dedo/mouse puxa e solta, ele vibra, estala e deixa a linha de giz com poeira; o site nasce dela. *De: Ravel (um fio só) + o ofício.*
2. **Encaixe por encaixe** (meio, preso à rolagem, scrub que volta): a cadeira do Tripo, em peças, chega explodida e cada peça entra no lugar com o nome do encaixe. *De: Nook (objeto 3D é a página) + Exploded Sneaker.*
3. **Madeira e óleo** (interativo): 4 madeiras brasileiras trocam a cadeira com veio feito em shader (veio no espaço do objeto: a madeira "atravessa" a peça), e o dedo passa óleo na cadeira (escurece e ganha brilho onde passou). *De: ekomia (configurador) + o ofício.*

Extras com gesto: palhinha que se tece na rolagem; iniciais **gravadas a fogo** no bloco da madeira escolhida (vai no pedido); lápis de carpinteiro no trilho de progresso.

**Não vai ter:** vídeo de fundo, foto de banco de marceneiro sorrindo, preço, prazo, "feito com amor", depoimento.

## 3. Tokens (no topo de `index.html`, `:root`)
- **Tipo:** Crimson Pro (serifa variável, a mais próxima livre da Plantin medida) pros títulos, gigante (clamp até 168 px) ou pequena (22–28 px), nunca médio; Schibsted Grotesk 12–15 px pros rótulos e corpo. OFL, locais.
- **Cor:** papel #f3ede3 (entre #fbfbf9 e #e8dfd0 medidos), serragem #e6dccb (superfície), tinta #221c16, apagado #6b5f52, **giz #c8371f** (o vermelho do lápis/giz de carpinteiro, único acento). Contraste giz sobre papel 4,9:1 (AA pra texto ≥ 14 px bold).
- **Materiais:** cadeira = modelo do Tripo (gerado em 21/12/2026, conta do Davi), sem textura; a madeira é shader. Ambiente = luz de estúdio em código. Sem fotos de terceiros.
- **Composição:** quadro 1440×900 / 390×844; margem 40 px (Woodwrights) e 20 px no celular; conteúdo até 1360 px; sem raio, sem sombra.
