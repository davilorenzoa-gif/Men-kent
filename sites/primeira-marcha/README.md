# Primeira Marcha 2.0 · passeio de Fusca na Serra do Rio do Rastro (conceito, nunca case)

Empresa **fictícia**, serra real. A 1.0 (serra toda em 3D, `v1/`) o Davi achou com "cara de jogo barato". Na 2.0 **a paisagem é foto de verdade** e só o Fusca é feito no computador.

- Abrir: `primeira-marcha-arquivo-unico.html` (offline). No celular, usar o link do artifact (no `CLAUDE.md`).
- Site: `index.html`, `estilo.css`, `rota.js`, `src/motor.js` (WebGL2 puro, sem biblioteca), `src/site.js`, `fotos/`, `fontes/`. Não tem build. Depois de mexer: `python3 montar.py`.

## Como foi feito
1. **Fotos livres** do lugar (Wikimedia). Pessoas, motos e placa de propaganda saíram com o LaMa (`ferramentas/lama.py`, `placa25.py`).
2. **Medir a câmera da foto** (horizonte, altura, lente, direção e força do sol) e renderizar só o carro no Blender com ela: `ferramentas/fusca.py` + `curva.json` / `mirante.json`. Piso que só recebe sombra; céu de HDRI.
3. `pacote.py` transforma os 52 quadros em webp com transparência. Entre um quadro e outro o site desliza e escala o carro pela perspectiva.
4. **Profundidade** (Depth Anything V2 Small, Apache 2.0) dá o movimento de câmera e faz a nuvem entrar pelo fundo.

## O que é real e o que é exemplo
Real: fotos, traçado (OpenStreetMap), altitudes, 6,9 km e 27 curvas com mais de 90°. Exemplo: marca, horários, cores disponíveis. As fotos são de dias diferentes. WhatsApp é o da GuDev.

## Licenças (rodapé obrigatório)
Fotos CC BY-SA 3.0 (Ffciscato, Antônio João, Ro Pimentel, Patricia Mendes) e 4.0 (Stanglavine): **a montagem feita em cima delas segue a mesma licença**. Pra cliente, trocar por foto do próprio cliente. Fusca de soujagah CC BY 4.0. HDRI `chapmans_drive` CC0.

## Limites conhecidos
O carro parado mostra a roda sem girar (calota lisa disfarça). Não conferido em celular de verdade.

## Conferido em 01/01/2027
Lighthouse celular 99/100/100, computador 100 (SEO 63 de propósito: `noindex`). Sem estouro de 320 a 1440 px. Formulário, cor nos dois lugares, sem JavaScript, reduzir movimento, rolagem ida e volta, arquivo único sem internet.
