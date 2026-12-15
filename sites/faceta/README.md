# FACETA · lapidação brasileira (conceito GuDev, 15/12/2026)

Experiência-teste do `CLAUDE-ULTIMATE`: ateliê **fictício** de lapidação. A rolagem corta uma pedra bruta 3D em 6 cortes de laser até a gema aparecer, ensina a anatomia de um brilhante, compara 4 pedras do Brasil, tem o teste da luz (segurar) e termina numa encomenda que monta a mensagem pro WhatsApp **da GuDev**. Corte e luz em código. **2.0:** som do ateliê sintetizado (botão "Som") e a seção **05 · Na lupa** com fotos reais das 4 pedras (licença livre, crédito na seção) que abrem de dentro da gema 3D, com lupa 10×. **Conceito, nunca case.**

- Prévia num arquivo só: `faceta-arquivo-unico.html` (1,35 MB, abre offline).
- Direção e os 5 papéis: `DIRECAO.md`. Auditoria, números e o que não foi verificado: `AUDITORIA.md`. Prints: `qa/computador-1440.jpg`, `qa/celular-390.jpg`.

## Como montar
```
npm i --prefix /tmp/fx three@0.170.0 esbuild
NODE_PATH=/tmp/fx/node_modules node build.mjs   # js/main.js + js/cena.js
python3 montar.py                               # arquivo único
node qa/poster.js                               # refaz os pôsteres a partir da cena (?poster=1)
node qa/capturas.js 1440 900 d                  # prints de cada momento + erros do console
```

## Onde mexer
- Som: `src/som.js` (tudo sintetizado; volumes em `laser()`, `brilho()`, `sino()`). Onde cada som toca: procure `som.` em `src/main.js`.
- Fotos da lupa: `src/fotos.js` (arquivo, ponto de foco, nota, crédito) + `img/fotos/*.webp` (2000 px, ampliadas 4× com `gudev/ferramentas/nitidez_ia.py`).
- Pedras (texto e dados): `PEDRAS` no topo de `src/main.js`; cor/refração no 3D: `PEDRAS` em `src/cena.js`.
- Enquadramento de cada momento: `estados()` em `src/main.js` (x em fração da largura).
- Cortes: `planosLocal` e a profundidade final (0,60) em `src/cena.js`.

## Técnica
- Pedra: icosaedro subdividido com ruído em patamares (`flatShading`), veio em `onBeforeCompile`, **planos de recorte locais levados pro mundo a cada quadro**, interior (faces de trás) pintado como geodo, casca que se desfaz por limiar de ruído.
- Gema: brilhante gerado (anéis de 16 lados com meio passo), shader próprio com **refração por canal R, G, B** num cubo de estúdio (caixas de luz desenhadas em código e fotografadas por `CubeCamera`), reflexo de Fresnel e brilhos por faceta.
- Laser, faíscas e raios: mistura que soma a cor sem mexer no alfa do canvas (o fundo é CSS).
- Pôster tirado da própria cena (LCP), 3D só no 1º gesto, `compileAsync`, pausa quando a aba some, `prefers-reduced-motion` sem giro automático.
