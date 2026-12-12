# Aula 1 · O conceito nasce do negócio

**Em uma frase:** antes de abrir o editor, a gente responde "qual é o gesto desse ofício?" e o site inteiro vira esse gesto.

## Por que isso importa
O Davi e o Gu já reprovaram site com animação boa e layout genérico ("Anton + Inter, cards padrão": `gudev/05`, "Design"). O cliente local não compra efeito. Ele compra a sensação de "fizeram isso pra mim". Isso só acontece quando a ideia vem de dentro do negócio dele.

## A regra de ouro
> O WOW nasce do negócio, nunca da biblioteca. (`GUDEV_MASTER_KNOWLEDGE.md` §1)

A ordem é sempre:
1. **Qual é o processo ou o gesto do ofício?** Torrar, cortar, montar, carimbar, pintar, soldar.
2. **Qual é a metáfora do nome?** Tribunal, Drive, King, Oliveira.
3. **Só depois:** qual técnica mostra isso (Canvas, GSAP, WebGL, CSS)?

Se você começa pela técnica ("quero usar partículas"), acaba com um site que poderia ser de qualquer um.

## Três exemplos nossos, do jeito que foram pensados

| Negócio | Pergunta | Conceito | O que virou |
|---|---|---|---|
| Tribunal Barbearia (`sites/tribunal`) | O nome é uma metáfora pronta | **A barbearia é um tribunal** | Martelo abre a sessão, serviços viram artigos do "Código Capilar", fotos viram "juntada de provas", o pedido é um "retrato falado" que leva carimbo DEFERIDO |
| Drive Burguer (`sites/drive-burguer`) | Logo de velocímetro + "drive" | **Cinema drive-in** | Para-brisa com telão, cardápio "Em cartaz", "piscar o farol e pedir" |
| CURVA (`sites/curva`, conceito) | Qual é o processo do café? | **A torra** | A rolagem torra os grãos e desenha a curva, o moedor faz pó, a colher quebra a crosta |

Repare: em nenhum dos três a ideia é "um site bonito de hamburgueria". A ideia é uma **frase** que dá pra explicar pro cliente no Zap.

## O teste da frase
Escreva o conceito em uma frase de até 8 palavras. Se a frase servir pra outro comércio do mesmo nicho, ela não é conceito, é categoria.
- Fraco: "Hamburgueria moderna e suculenta." (serve pra qualquer uma)
- Forte: "O pedido é um filme no telão do drive-in." (só serve pra Drive Burguer)

## De onde tirar o conceito (só dado real)
- **O nome** (Tribunal, King, Oliveira, Mestre das Motos)
- **O logo e a fachada** (velocímetro da Drive Burguer, medalha da Oliveira)
- **O slogan real** (a maionese caseira da King Lanches)
- **O horário** (Oliveira: padaria de manhã, pizzaria à noite, virou o topo dividido dia/noite)
- **O processo** (torra, forja, montagem, aplicação)

Nada inventado: o conceito pode ser lúdico, os fatos não. Endereço, preço, avaliação e número vêm do Maps, Instagram ou cardápio (`CLAUDE.md`, "Regras que nunca quebram").

## Erro clássico
Conceito livre sem mostrar antes. O Lacre (adega) foi montado inteiro e reprovado: o Davi queria cena imersiva de tela inteira (`gudev/05`, "Lacre reprovado"). **Em conceito livre, mostra a direção (frase + 1 print ou cena) antes de construir o resto.**

## Checagem
- [ ] Tenho uma frase de conceito com até 8 palavras
- [ ] Ela não serve pra um concorrente
- [ ] Ela veio de um dado real (nome, logo, horário, processo)
- [ ] Consigo explicar em 1 mensagem de Zap
