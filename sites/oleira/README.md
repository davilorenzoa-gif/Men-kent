# Oleira · ateliê de cerâmica (conceito, 12/12/2026)

Ateliê de cerâmica **fictício**, feito pro pedido "faça um site com tudo o que você sabe, escolha o nicho" (Davi, 12/12/2026). Conceito, **nunca case**. WhatsApp vai pro da GuDev.

- Prévia no celular: https://claude.ai/artifact/EWv9DVKx25t7fFe1ybw8oV
- Arquivo único offline: `oleira-arquivo-unico.html` (1,88 MB, fontes, modelos 3D e HDRI dentro; zero pedido externo)
- Build: `cd sites/oleira && npm install && node build.mjs` (gera `index.html`; `DEV=1` pra não minificar). Depois `python3 gudev/ferramentas/embute_google_fonts.py sites/oleira/index.html sites/oleira/oleira-arquivo-unico.html`.

## Ideia
"O processo do ofício vira gesto" (regra de ouro do `GUDEV_MASTER_KNOWLEDGE.md`). Uma cena Three.js fixa atrás da página inteira (método MotionSites: objeto-herói preso) e a página conta a cerâmica na ordem real: torno → biscoito → esmalte → forno → encomenda.

## Os WOWs
1. **O barro sobe no torno (rolagem, ida e volta):** bola → centrar (cone) → abrir (o furo nasce) → puxar (cilindro) → vaso. É um perfil de 56 raios virando `LatheGeometry` a cada quadro; rpm e altura em cm na tela; a palavra gigante "Oleira" cortada pela borda (números do Pottery Spiral).
2. **Seu torno (arrastar):** o dedo na peça alarga ou aperta na altura em que encosta (pincel gaussiano no perfil), perto da boca sobe/baixa a altura; formas prontas (tigela, caneca, vaso, garrafa), alisar, desfazer, teclado. A ficha mede em cm e diz o que você fez ("isso aqui é uma garrafa"). Respingo de barbotina no clique.
3. **Esmalte e forno (mergulhar + segurar):** a peça passa de barro úmido a biscoito pela rolagem; mergulhar desce a linha do esmalte em gotas e deixa o pé sem esmalte; o esmalte cru é pó fosco; **segurar o botão** sobe o forno até 1250 °C (fundo vira câmara do forno, a peça vira brasa, 3 cones pirométricos deitam), esfria e abre com o esmalte virado vidro. 5 esmaltes (celadon, tenmoku com quebra ferrugem, shino, cobalto, cinza de lenha), tudo num shader só (`src/material.js`).
- **Vasos do Poly Haven (CC0):** `ceramic_vase_01/02/04` entram como biscoito branco "da prateleira" e esmaltam/queimam igual (mesmo shader, altura normalizada). Baixados pela API (abriu daqui em 12/12), textura 320 px, `meshopt` (~115 KB cada).
- **Encomenda:** a foto da sua peça (renderizada na hora), medidas, esmalte, nome, quantidade e uso viram a mensagem do WhatsApp (sem preço: pergunta valor e prazo).
- **Rodapé:** espiral de 34 peças renderizadas ao vivo pelo próprio site (cada vaso em cada esmalte) passando atrás do "Oleira" gigante; a rolagem empurra.

## De onde veio cada coisa
- **MotionSites:** prompt grátis `pottery-spiral` (números da espiral e da palavra cortada) + método (cena fixa, tempos no topo em `T`).
- **Profitize (grátis, nenhuma cópia):** estrutura do Nook/Vulto (objeto 3D preso que muda de papel por seção).
- **React Bits (kit GuDev):** `GD.clickSpark` (barbotina), `GD.reveal`, `GD.scrollWords` (manifesto); ScrollStack reescrito nas aulas; HoldButton reescrito no "Segure pra queimar".
- **Awwwards:** Ōmbia Studio (SOTD, cerâmica escultural), Con.Creta Ceramics (indicado 03/11/2026), CaiYawen Ceramics (menção honrosa): só a ficha, os sites não abrem daqui.

## Verificado (Playwright, 12/12/2026)
390, 768, 1024 e 1440: sem rolagem lateral, console sem erro, arrastar deforma, mergulho, forno até 1250 °C, troca de peça/esmalte, mensagem do WhatsApp, espiral do rodapé; arquivo único por `file://` com a rede bloqueada.
**Não verificado:** FPS em celular real (o teste foi em GPU de software, onde o forno sobe mais devagar porque o passo é limitado a 50 ms), iPhone, toque real no torno.

## Autocrítica
- Parece template? Não: o gesto é o ofício (puxar parede, mergulhar, queimar) e a mensagem do Zap sai da peça que a pessoa fez.
- Fraco: a caneca não tem alça; o vaso do torno ainda é liso demais perto de cerâmica real (falta marca de dedo irregular); a palavra "Oleira" no PC não ocupa a largura toda (limitada a 50% da altura).
- Se virar cliente real: trocar os vasos do Poly Haven por fotos/3D das peças do ateliê, preços e turmas reais, endereço e horário.
