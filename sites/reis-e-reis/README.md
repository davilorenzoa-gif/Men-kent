# Reis e Reis | Química para Construção (prévia GuDev, 29/11/2026)

Pedido do Davi: print do Instagram **@reisereis.oficial** + prompt longo ("Industrial Luxury Digital Experience"). Empresa real e grande (9.980 seguidores, selo verificado, site próprio em reisereis.com.br). **O site deles e o Instagram não abrem daqui (rede)**, então tudo saiu só do print.

## Arquivos
- `index.html`: o site (gerado, não editar à mão). Pasta inteira (`index.html` + `img/`) é o que sobe no Netlify.
- `reis-e-reis-arquivo-unico.html`: prévia offline num arquivo só (1,9 MB) pra abrir no celular.
- `src/pagina.html` (HTML + CSS) e `src/app.js` (3D, animações, carrossel, formulário): o código de verdade.
- `img/`: renderizações do próprio 3D (galpão com piso polido, camadas, acabamentos). Geradas pelo modo render.
- `ferramentas/arquivo_unico.py`: gera a prévia.

## Montar
```bash
cd sites/reis-e-reis && npm install
node build.mjs                        # gera index.html
python3 ferramentas/arquivo_unico.py  # gera a prévia de arquivo único
```
Gerar as fotos de novo: `RENDER=1 node build.mjs`, servir a pasta e abrir `index.html?render=galpao&tam=1600x1000` (cenas: amostra, amostraG, galpao, galpaoB, galpaoC, camadas, creme, canto, bloco). A imagem sai em `window.__img`. Depois rodar `node build.mjs` de novo (sem RENDER) pra tirar o HDRI do galpão do site.

## Dados usados (só do print)
- Nome, "Química para Construção", logo (redesenhado em SVG a partir do print), cores (#03205c e #0e5c9e tiradas do logo).
- Bio: "Referência em química para construção", "Produtos de alta performance em obras e pisos industriais", "+30 anos de mercado".
- Destaques: Parceiros, **Reisfórmula®, RR Barrier®, Durafort®** (as artes do carrossel saem dos ícones: mosaico, cristais, fibras).
- Posts visíveis: "Nossa história", "Limpeza de piso de estacionamento · Produto Remocon Super", acabamentos **Creme, Sal e pimenta, Agregado aparente** (viraram o botão que troca o acabamento da amostra 3D).
- Links: linktr.ee/reisereis, reisereis.com.br, @reisereis.oficial.
- Textos de headline/sub/CTA: os do prompt do Davi.

## 3 WOWs
1. **Abertura:** escuro, câmera rente à superfície, faixa de luz azul atravessa o piso, a câmera recua e a amostra de piso se monta camada por camada; troca de acabamento (sal e pimenta, creme, agregado aparente) com a luz varrendo. Luz do cursor sobre a amostra, parallax, poeira fina. Ao rolar, a câmera mergulha na superfície.
2. **Ciência (meio):** seção fixa de 4 telas; a amostra se separa em 5 camadas com rótulos e linhas técnicas, a câmera desce camada por camada e monta de volta. Aviso: "representação conceitual, não é ensaio dos produtos".
3. **Interativo:** carrossel das 3 linhas com profundidade 3D (setas, pontos com progresso, teclado, arrastar), fundo muda por produto, título revelado letra a letra, arte gerada em código que reage ao mouse. "Conhecer produto" leva ao formulário com o produto já escolhido.

Extras: contador 30+, foto com linhas técnicas que se desenham, galeria assimétrica com máscara + parallax + lightbox (setas, teclado, deslizar), pilares com ícones desenhados e hover, cursor e botões magnéticos só no desktop, barra de progresso, índice lateral, Lenis.

## DADOS · TROQUE AQUI (topo de `src/app.js`)
- `CONTATO.whatsapp`: **null** (não tem número no print). Enquanto for null, "Fale com nossa equipe" leva ao formulário e o formulário copia a mensagem e abre o Direct do Instagram. Com número (`'55DDDNUMERO'`), tudo vira WhatsApp com mensagem pronta e aparece a linha "WhatsApp" nos canais.
- `PRODUTOS[].descricao`, `ficha`, `link`: vazios. Sem descrição aparece um texto neutro ("Linha registrada... fale com um especialista para a ficha técnica"). Nada de propriedade química inventada.

## Falta confirmar
- Descrição oficial de cada linha (Reisfórmula®, RR Barrier®, Durafort®) e se tem página de produto no site deles.
- WhatsApp comercial, e-mail, endereço e cidade.
- Logo em vetor (o do site é redesenho do print).
- Fotos reais de obras/pisos (galeria e "30 anos" hoje são renders 3D, marcados como ilustrativos). Trocar pelas do Instagram deles com autorização.
- Se "Remocon Super" e "Parceiros" devem entrar.

## QA feito (Playwright, 29/11)
- 1440×900 e 390×844 (+ iPhone 13 na prévia): todas as seções, sem erro no console.
- Carrossel (setas, troca), "Conhecer produto" → formulário com interesse, lightbox (abre, seta, Esc), validação do formulário, envio (abre o Direct).
- `prefers-reduced-motion`, sem WebGL (cai pra foto estática e lista de camadas) e prévia com CSP `connect-src 'none'` (HDRI decodificado sem fetch, regra do `05`).
- Não verificado: celular real (GPU de verdade), 768/1024 só por CSS (não printei), Safari.
