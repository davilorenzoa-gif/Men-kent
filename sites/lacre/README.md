# Lacre (conceito GuDev, 02/12/2026)

Adega de bairro **fictícia**, feita pra mostrar o que dá pra fazer com os efeitos do Originkit convertidos pro nosso padrão. **Conceito, nunca case.**

Abrir: `index.html` (arquivo único, 848 KB, fotos e código dentro; só as fontes vêm do Google).

## Os 3 WOWs
1. **Lacre de cera no topo:** a cera pinga, assenta e o sinete carimba o "L". A luz corre na cera seguindo o mouse (no celular ela passeia sozinha). Base: Originkit *Wax Seal*, com o material trocado de ouro polido pra cera.
2. **Tosta do barril:** aduelas de carvalho desenhadas em código. Passar o mouse abre um buraco em brasa; tocar queima a madeira inteira pro próximo ponto (cru → leve → média → forte → a taça), com o que cada tosta dá no vinho. Base: Originkit *Liquid Burn Reveal*, virou sequência e funciona no toque.
3. **Feche sua caixa:** escolhe 3 garrafas, elas descem no engradado, a fita passa e o lacre carimba **as iniciais do cliente** na cor que ele escolher (bordô, verde, dourada). Pedido vai pro WhatsApp (no conceito, pro da GuDev).

## Paleta e fontes
Carvalho `#1e1612`, papel `#efe8dc`, cera `#7b1a26`, latão `#b4925a`, verde garrafa `#1f3a30`. Bodoni Moda (títulos, cara de rótulo) + Manrope (texto).

## Como editar
- Código em `src/` (`app.ts` = textos, vinhos e níveis da tosta; `pagina.html` = layout; `madeira.ts` = as aduelas; `cera.ts` e `brasa.ts` = efeitos).
- `src/cera-base.ts` e `src/brasa-base.ts` são o código original do Originkit e **não sobem pro GitHub** (repo público, licença). Pra recriar: `bash ferramentas/puxar-originkit.sh` (gasta 2 da cota de 10/dia; precisa da chave salva no ambiente).
- Montar: `npm install` e `node build.mjs`.

## Fotos
Unsplash (ilustrativas): taça com uvas, prateleira, vinho sendo servido, tábua de degustação, brinde. A prateleira mostra rótulos de terceiros: trocar se virar post.

## QA (02/12)
Playwright em 390, 1024 e 1440: lacre carimbando, tosta nos 5 pontos (clique e botões), caixa com 3 garrafas + iniciais + link do WhatsApp, sem rolagem lateral, sem erro no console. Não testado em celular de verdade (WebGL pesado no lacre: conferir no aparelho).
