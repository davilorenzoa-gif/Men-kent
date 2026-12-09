# AUREON MOTORS (conceito GuDev, 09/12/2026)

**Conceito, nunca case.** A Aureon não existe. Pedido do Davi (briefing "PROJETO GUDEV — AUREON MOTORS"): concessionária fictícia de esportivos e luxo, laboratório pra testar o Profitize e mostrar o nível visual da GuDev.

## Arquivos
- `aureon-arquivo-unico.html` (1,94 MB): a prévia pro celular. Fontes, fotos, HDRI, modelo 3D e decodificador dentro. Abre sem internet.
- `index.html`: o site (CSS e JS organizados por seção, dados no bloco `AUREON` = TROQUE AQUI). Precisa de servidor (carrega `modelo/carro.bin`).
- Refazer o arquivo único: `python3 sites/aureon/ferramentas/montar.py`.
- `ferramentas/`: `preparar_fotos.py` (recortes e tamanhos), `tirar_texto_para_choque.py`, `converter_modelo.mjs` (glb → formato próprio), `montar.py`.

## Direção de arte
- Referências: Porsche Exclusive Manufaktur/Sonderwunsch, Mercedes-AMG, Aston Martin, editorial de luxo.
- Paleta: preto `#070708`, grafite `#131416`, prata `#b9bdc4`, gelo `#eef1f4`; vermelho `#d4111e` só na faixa vermelha (conta-giros, números, detalhe).
- Fontes (locais, OFL): **Archivo** variável em 125% de largura (títulos leves, o nome em cromo em 800) + **JetBrains Mono** nos rótulos.

## Componentes do Profitize (recriados do zero, nenhuma cópia gasta)
| Seção | Componente (nome real no MCP) | O que virou |
|---|---|---|
| Topo | Classe G | abre em íris a partir do farol do GT3 RS |
| Topo | M4 Competition | carro recortado na frente da palavra gigante |
| Topo e rodapé | Cromo | "AUREON" em metal líquido (WebGL: campo de distância, chanfro, horizonte que ondula, dispersão na borda) |
| Botões | Mercúrio | anel de metal girando + orbe prateado com a seta |
| Coleção | Glassy Coverflow Carousel + Holo Card | 5 carros em coverflow 3D (arrastar com inércia, setas, teclado, volta em círculo); o da frente inclina numa mola com brilho |
| Estúdio | estrutura de Vulto/Tecla | objeto que gira com a rolagem (aqui um carro 3D de verdade) |
| Engenharia | Stacked Work Cards | 6 cartões que se empilham na rolagem |
| Experiência | Esteira | duas fileiras de palavras em sentidos opostos |
| Contato | Moldura | luz feita de grão correndo pelas bordas, estica pro cursor |
| Rodapé | Campo | a marca em cromo pousada no horizonte com névoa |

## Estúdio 3D (o que é de verdade e o que não é)
- Modelo **Ferrari 458 Italia** (vicent091036, dos exemplos do three.js), renderizado em WebGL2 puro: pintura com verniz, cromo, vidro, reflexo no chão, sombra do próprio modelo, luz de estúdio do Poly Haven (CC0) e uma luz que segue o mouse.
- **Não faz parte da coleção** e a página diz isso embaixo dos controles (o briefing pedia pra não fingir configurador).
- Rolagem passa por Frente, Perfil, Traseira e Cima; botões pulam pro ângulo; arrastar gira; 4 pinturas.
- Sem WebGL2 (ou navegador antigo): vira a foto da Ferrari 296 da coleção.
- Formato próprio (`modelo/carro.bin`, 656 KB): grupos por material, posição em 16 bits (13 úteis), normal em 8 bits, meshopt + gzip. **Pintura e vidro ficam com a malha original**: simplificar amassou o reflexo (lição no `gudev/05`).

## Dados fictícios (e marcados como tal na página)
- Ano e quilometragem dos 5 carros: "dados de demonstração" (etiqueta na ficha + asterisco).
- Sem preço. Descrições só com fatos gerais do modelo (motor, tração, lugares).
- Os 4 pilares da Experiência têm a nota "Marca fictícia".
- Redes sociais: "(perfil fictício)", sem link.
- O formulário **não envia nada**: monta a mensagem e abre o WhatsApp **da GuDev** (avisado no formulário).
- `noindex`: não entra no Google.

## Fotos (Wikimedia Commons, CC BY-SA 4.0; créditos no rodapé, dentro de "Créditos")
Vieram do APEX (`sites/apex/scripts/images.config.json`). O GT3 RS do topo foi recortado do fundo e **teve apagado o nome de uma concessionária real** ("Porsche Zentrum Aargau") que estava escrito no para-choque.

## Falta / cuidado antes de mostrar fora
- **Licença do modelo 3D da 458:** está nos exemplos do three.js, mas a licença original (Sketchfab) não foi conferida daqui. Confirmar antes de publicar; se não der, trocar por um modelo CC0/CC BY com crédito.
- Fotos CC BY-SA: o crédito está no rodapé. Pra anúncio pago, preferir fotos próprias.
- O Davi ver no celular (desempenho do 3D e do cromo num celular de verdade não foi medido).
- Se for publicar: `og:image` precisa do endereço completo (`https://.../img/og.jpg`) e tirar o `noindex` só se virar projeto real.

## QA (09/12)
Playwright (WebGL por software) em 390, 768 (em pé), 1024, 1280 e 1440; arquivo único aberto direto do disco; carrossel (setas, teclado, arrastar, volta em círculo), "Tenho interesse" → formulário, validação, máscara de telefone, link do WhatsApp com a mensagem, ângulos e pinturas do 3D, menu do celular, links internos, sem rolagem lateral, alvos de toque, sem WebGL (estúdio vira foto, cromo vira texto prateado) e "reduzir movimento". Sem erro no console.
