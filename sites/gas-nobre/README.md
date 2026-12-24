# Gás Nobre · oficina de luminoso em neon (24/12/2026)

Estúdio **fictício**, feito pra treinar ferramenta nova. Conceito, nunca case. O WhatsApp da página é o da GuDev.

**A ideia:** neon aceso é laranja, a cor da GuDev. A luz do letreiro é o site inteiro: ilumina a parede, faz sombra e reflete no chão molhado.

| Trecho | O que acontece |
|---|---|
| Topo | O letreiro parte (pisca e firma). Puxe a cordinha pra apagar e acender. |
| Oficina | A rolagem dobra o tubo no fogo em cima do desenho, limpa, enche de gás e liga. |
| Cinco gases | Corredor na chuva: neon, argônio, hélio, criptônio e xenônio, cada um na cor e na poça. |
| Seu letreiro | Escreva o nome, escolha letra, gás, parede e tamanho. **Baixa um vídeo vertical do nome acendendo** ou pede no WhatsApp. |

**Link pronto pra lead:** `?nome=Bar%20do%20Zé&gas=xe&letra=maquina&parede=azulejo` (gases `ne ar he kr xe`; letras `cursiva fachada maquina`; paredes `tijolo boteco azulejo`).

## Técnica
- Three.js 0.188 com TSL, em WebGL2. `?webgpu` liga o WebGPU, **que não foi validado** (a placa simulada da nuvem não aguenta).
- `src/letras.js`: texto em fonte de traço único (EMS, OFL) vira linha contínua. `tubo.js`: linha vira vidro 3D. `painel.js`: o desenho borrado em 6 escalas é a luz da parede. `corredor.js`: chão e garoa. `video.js`: grava o MP4 com Mediabunny.
- Só redesenha quando algo muda.
- Refazer: `npm i three@0.188 mediabunny@1.66.8 esbuild` e `node build.mjs` (ou `node build.mjs unico`).

## Créditos
Texturas Poly Haven (CC0). Fontes EMS e Familjen Grotesk (OFL). Mediabunny (MPL-2.0). Fatos do neon: glossário do Getty. Nada gasto no Profitize, Tripo ou Buzzy.

## Conferido (24/12/2026)
- 390 e 1440 px tela por tela; 320 a 1440 sem estouro, alvo de toque ok, zero erro no console. Cordinha, teclado, som, formulário, link com nome e arquivo único sem internet: ok.
- Vídeo: 1080×1920, 180 quadros, com som (40 s pra gravar aqui, sem placa de vídeo).
- Lighthouse celular: acessibilidade 100, boas práticas 100, conteúdo principal em 0,9 s. **Desempenho 62**: 7,9 s de bloqueio montando o 3D sem placa de vídeo. SEO 60 é de propósito (página fora do Google).
- **Não conferido:** celular de verdade, iPhone, som de ouvido, WebGPU, e o verificador da Taste (passou do tempo, 170 s).

Prévia: https://claude.ai/artifact/F4rGeBbLTNNtMHy5kUybdM · arquivo único: `gas-nobre-arquivo-unico.html` (1,61 MB).
