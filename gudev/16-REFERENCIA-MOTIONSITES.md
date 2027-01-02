# MotionSites (motionsites.ai): referência e curadoria por nicho

Conector MCP ligado no claude.ai e funcionando desde 11/12/2026 (ferramentas `mcp__MotionSites__*`). Catálogo lido inteiro em 11/12/2026: **767 designs, 352 grátis**. Pedido do Davi: "usa esse repertório de referência pros futuros sites, começa agora".

## O que é e quanto custa
- Biblioteca de **designs com prompt de reconstrução exata**: cada design vem com um prompt longo que mede tudo (quadro de desenho, fontes, cores em hex, tempos em segundos, curvas, fórmulas da animação, layout do celular e checklist). É o nível de detalhe que a GuDev quer imitar nos próprios sites.
- Tem também o **Studio** (projetos, gerar imagem e vídeo, salvar versões). Pago por uso: US$ 0,50 por versão salva, US$ 2,80 por vídeo de 5 s, imagem = custo de geração × 3,5.
- **Conta da GuDev hoje: sem plano** (nem Studio, nem assinatura). Planos: https://studio.motionsites.ai/pricing
- **De graça, sem plano:**
  - `find_designs` (catálogo inteiro, 2 partes), `show_designs` (cards com prévia), `search_prompts`, `list_prompts`, `get_related_prompts`, `list_sections`, `list_backgrounds`;
  - `get_prompt` dos **designs grátis**, com limite por dia (a resposta avisa quando acaba).
- **Precisa de plano:** prompt dos premium, código pronto, vídeos de fundo, DESIGN.md, projetos do Studio, `make_image` e `make_video`.
- **Recomendação: não assinar.** O grátis já ensina o método inteiro (4 prompts lidos em 11/12 deram a demo abaixo). Só vale pensar em plano se um design premium for o WOW de um cliente fechado; aí falar com o Davi antes.

## Licença e repositório (o repo é público)
- Os prompts mandam usar as imagens e os vídeos **pelas URLs deles** ("never re-host or re-encode"). Então:
  - **o texto do prompt, as imagens e os vídeos deles nunca entram no repo;**
  - a gente lê o prompt, entende o gesto e **recria do zero** no nosso padrão (HTML único, `03`), com fotos nossas ou do cliente. Mesma regra do Profitize (`15`) e do Originkit (`10`).
- Termos de uso completos ainda não conferidos (o site não abre daqui). Até conferir: nada copiado, tudo reescrito.
- **Rede:** as prévias em vídeo (`pub-…r2.dev`) e as imagens (`images.higgs.ai`, `d8j0ntlcm91z4.cloudfront.net`) **não abrem daqui** (bloqueadas em 11/12). O prompt sozinho já basta pra recriar. Se precisar ver o movimento, pedir pro Davi mandar o vídeo da prévia ou liberar o host.

## Como usar num site novo (junto com `10`, `15` e React Bits)
**Obrigatório em todo site novo desde 11/12/2026** (o Davi aprovou o laboratório: "ficou legal, usa daqui pra frente"). No README do site, dizer qual design do MotionSites serviu de referência e o que veio dele.

1. `find_designs` partes 1 e 2 (grátis), filtrar pelo nicho e mostrar 9 com `show_designs` quando o Davi quiser escolher. O nicho da demo é só a roupa.
2. Ler o prompt dos grátis que servem (`get_prompt`) e separar **o gesto de cada seção** e **os números** (tempo, curva, escala).
3. Recriar do zero no HTML único com a marca e os dados do cliente. Fato que o cliente não deu fica de fora.
4. Divisão de papéis: **MotionSites dá a coreografia medida e o "objeto-herói"**; Profitize dá estrutura de página; Originkit e React Bits dão efeitos soltos.
5. Registrar aqui qual design virou qual site, e no `03` os WOWs usados.

## O que os prompts ensinam (o método, vale pra todo site)
1. **Quadro de desenho fixo.** Tudo é posicionado num quadro de 1440×900 (celular: 390×844) e escalado por `S = min(vw/1440, vh/900)`, centrado. Celular quando largura < 820 ou largura/altura < 0,9. Assim nada encosta em nada em nenhum tamanho.
2. **A página dentro do WebGL** (Hot Sauce). As seções viram texturas de canvas em planos 3D e um objeto de vidro de verdade (`MeshPhysicalMaterial` com `transmission`) fica preso no meio. Tudo que passa atrás entorta e vira do avesso. Títulos sólidos e botões ficam numa camada HTML na frente.
   - Câmera com FOV 18° a `CAMZ = (vh/2)/tan(9°)`: 1 unidade = 1 pixel.
   - Planos em z = −1100, escalados por `(CAMZ+1100)/CAMZ`.
   - O vidro é aditivo (só reflexo); quem refrata é o líquido.
3. **Movimento medido, não "mais ou menos"** (Cold Brew).
   - O que sai acelera: `x = −K·t^2,4`.
   - O que entra freia: `A·e^(−(t−0,533)/0,197)`, e a foto vem a 47% da distância do texto.
   - **Rastro** só quando a velocidade passa de 750 px/s: 3 cópias da foto com opacidade 1, 1/2, 1/3, 1/4 e 9 do texto, sem `filter: blur`.
4. **Voo até o carrinho.**
   - Curva de Bézier quadrática em 1050 ms, com o ponto de controle a 80% do caminho e 80 px acima.
   - O produto "levanta" 6% no começo, gira 14°·sen(πt) e some nos últimos 10%.
   - O botão do carrinho amassa (1,14 × 0,84) e o contador pula.
5. **Rolagem que conta história por vídeo** (Pancake).
   - Clipes de IA tocados uma vez no carregamento, cada quadro guardado como JPEG.
   - A rolagem escolhe o quadro e mistura o quadro seguinte com alfa fracionário, então não dá degrau.
   - A cena aparece em 8 "batidas" que ligam e desligam por estado, então rolar pra cima desfaz tudo.
6. **Mancha que tinge** (Pancake). Fotos alinhadas pixel a pixel e uma máscara em forma de bolha que cresce do centro em ~0,7 s, com borda de senos (5, 9 e 14 ondas). Serve pra trocar sabor, cor ou acabamento.
7. **Faixas que apagam as outras** (Pancake). Faixas da foto viram áreas de toque: a que está sob o dedo fica e as outras lavam na cor do fundo (clip evenodd). Uma etiqueta sobe em cima.
8. **Título que se decifra** (Soda).
   - Ao trocar de passo, a etiqueta e o texto borram (8 px); o título some atrás de 2 barras borradas por 230 ms e se decifra da esquerda pra direita em 520 ms.
   - A linha ativa ganha uma varredura branca e um risco de luz na diagonal em 0,95 s; as outras apagam.
9. **Mola criticamente amortecida na rolagem** (Soda, ω = 5,6): qualquer rolagem (roda, trackpad, toque) vira um deslize suave sem passar do ponto. Lenis com `lerp .085` faz parecido (o Hot Sauce chama `lenis.raf` dentro do próprio loop).
10. **Movimento reduzido sempre previsto:** sem Lenis, sem autoplay e sem rastro; o que é conteúdo (pose ligada à rolagem) continua.

## Demo: Laboratório MotionSites com a King Lanches (11/12/2026)
`gudev/aprendizados/motionsites-lab/` (prévia `motionsites-lab-arquivo-unico.html`, 1,7 MB; no celular: https://claude.ai/artifact/BBuntRGmLKMfvQn6tqfVpQ; gerar com `python3 gudev/aprendizados/motionsites-lab/montar.py`). Estudo interno, não é proposta pra King. Usa as fotos ilustrativas, os preços e o slogan que já estão em `sites/king-lanches`.
1. **Copo americano de vidro preso no meio** (do Hot Sauce):
   - feito em código, com 12 gomos que acabam em arco, e líquido que refrata o site;
   - letreiro KING ↔ LANCHES com troca líquida em S (shader) e o copo saindo pela esquerda e voltando pela direita;
   - a rolagem gira o copo e no fim inclina a boca pra frente.
2. **Vitrine com rastro** (do Cold Brew): 4 lanches, sai acelerando e entra freando com fantasmas, e "Pôr na comanda" voa em arco até a comanda.
3. **Raio-X por camadas** (do Pancake): no Frango Crispy, a camada sob o dedo fica e as outras lavam no creme, com etiqueta.
4. **Título que decifra + comanda que acende** (do Soda): 18H30 ÀS 23H, MAIONESE CASEIRA, + R$ 15.

**Lição técnica do copo:** com `transmission`, a `attenuationDistance` é medida em **unidades do mundo**, não do modelo. Com o copo escalado ~500×, a distância de 1,3 deixava o líquido opaco (absorvia tudo e não mostrava as letras atrás). Solução: `attenuationDistance = 1,4 × escala` a cada quadro. A `thickness` já é escalada pela matriz do modelo.

## Curadoria por nicho (os nichos que a GuDev mais pega)
★ = grátis (o prompt abre sem plano). O resto é premium.

| Nicho GuDev | Escolhas | O que levar |
|---|---|---|
| Hamburgueria, lanchonete | ★hot-sauce, ★cold-brew-can-slider, ★soda-bottles, kitchen-menu, undr-drift | Objeto da casa preso que refrata (bisnaga, copo, garrafa), vitrine com rastro, noite e vermelho do undr-drift |
| Restaurante, japonês | ★ice-monastery, ★tea-house, noodle-twirl, rooftop-dining, chef-stack | Cena de cozinha em vídeo, comida que gira no garfo, reserva com vista |
| Padaria, café, confeitaria | ★pancake-cafe, ★cookie-tin, croissant-story, sky-cookie, ★cherry-chocolate | Pilha que se monta na rolagem, mancha que tinge o sabor, lata que abre |
| Açaí, sorveteria, sucos | acai-layers, ★gelato-shop, ice-cream, ★smoothie-bowls, ★smoothie-slider, ★parfait-builder, ★boba-pour | Montar o copo em camadas (parfait-builder = pedido), despejar |
| Bebidas, empório | ★soda-bottles, kombucha-bottles, ★oat-milk, ★tea-blends, ★honey-pour, ★honey-jar, ★kaya-jars, ★aged-cheese | Garrafa 3D em carrossel arremessável, rótulo de trás que acende linha a linha |
| Oficina, carros, motos | ★car-configurator, ★superbike-showroom, car-showroom, cafe-racer, vintage-care, avelon-drive, tokyo-nocturne, undr-drift, ★veyra-electric | Configurador, pontos de toque no carro (veyra), estética de rua à noite |
| Barbearia, salão, beleza | ★jasmine-cream-scroll, perfume-studio, beauty-products, ★beauty-categories, led-wand | Produto na rolagem, categorias em painéis verticais |
| Clínica, dentista, saúde | aesthetic-dental-clinic, modern-dental-clinic, cardia-3d, ★mind-body-healing, ★dna-helix, vitalis | Regra de saúde do `03` vale aqui (sem antes/depois, especialidade só com RQE) |
| Academia, esporte | performance-run, stridr, ★sportswear-store, f1-driver-profile, footballer-portfolio | Energia em colagem (stridr), retrato com dados |
| Construção, material, arquitetura | crane-lift, buildshield, ★archviz-studio, ★custom-spaces, ★monolith-hero, layered-depth | Guindaste/obra em vídeo, galeria curva de ambientes |
| Imobiliária | ★infinity-zoom, ★penthouse-rain, ★skyline-homes, villa-tour, cabin-tour, alpine-home, coastal-estate | Zoom infinito, tour na rolagem, chuva na janela |
| Joias, relógios, perfume | gold-rings, luxury-focus, oyla, ★daisy-wild, daisy-sweet, luxury-botanical | Anel 3D, página de produto de luxo |
| Moda, loja | ★outfit-carousel, street-drop, ★maren-hero, cloud-kicks, ★lens-grid | Look clicável com soma, drop de rua |

## Prompts já lidos (grátis) e o que viraram
| Design | Lido em | Virou |
|---|---|---|
| hot-sauce | 11/12/2026 | Cap. 1 do laboratório (copo americano que refrata) |
| cold-brew-can-slider | 11/12/2026 | Cap. 2 (vitrine com rastro + voo até a comanda) |
| pancake-cafe | 11/12/2026 | Cap. 3 (raio-X por camadas); scrub de vídeo e mancha que tinge anotados aqui pra usar com vídeo do Flow |
| soda-bottles | 11/12/2026 | Cap. 4 (título que decifra + comanda que acende) |
| car-configurator | 12/12/2026 | **911 · Edições**: curva da cortina (tabela de 11 pontos, 1,4 s), deslize 0,3125×largura em 1,8 s, fila de 1 pedido, nada avança sozinho, disco que abre do cubo com raio em escala log (virou a lupa do Estúdio 360) |
| pottery-spiral | 12/12/2026 | Rodapé da Oleira: espiral de 3 voltas (Bézier com tangente exata, 34 peças, deriva 1%/s, 0,0043%/px, entrada de fora pra dentro) + palavra gigante cortada pela borda; adaptado pra não sequestrar a roda |
| smoothie-slider (Blendy) | 13/12/2026 | Ainda não virou site. Números anotados pra uma "vitrine de sabores": quadro 1440×900, cortina da direita pra esquerda em 970 ms por tabela de 16 pontos (devagar, corre no meio, assenta macio), parallax por camada (palavra 0,40, sombra 0,30, garrafa 0,15, fruta 0,55, cantos 0,75 da largura), palavra gigante que encolhe acima de 1330 px de tinta, frutas balançando 3,2 a 5 s, troca sozinha a cada 2,6 s e pausa 6 s ao mexer. Serve pra Sabor da Cor e Péçaí. |
| turntable-shop (Vellum) | 13/12/2026 | **SOLA** (`sites/sola/`): o método do giro (0,42°/px, inércia 0,945, segue o cursor ±26° a 6%/quadro, volta de entrada 1,5 s), painéis de vidro que flutuam e se arremessam (mola 0,09/0,82), tira de vistas e arco de luz no anel. Trocas: vídeo de modelo com vestido verde → tênis 3D de verdade pintado por parte, + "ver a sola" e sacola pro WhatsApp. |

- **Réstia (01/01/2027):** lidos os grátis `record-wall` (quadro de desenho fixo preso a uma foto de ambiente) e `facet-glass-hero` (tela repartida em cacos). Só o método; nada copiado.

- **design-world (Glasscube, 01/01/2027):** recriado só pela imagem em `sites/nitido/` (o limite grátis do dia acaba rápido: ler um prompt por dia e guardar os números). Reler o prompt outro dia pra comparar. Na mesma linha: Rimholt (`glass-spiral-portfolio`, espiral de blocos de gelo que viram grãos), grátis.
- **cherry-float-build (Redtile, 01/01/2027):** refeito fiel em `sites/red-tile-soda/` a pedido do Davi (estudo). Método pra guardar: **vídeo em fundo verde recortado ao vivo em WebGL e preso à rolagem** (o produto flutua sobre a página, sem moldura), decodificado quadro a quadro com WebCodecs num worker (`<video>` não volta liso), 2 clipes emendados com mistura de 3 quadros, tempo que persegue a rolagem com limite de 4 s/s e descansa sempre num quadro inteiro. Rede: `d8j0ntlcm91z4.cloudfront.net` e `images.higgs.ai` **já abrem daqui** (01/01/2027).

- **freight-scroll-hero (Quentura, 02/01/2027):** lido o grátis; aproveitado só o método (câmera que sobe presa à rolagem em 2 trechos, suavização de 22% por quadro, texto em blocos). Nada copiado.
