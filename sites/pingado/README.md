# Pingado · landing page de cafeteria (conceito)

Feito em 11/12/2026 a partir do vídeo do @devppe ("Como vender sites para cafeterias": landing "BODRIN" do Pinterest + prompt mestre). O prompt veio com `[Nome/Nicho da Empresa]` em branco, então a marca é **fictícia**. **Conceito, nunca case.**

- No celular: https://claude.ai/artifact/EKqYp9NzBmKL1vqAohF3P4
- Prévia offline: `pingado-arquivo-unico.html` (~1,1 MB). Gerar de novo: `python3 sites/pingado/montar.py`.
- Tudo que muda de cliente pra cliente está no bloco `DADOS · TROQUE AQUI` do `index.html`.

## O que tem (da referência: fundo chocolate, título pêssego grosso, botões ciano, cards de produto, "A marca é isso" com 4 números em volta do copo)
1. **Topo = vídeo do Davi** (Google Flow, copo Pingado com coroa de café de verdade; `video/pingado-respingo.mp4`, 450×800, 570 KB, loop): toca sozinho, **arrastar volta/avança o respingo**, toque faz a gota cair de novo. O respingo feito em código foi reprovado ("tá muito podre") e saiu.
   O **copo 3D feito em código** (Three.js) ficou só em "O Pingado é isso" e nas fotos do cardápio, com a luva kraft e o logo serifado igual ao do vídeo.
2. **Nome no copo**: digitou o nome, ele aparece escrito à mão na luva do copo 3D e o copo vira de costas pra mostrar. O nome vai junto no pedido.
3. **"Qual é o seu café?"**: 3 perguntas; cada resposta despeja uma camada no copo em corte e o resultado vai direto pra comanda.
4. Cardápio com tamanhos P/M (fotos = renders do próprio copo 3D), item voa até a comanda, **comanda que manda o pedido pronto pro WhatsApp** (itens, tamanho, leite, nome, total).
5. Prova social em **leque de cartas** (Card Fan Carousel do Profitize, grátis, recriado), dúvidas que quebram objeção, CTA final.
6. **Rodapé com o nome em retícula** que foge do dedo e esquenta pro ciano (Halftone Wordmark Footer do Profitize, grátis, recriado).
7. React Bits reescrito em JS puro: Rotating Text na 2ª linha do título ("do seu jeito, / sem fila, / com seu nome,"), Circular Text girando em volta do botão do WhatsApp, faixa na velocidade da rolagem.

Nenhuma cópia semanal do Profitize gasta (os 2 itens eram grátis). Código deles e prompt nunca no repo: só os números, código nosso.

## Exemplo / falta confirmar (cliente real)
- **WhatsApp é o da GuDev** (`5511964650141`): trocar pelo da cafeteria.
- Nome, logo e cores da marca; cardápio e **preços** (todos "exemplo").
- **Avaliações** são ilustrativas (marcadas "exemplo"): trocar pelas reais do Google, com autorização; se ficar vazio, a seção some.
- Endereço, horário, se tem leite vegetal sem taxa e Pix na retirada (selos do topo).
- Fotos reais da casa, se quiser somar ao copo 3D.

## Verificado (Playwright, Chromium com GPU por software)
390/768/1024/1440 sem erro no console e sem rolagem lateral; arrastar/tocar no copo, adicionar ao carrinho, gaveta da comanda com total, nome no copo, quiz, leque, sanfona, rodapé reagindo ao mouse, movimento reduzido. **Não verificado:** celular de verdade (toque e desempenho em GPU real).
