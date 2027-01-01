# Primeira Marcha · passeio de Fusca na Serra do Rio do Rastro (conceito, nunca case)

Empresa **fictícia**. A serra é real. Feito em 01/01/2027, depois do vídeo do Endless Road ("bora fazer a estrada brasileira com o Fusca").

- **Versão 1.0, guardada em `v1/`.** Abrir: `primeira-marcha-arquivo-unico.html` (3,6 MB, offline). Passa dos 2 MB da prévia do app: no celular usar o link do artifact (no `CLAUDE.md`).
- Site de verdade: `index.html` + `estilo.css` + `site.js` + `serra.js` + `img/` + `fontes/`.
- Mexeu no `src/`? `./build.sh <pasta com node_modules: three@0.170, esbuild@0.24, delaunator@5>` e `python3 montar.py`.
- Mudou a câmera da abertura? Refazer as 4 fotos de `img/` e `src/postes.json` com `ferramentas/poster.js`.

## O que é real e o que é exemplo
| Real (medido) | Exemplo |
|---|---|
| Traçado (OpenStreetMap), relevo, cor do solo por satélite | Marca, horários, comboio, cores disponíveis |
| 6,9 km, 802 a 1.415 m, 27 curvas com mais de 90° (contadas no traçado) | WhatsApp é o da GuDev |
| Posição do sol no vale (azimute 80°) | Postes a cada 34 m; placas de concreto e mureta são modelo |

## Trocar pra um cliente
`src/site.js` (WhatsApp e mensagem), `index.html` (textos), `src/tempo.js` (ritmo: metro da estrada e hora por rolagem), `src/roteiro.js` (planos de câmera), cores no `index.html`. Outra estrada do Brasil: `ferramentas/baixa.py` e `terreno.py`.

## Créditos obrigatórios (rodapé)
OpenStreetMap (ODbL), Terrain Tiles (Mapzen/AWS), Sentinel-2 cloudless 2016 da EOX (CC BY 4.0), Poly Haven (CC0), Fusca de soujagah (CC BY 4.0, alterado).

## Conferido em 01/01/2027
Lighthouse celular 98/100/100, computador 100/100/100 (SEO 63 de propósito: `noindex`). axe 0. Sem estouro de 320 a 1920 px. Formulário, teclado, sem JavaScript, reduzir movimento, `?embed`, rolagem ida e volta.
**Não conferido:** fluidez em celular de verdade (aqui não há placa de vídeo). O 3D pesa 3,2 MB, baixado só no primeiro gesto, e baixa a resolução sozinho se o aparelho engasgar.
