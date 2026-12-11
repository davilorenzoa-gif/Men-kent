# Vitrine de pinos (11/12/2026)

Efeito GuDev feito do zero a partir da ideia do template **Meridian Runway** (HorizonX) que o Davi mandou em zip.
Nada do código, das fotos ou do texto do template entrou aqui: a licença do zip é **pessoal (não comercial)** e o repo é público.
O zip original não está no repo.

## O que faz
1. **Palco em roda:** 5 lanches recortados, o do meio em foco, os vizinhos menores e desfocados. Setas, ← →, arrastar de lado, marcadores com barra de tempo, troca sozinha (pausa no botão e quando o mouse está no palco).
2. **Pinos + câmera:** cada camada tem um pino numerado. Tocar no pino (ou no cartão dele) leva a câmera até o ponto (2,3x no computador, 2x no celular), com mira e leitura `X / Y / zoom` + nome. Tocar de novo, tocar fora, "Afastar" ou Esc volta. Os pinos mantêm o tamanho no zoom.
3. **Painel "Neste lanche":** a miniatura de cada cartão é **o próprio pedaço da foto ampliado** (lupa em CSS, sem foto extra). Opções (ponto da carne, com/sem) e "dobrar" (adicional com preço). Passar o mouse no cartão acende o pino e vice-versa.
4. **Comanda:** "Pôr na comanda" faz o lanche voar até o botão; a comanda soma, deixa mudar quantidade, monta a mensagem e abre o WhatsApp (ou copia).
5. Reduzir movimento: sem troca sozinha, sem voo, câmera sem transição.

## Trocar pra um cliente
Tudo no bloco `CONFIG` no começo do `<script>` do `index.html`:
- `casa`, `whatsapp`, textos, `trocaACada`, `zoom`/`zoomCelular`.
- `cenas`: foto recortada (WebP com transparência, ~1200 px de largura), preço e `pinos` com `x`/`y` em % da foto. Pra achar x/y: abrir a foto com uma grade de 10 em 10 % (foi assim aqui).
- **Loja de roupa:** cena = look, pino = peça, `opcoes` = tamanhos, `extra` = a peça com preço, `sobre: "Neste look"`, `rotuloDobrar: "Levar"`.
- **Ótica / oficina / moto:** pino = peça ou serviço (aro, lente; farol, freio), `extra` = serviço avulso.
- Cores no `:root` (`--brasa` é o destaque).

## Arquivos
- `index.html`: o efeito (HTML único, JS puro, sem biblioteca).
- `img/`: os 5 lanches recortados em 1200 px com ISNet (`gudev/ferramentas/recortar_fundo.py`, modelo do pacote npm `@imgly/background-removal-node`). **Fotos ilustrativas do Unsplash** (licença Unsplash), as mesmas da prévia da King Lanches, IDs em `sites/king-lanches/ferramentas/preparar_fotos.py`.
- `fonts/`: Barlow Condensed 800, Archivo 400/600, JetBrains Mono 500 (OFL).
- `vitrine-de-pinos-arquivo-unico.html`: prévia pra abrir no celular (635 KB, offline). A ferramenta `arquivo_unico.py` tira a transparência das fotos, então esta prévia foi feita com um script próprio (fotos em 900 px com transparência).

Nomes, preços e descrições dos lanches são **de exemplo** ("Chapa" é marca fictícia). O WhatsApp é o da GuDev.

## QA (11/12/2026)
Playwright em 390, 768 (com reduzir movimento) e 1440: sem erro no console, sem 404, sem rolagem lateral; pino → zoom centrado na mira; cartão → zoom; arrastar troca; teclado troca; dobrar soma; comanda monta a mensagem do WhatsApp; arquivo único sem nenhum pedido pra fora.
Não verificado: celular de verdade (falta o Davi abrir).
