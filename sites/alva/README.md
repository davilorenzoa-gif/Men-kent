# Alva · Voos de balão (conceito)

Pedido do Davi (15/12/2026): "Faz um site com o céu em CSS puro".

**Marca fictícia. Conceito, nunca case.** Boituva-SP foi escolhida porque é onde se voa de balão em SP; a Alva não existe.

## O que tem
- **O céu inteiro é CSS**: gradientes em camadas, estrelas em `box-shadow` (geradas em Python), sol em `radial-gradient`, nuvens em bolhas de gradiente, morros em `clip-path`. As cores são propriedades `@property` animadas por `@keyframes amanhecer`, ligadas à rolagem com `animation-timeline: scroll(root block)`. Nos navegadores sem isso, o JS só muda o `animationDelay` (a animação continua sendo CSS).
- Relógio de 04:40 a 07:20 e altímetro de 0 a 1.000 m que acompanham o céu.
- **3 WOWs:**
  1. Céu que amanhece com a rolagem, só CSS (noite → aurora → sol).
  2. Mar de nuvens: o balão atravessa a neblina (véu) e sai por cima do mar de nuvens.
  3. **Segure o queimador**: chama, brilho e som sintetizado; com física, o balão sobe até 300 m e libera a reserva.
- Roteiro preso na tela com a régua de horários (04:50 encontro → 07:00 pouso e brinde, **horários de exemplo**).
- Reserva: próximos 4 dias de fim de semana, pessoas (1–8; 1–4 no exclusivo), compartilhado/exclusivo, cartão de embarque, WhatsApp (**da GuDev**, 5511964650141). Sem preço.

## Fotos
Image Catalog (Flickr), **CC0**, ampliadas 4x com `gudev/ferramentas/nitidez_ia.py`. O balão foi recortado com `recortar_fundo.py` (alfa reaplicado depois da ampliação).

## Montar o arquivo único
`python3 sites/alva/montar.py` → `alva-arquivo-unico.html` (0,57 MB).
Não usar `arquivo_unico.py` aqui: ele reduz as fotos a 560 px e tira o alfa do balão.

No celular: https://claude.ai/artifact/U2pQdsg7RFhFvmWYjJ2Aci

## Verificado
Playwright em 1440×900 e 390×844 (sem erro no console, sem rolagem lateral, queimador testado, link do WhatsApp). **Não verificado:** 768/1024, o caminho sem `animation-timeline` num navegador real e o celular de verdade.
