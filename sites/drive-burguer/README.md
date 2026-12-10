# Drive Burguer · prévia de site (10/12/2026)

Hamburgueria, **lead**. Fonte: print do perfil do WhatsApp que o Davi mandou.
- WhatsApp **+55 42 9988-5409** (`wa.me/554299885409`), "Responde rapidamente"
- Horário do perfil: **18:00 às 23:00** (só apareceu o de hoje; dias da semana não informados)
- Endereço: **Av. General Carlos Cavalcanti, 85, Uvaranas, Ponta Grossa-PR, 84025-000**
- Categoria no perfil: "Outras empresas, Restaurante". "Empresa cadastrada desde abril 2020" (data do cadastro no WhatsApp, **não** usar como "desde 2020" sem confirmar).
- Logo: velocímetro com agulha vermelha, "DRIVE BURGUER" (redesenhado em SVG no código, função `logoSVG()`).
- Busca na web (10/12): não achei cardápio, Instagram nem iFood. **Cardápio = exemplo.**

## Arquivos
| O quê | Onde |
| --- | --- |
| Site (Netlify, base directory = `sites/drive-burguer`) | `index.html` + `img/` + `fonts/` + `404.html`, `privacidade.html`, `robots.txt`, `sitemap.xml`, `_headers`, `netlify.toml` |
| **Prévia v2 pro celular** (abre sem internet, 1,68 MB) | `drive-burguer-arquivo-unico.html` |
| Prévia v1 (drive-in, guardada) | `drive-burguer-v1-arquivo-unico.html` |
| Refazer a prévia | `python3 sites/drive-burguer/ferramentas/previa.py` |
| Refazer as fotos / ingredientes | `ferramentas/preparar_fotos.py` e `ferramentas/preparar_pecas.py` (ISNet) |
| **Cardápio, preços, dias, entrega** | bloco `DADOS · TROQUE AQUI` no `<script>` (`CONFIG`, `CARDAPIO`, `CURVA`) |

## v2 (10/12/2026, versão principal): "A chapa liga às 18h"
Pedido do Davi: "não está nada envolvente, usa ao máximo o Profitize e o React Bits". A v1 (drive-in) ficou só na prévia antiga.
Feita com 3 itens do **Profitize** (cópias gastas com ok do Davi; **o prompt não entra no repo**, tudo recriado do zero) + 2 do **React Bits**:
- Paleta: preto `#0a0a0a`, osso `#f2efe9`, cinza `#8f8d88`, vermelho do ponteiro `#e3262b`. Fontes locais: Barlow Condensed 800/600, Archivo, JetBrains Mono.
- JS puro, um laço `requestAnimationFrame` só, rolagem nativa, seções presas com `position:sticky`.

### Seções
1. **Loader (Rastro):** o velocímetro do logo acelera com o carregamento real (fontes e fotos), leitura "000 km/h", faixa 120–140 pisca como limitador e a tela sai por cortina. Toque pula.
2. **Smash (Brasa) — WOW 1:** "DRIVE" vermelho gigante, "BURGUER" branco por cima, miniatura P&B passando 4 lanches e selo giratório "Peça pelo Whats". Na rolagem o DRIVE desce até a linha da chapa, o BURGUER sobe e **esmaga** o DRIVE: letras achatam e espalham, faíscas e gordura em canvas, tremor, contador "Na chapa 00:00 → 01:30" e o bloco vermelho abre da linha da chapa até cobrir a tela.
3. **A chapa liga às 18h:** endereço, horário, botão; 4 fotos P&B com máscara e parallax.
4. **Manifesto (Brasa):** letras acendem uma a uma na leitura, a agulha do logo sobe junto.
5. **Conta-giros "Do pedido à chapa" (Rastro) — WOW 2:** mostrador 0–140 preso na tela, a agulha é ancorada em cada passo (1 Escolhe → 6 Fome no limite) com inércia, limitador tremendo no 140; fotos em retícula (halftone em canvas) atrás de cada passo.
6. **Faixa "em cartaz" (Brasa):** paralelogramos em duotone que correm com a rolagem.
7. **Cardápio em painel (Capiá) — WOW 3:** painel de papel com **borda rasgada** sobe e prende; o lanche recortado no meio com **7 ingredientes soltos** (tomate, bacon, cebola, pimenta, cogumelo, pão; 2 desfocados) flutuando e derivando na rolagem, 2 adesivos, abas em forma de pão (setas, teclado, arrastar), troca em cascata (sai 145 ms, entra 440/560 ms). "Pôr no pedido" solta faísca e uma bolinha voa até o botão "Pedido".
8. **Pedido (Rastro):** o bloco vermelho sobe por cima do painel; linhas do formulário se desenham; itens com +/−; Retirar/Entrega; **"Piscar o farol e pedir"** abre o WhatsApp com a mensagem pronta e os faróis piscam na tela; obrigado com "Abrir de novo" e "Novo pedido".
9. **Onde fica:** endereço palavra por palavra, **logo vira relógio do horário** (18h–23h), Como chegar, mapa só no clique, Ligar.
10. **Rodapé:** texto em curva que gira e se arrasta (**CurvedLoop, React Bits**), "DRIVE BURGUER" gigante em degradê cinza, créditos.
Global: nav com odômetro da seção e contador do pedido, CTA fixo (some no topo e no pedido), cursor de mira vermelha (só mouse), **ClickSpark (React Bits)** em todo toque, `prefers-reduced-motion` desliga tudo.

### Créditos das fotos
Lanches: Unsplash (ilustrativas). Ingredientes recortados: Wikimedia Commons — bacon (Renee Comet, domínio público), cogumelo (Evan-Amos, DP), pimenta (Scott Bauer, DP), **cebola roxa (Amada44, CC BY-SA 3.0, crédito obrigatório: está no rodapé)**; tomate e pão recortados de fotos do Unsplash.

### Cuidado com o texto
Nada de "desde 2020", tempo de preparo, temperatura ou nota: o contador "Na chapa" é só animação. Lanches marcados "exemplo" e preço "a confirmar".

## Confirmar com o dono antes de subir
1. **Cardápio inteiro**: nomes, descrições e preços (hoje 7 lanches de exemplo, `exemplo: true`, preço "a confirmar").
2. **Fotos da casa** (todas ilustrativas do Unsplash). Trocar mantendo o mesmo nome em `img/`; o recorte da bandeja sai do `preparar_fotos.py`.
3. Dias de funcionamento (liga o "Aberto agora").
4. Se faz entrega, bairros e taxa (`CONFIG.entrega`).
5. Número pra ligar: o perfil mostra 9988-5409 (8 dígitos); confirmar se o celular é (42) 99988-5409 pro botão "Ligar".
6. Instagram e nota no Google (avaliações reais).
7. Desde quando existe (o "abril 2020" é do cadastro no WhatsApp).

## Checklist dos 19 itens
Feito: 404 com marca e WhatsApp, CTA repetido (abertura, cartaz, bandeja, onde fica, flutuante, barra), mensagem com origem ("montei meu pedido pelo site"), obrigado, WhatsApp flutuante, robots + sitemap, título, description, og:image (`img/og.jpg`), alt, schema `Restaurant` com endereço e telefone (sem nota, sem horário até ter os dias), privacidade, mapa só no clique, "Como chegar", favicon e ícone.
Falta (depende do dono): FAQ (sem respostas reais ainda), avaliações, analytics, domínio (canonical aponta pra `proposta-drive-burguer.netlify.app`).

## QA v2 (10/12/2026, Playwright)
390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral; prints do smash em 0/20/36/60/85% e de cada seção. Fluxo: pedido vazio, sem nome, entrega sem endereço, mensagem do WhatsApp (2 itens, entrega). Prévia 1,68 MB aberta por `file://` sem erro e sem imagem quebrada. Não verificado: celular de verdade (FPS das faíscas), mapa do Google (bloqueado aqui).

## QA v1 (10/12/2026, Playwright)
390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral. Testado: contagem, rolagem da abertura e do cartaz, pôr na bandeja pelo cartaz e pela lista, validação (bandeja vazia, sem nome, entrega sem endereço), mensagem do WhatsApp e o pisca dos faróis. Prévia de arquivo único aberta por `file://` sem erro.
Não verificado: celular de verdade (FPS do feixe de poeira), som (não tem), mapa do Google (bloqueado aqui).
