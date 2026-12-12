# Aula 6 · Polimento e redesign

**Em uma frase:** a diferença entre bom e premium está nos últimos 10%, e redesign se faz numa ordem certa.

## Ordem do redesign (`gudev/06`, "Reformular")
1. Print do **antes** em 390 e 1440
2. Listar problemas separando **"quebra"** de **"gosto"**
3. Preservar marca, textos, links, campos e tudo que funciona
4. Mudar nesta ordem: **tipografia → cor → espaço/enquadramento → estados → componentes**
5. Print do **depois** nas mesmas larguras e escrever o que mudou e por quê

Por que essa ordem: tipografia e cor mudam 70% da percepção com 10% do trabalho. Começar pelos componentes é refazer tudo duas vezes.

Caso real: Renan 3.0 → 4.0 "Quiet Luxury Medical". Identidade inteira nova sem tirar nada que funcionava.

## Polimento (`gudev/03`)
- Favicon (32 px) + `apple-touch-icon` (180 px)
- Títulos com `text-wrap:balance` e `clamp()`
- Imagens no tamanho certo, `width`/`height`
- Contraste 4.5:1, foco de teclado visível, ordem do Tab certa
- Todo botão testado, nenhum `href="#"`
- `[hidden]{display:none!important}` no começo do CSS (King Lanches: `hidden` não esconde se a classe tem `display`)

## Estados (o que template esquece)
Todo componente tem: normal, hover (bônus, nunca o único jeito), pressionado (resposta em < 0,4 s), foco, desabilitado, vazio, erro, carregando. Comanda vazia, formulário com erro, imagem que não carregou: tudo desenhado.

## Tirar um enfeite
Antes de entregar, revisar e **tirar um enfeite** (`gudev/03`). Se a dúvida é "isso tá a mais?", tá.
A skill `impeccable` tem os comandos pra isso: `quieter` (baixar o barulho), `typeset`, `colorize`, `polish`.

## Critique antes de mostrar
`/impeccable critique` e as perguntas do módulo 01 aula 6. Escrever no README o que ficou fraco.
