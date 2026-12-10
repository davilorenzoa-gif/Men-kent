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
| Prévia pro celular (abre sem internet, 0,89 MB) | `drive-burguer-arquivo-unico.html` |
| Refazer a prévia | `python3 sites/drive-burguer/ferramentas/previa.py` |
| Refazer as fotos | `python3 -I sites/drive-burguer/ferramentas/preparar_fotos.py <tmp> <isnet-general-use.onnx> sites/drive-burguer/img` |
| **Cardápio, preços, dias, entrega** | bloco `DADOS · TROQUE AQUI` no `<script>` (`CONFIG`, `CARDAPIO`) |

## Direção: "Hoje tem sessão"
O nome (Drive) + o logo (velocímetro) + o horário só de noite viraram um **drive-in**: você está dentro do carro, de noite, e o lanche passa no telão.
- Paleta do logo: noite `#07090d`, osso `#f1ede4` (o branco do logo), agulha `#e3262b` (só no botão de pedir e no ponteiro), luz do projetor `#ffe9b8`.
- Fontes: **Barlow Condensed 800** (parente do "DRIVE" do logo) + **Archivo**. Locais em `fonts/`.
- JS puro, sem biblioteca. Rolagem nativa.

## Os 3 WOWs (não repetem nenhum site anterior)
1. **Drive-in pelo para-brisa (abertura):** contagem de filme 3-2-1 (a varredura do líder parece a agulha), depois o telão com o lanche, feixe do projetor com poeira em canvas, carros estacionados com lanterna acesa, retrovisor com **cheirinho de carro no formato do logo** que balança com física (mouse, rolagem, toque e arrasto) e o **velocímetro do painel é o logo** (a agulha sobe até o fim e volta). Rolar = o carro "anda" pra dentro do telão (o para-brisa cresce e some).
2. **Em cartaz (cardápio):** seção presa; a rolagem puxa a película pela janela do projetor e cada quadro que entra é projetado no telão (o quadro desce com borrão, como filme avançando). Letreiro de cinema com lâmpadas. Toque num quadro leva até ele. Do kit React Bits: tela que inclina com luz no mouse (`GD.tilt`) e botões magnéticos (`GD.magnet`), reescritos inline.
3. **Bandeja na janela + piscar o farol (pedido):** bandeja cromada de drive-in presa no vidro abaixado da porta (com o telão visto pela janela); cada lanche cai nela (recortes ISNet) com contador ×2, ×3. O botão **"Piscar o farol e pedir"** abre o WhatsApp no próprio clique e os faróis piscam 2x na tela (era assim que se chamava o garçom no drive-in). Validação curta, obrigado com "abrir de novo" e "novo pedido". Bandeja salva no aparelho.

Apoio: **o logo vira o relógio do horário** (escala 18h–23h, a agulha aponta a hora atual), mapa do Google só no clique, "Como chegar", barra "Bandeja · N itens" no celular, WhatsApp flutuante (some no topo e no cartaz no celular), 404 "Saiu da pista".

## Cuidado com o texto
O site **não diz que é drive-in nem drive-thru**: é metáfora. Se a casa tiver drive-thru de verdade, vale dizer isso. "Aberto agora" só aparece quando `CONFIG.dias` for preenchido.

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

## QA (10/12/2026, Playwright)
390, 768, 1024 e 1440: sem erro no console, sem rolagem lateral. Testado: contagem, rolagem da abertura e do cartaz, pôr na bandeja pelo cartaz e pela lista, validação (bandeja vazia, sem nome, entrega sem endereço), mensagem do WhatsApp e o pisca dos faróis. Prévia de arquivo único aberta por `file://` sem erro.
Não verificado: celular de verdade (FPS do feixe de poeira), som (não tem), mapa do Google (bloqueado aqui).
