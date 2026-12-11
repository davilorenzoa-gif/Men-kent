# Laboratório MotionSites (King Lanches)

Estudo interno de 11/12/2026: os 4 padrões que aprendi lendo os prompts grátis do MotionSites, recriados do zero com a King Lanches de exemplo. **Não é proposta pra King** e nada aqui é código, imagem ou texto do MotionSites. Regras e curadoria: `gudev/16-REFERENCIA-MOTIONSITES.md`.

## Os 4 capítulos
1. **Copo de vidro preso que refrata a página** (do Hot Sauce)
   - Three.js r160: as 3 telas do capítulo são texturas de canvas em planos 3D.
   - Copo americano em `LatheGeometry`, com 12 gomos em arco: casca aditiva (só reflexo) + líquido com `transmission` (é ele que refrata).
   - Letreiro KING ↔ LANCHES com troca líquida em S (shader), sozinho a cada 4 s no topo ou no toque.
   - Botões e títulos sólidos numa camada HTML na frente.
2. **Vitrine com rastro** (do Cold Brew Can Slider)
   - 4 lanches recortados; o que sai acelera e o que entra freia, com fantasmas acima de 750 px/s.
   - "Pôr na comanda" voa em arco até a comanda, que amassa e conta.
   - Setas, tracinhos, teclado, deslizar e autoplay só com a vitrine na tela.
3. **Raio-X por camadas** (do Pancake Café): no Frango Crispy, a faixa sob o dedo fica, as outras lavam no creme, e uma etiqueta mostra o nome.
4. **Título que decifra + comanda que acende** (do Soda Bottles): 3 passos presos à rolagem, cada um com borrão, barras, título decifrando, varredura branca e risco de luz.

A comanda do topo abre o WhatsApp da King com os itens.

No celular: https://claude.ai/artifact/BBuntRGmLKMfvQn6tqfVpQ

## Dados
- Tudo vem de `sites/king-lanches`: slogan, horário (18h30 às 23h), combo + R$ 15, preços (Frango Crispy 45, King Pepper 55, King Picanha 52, King Carnívoro 48, Misto quente 20, Churrasco 42).
- Fotos ilustrativas (Unsplash), as mesmas do site da King.
- O copo americano é genérico, sem marca nem bebida nomeada.

## Arquivos
- `index.html`: o laboratório. Precisa de servidor local por causa do importmap.
- `montar.py`: gera `motionsites-lab-arquivo-unico.html` (1,7 MB, abre offline). Embute imagens, fontes, Lenis e o Three.js num importmap com data URL.
- `vendor/`: Three.js 0.160.0 (`three.module.min.js`, `RoomEnvironment.js`) e Lenis 1.1.13, ambos MIT (licenças na pasta).

## QA (11/12/2026)
- **Verificado:**
  - Playwright em 1440×900 e 390×844, com capturas de cada capítulo e da troca no meio;
  - console sem erro, sem rolagem lateral;
  - topo troca de cor sozinho sobre fundo claro.
- **Não verificado:**
  - celular de verdade (desempenho do `transmission`);
  - 768 e 1024;
  - movimento reduzido.
