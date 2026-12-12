# Aula 1 · Um HTML só

**Em uma frase:** site de comércio é um `index.html` com CSS e JS dentro, porque sobe direto no Netlify, abre rápido no 4G e o Gu edita sem build.

## Por quê (`gudev/03`, Técnica; `gudev/05`, Design)
- Sobe arrastando a pasta pro Netlify (`proposta-<nome>.netlify.app`)
- Nenhum passo de build pra quebrar
- O Gu (e o Claude da próxima conversa) acha tudo num arquivo
- Mesmo se o cliente pedir React/TypeScript/Tailwind no briefing: fica em HTML único e a gente explica o porquê. Paleta, textos e seções do briefing a gente segue.

## A pasta de um site
```
sites/<nome>/
  index.html            o site
  img/  media/  fonts/  fotos, vídeos, fontes locais
  404.html  privacidade.html  robots.txt  sitemap.xml  _headers
  favicon-32.png  apple-touch-icon.png
  README.md             o que falta confirmar + o que ficou fraco
  <nome>-arquivo-unico.html   a prévia pro Davi
```
Exemplo completo: `sites/king-lanches/`.

## Dados no topo: "TROQUE AQUI"
Tudo que muda de cliente pra cliente num bloco só, no começo do script:
```js
/* ===== DADOS · TROQUE AQUI ===== */
const ZAP = "5511999999999";
const CARDAPIO = [
  { nome: "King Magnífico", preco: null }, // null = "a confirmar"
];
```
Preço que não sabemos é `null`, nunca chute. O que foi lido com dúvida fica num campo interno (`conferir`), nunca no site.

## Quando tem build
Projeto com Three.js grande ou muitos módulos: `src/` + `build.mjs` (esbuild) que gera o `index.html` (CURVA, Âncora). `DEV=1 node build.mjs` gera sem minificar (foi assim que acharam os erros de TDZ na CURVA). O resultado entregue continua sendo um HTML.

React só quando o projeto já é React (painel `sites/glassy-dashboard`, ORBIT).

## Antes de criar nome novo num HTML grande
`grep` o nome. Um `var faixa = {...}` novo apagou a função `faixa()` e quebrou a página inteira (King Lanches, `gudev/05`).
