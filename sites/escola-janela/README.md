# Escola Janela Aberta · conceito (16/12/2026)

Escola **fictícia**, feita a partir do render de teste da sala de aula no Blender (`gudev/aprendizados/sala-de-aula-blender/`). Pedido do Davi: "faz o site da escola com essa sala". Conceito, nunca case. WhatsApp é o da GuDev.

## Os 3 WOWs
1. **A rolagem entra na sala** (abertura): 72 quadros renderizados no Blender (Cycles), câmera da porta dos fundos até a lousa, presa na tela e com scrub que volta. Uma sequência deitada (1280×720) pro computador e uma em pé (576×1024) pro celular, cada uma com o próprio caminho de câmera. No fim, **o nome da escola é escrito a giz na lousa pelo site**, não pelo render: o Blender exporta os 4 cantos da lousa em cada quadro (`img/<h|v>/lousa.json`) e um SVG é colado na lousa por homografia (`matrix3d`), com filtro de giz. Trocar o nome não exige renderizar de novo.
2. **Mural de cortiça** (meio): cada bilhete é uma parte da escola; arrastar e soltar arremessa e ele volta pro lugar com mola (números do **Folio** do MotionSites: x/y 120/17, rotação 120/15, 4 subpassos, dt máx. 0,033, soltura = velocidade×60, toque < 6 px abre); toque abre o bilhete como folha de caderno com botão pro WhatsApp.
3. **Lousa da visita** (interativo): lousa em canvas pra desenhar a giz com o dedo (4 cores, apagador em zigue-zague); o nome digitado é apagado e escrito a giz, e monta a mensagem (criança, série, período) pro WhatsApp. Referência: Profitize **Kite** ("lousa em que o mouse escreve a giz", curadoria do `15`), recriado do zero.

Apoio: "Um dia na escola" (trilho horizontal preso, avião de papel seguindo a rota tracejada pelos horários, relógio de parede 07:00 → 17:30) e rodapé "Até amanhã!" escrito pelo giz com a rolagem.

## Arquivos
- `index.html`: o site. Dados no topo do script em **TROQUE AQUI** (nome, linhas da lousa, WhatsApp, séries, bilhetes, horários, dúvidas) e cores no topo do CSS.
- `img/h`, `img/v`: quadros WebP + `lousa.json`.
- `preparar.py <png_h> <png_v>`: PNG do Blender → WebP.
- `montar.py [largura] [qualidade] [passo]`: gera `escola-janela-arquivo-unico.html` (metade dos quadros, menores, pra caber em ~2 MB). No celular, preferir o artifact (todos os quadros).
- Render: `gudev/aprendizados/sala-de-aula-blender/anim.py` (`LOUSA_SITE=1 SO_CENA=1 blender -b -P anim.py -- <modelos> <texturas> <fontes> <saida> 1280 720 14 72`). ~45 s por quadro em 4 núcleos.

## Tudo de exemplo (escola fictícia)
Textos dos bilhetes, horários do dia e respostas das dúvidas são de exemplo e estão marcados na página. Nenhum número, avaliação ou depoimento inventado. Pra uma escola real: nome, endereço, séries, horários, fotos/visita, número de alunos por sala, preço só se a escola quiser.

## Autocrítica
- **Parece template?** Não: a sala é o site, o nome é escrito na lousa da cena e os gestos (bilhete, giz, avião de papel) são de escola.
- **Fraco:** cadeiras de plástico azul (único modelo escolar do Poly Haven); o render a 14 amostras pode ter leve tremor do removedor de ruído entre quadros; som não tem.
- **Não verificado:** celular de verdade (só Playwright 390/1440), iPhone, FPS real.
