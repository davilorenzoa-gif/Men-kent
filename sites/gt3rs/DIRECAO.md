# PORSCHE 911 GT3 RS — THE ART OF PERFORMANCE · direção criativa

Estudo de design da GuDev (18/12/2026). **Não oficial, sem brasão, sem preço de venda, nunca case.**

## 1. O que a pesquisa mostrou

| Referência | O que a torna sofisticada | O que eu levo (sem copiar) |
|---|---|---|
| **D-LAB · Atlas** (case + demo ao vivo) | A rolagem é a câmera: quadros de vídeo presos ao scroll, ficha presa com contadores, lookbook horizontal. Ritmo: tela cheia → painel → faixa lateral. | Seções presas com progresso real (sticky + scrub) e a galeria horizontal. |
| **Bonhomme · Touareg** (FWA) | Navegação construída em volta do carro (câmera que gira) e comparação de acabamentos numa ficha só. | A câmera do túnel de vento gira de ¾ para perfil enquanto a velocidade sobe. |
| **MotionSites · Cordex** (prompt grátis lido) | Números: scrub suavizado a 0,115 por quadro, um gesto = um passo (trava 620 ms), ficha com tique vermelho, `--vh` em px. | Suavização 0,115 no herói; tique vermelho virou a régua da ficha. |
| **Profitize · Rastro** (já era nosso) | Máscara de texto com folga .16/.24em, deslocamento 130%, expo.out / power3.in, Lenis 0,09, sticky no lugar de pin. | Os mesmos números nos títulos. |
| **TikTok "gt3 rs cinematic"** (14 vídeos lidos) | 11–30 s, revelação lenta ("wait for the reveal"), close na asa, câmera baixa, luz rasante. | O herói não aparece de uma vez: nasce dos reflexos. |
| **YouTube** (UE5 do David Baylis, 70 mil views; filme Porsche "25 anos de GT3") | Estúdio escuro, tubos de luz, a lanterna em barra como assinatura. | A **barra da lanterna** vira o fio de todo o site. |
| Awwwards (Panamera, Motorsport Hub) | Sites de marca de carro premiados são editoriais, com muito preto e foto grande. | Espaço negativo e foto sem moldura. |

Não abriram daqui: Workshop Built (404), Groove Jones (403), One Show (429), páginas do Awwwards (bloqueadas). Instagram: o token da Meta expirou (erro 190), então essa parte ficou de fora.

## 2. A ideia

**A barra da lanterna é a linha do site.** O carregamento é uma linha vermelha que se acende; ela pousa exatamente na lanterna do carro na foto; o carro nasce dos reflexos; a mesma linha vira o progresso da página, a régua do conta-giros, a pista de Nürburgring e o fecho.

- **Paleta:** preto quente `#0B0B0C`, carbono `#141416`, giz `#ECE9E2` (as seções claras são "papel técnico"), vermelho da lanterna `#E41E2B` usado só como luz e como dado.
- **Tipo:** Roboto Flex (OFL) com o eixo de **largura** como metáfora de velocidade: o "9000" estica com o giro, o título estica ao acender. JetBrains Mono pros números e rótulos.
- **Ritmo:** escuro e preso (herói, túnel, motor, pista) alternando com claro e livre (exterior, freios, ficha). Nenhuma seção repete o layout da outra.

## 3. Momentos memoráveis
1. **Ignição** — a linha do carregamento pousa na lanterna; o carro aparece primeiro pelos reflexos (limiar de luminância descendo) e ganha profundidade real (mapa de profundidade do Depth Anything V2 Small): o mouse/giro do celular mexe a cena em camadas, a rolagem faz um dolly que aproxima mais o que está perto.
2. **Túnel de vento** — a asa pescoço-de-cisne em 3D (WebGL2, fibra de carbono em shader) com 1.400 linhas de fluxo; a rolagem é a velocidade (0 → 296 km/h) e os dois números oficiais de downforce (409 kg a 200 km/h, 860 kg a 285 km/h) carimbam quando você passa por eles. Botões **DRS** e **Airbrake** fazem o que o carro faz.
3. **9.000** — a rolagem é o acelerador: o número estica com o giro, as luzes de troca enchem, a PDK troca as 7 marchas, e o som (sintetizado, opcional) acompanha.
4. **Nordschleife** — o traçado real (OpenStreetMap) se desenha com a rolagem, com as curvas na ordem e o cronômetro até 6:49.328.

## 4. Assets e licença
- **3D do carro: não usado.** Os "992 GT3 RS CC BY" do Sketchfab têm o mesmo número de faces (368.800) em 4 contas diferentes e um aponta pra site de rip: cara de modelo extraído de jogo. Download pede login. Regra do briefing: sem carro deformado → foto + profundidade real + 3D só onde é engenharia (a asa).
- Herói e estúdio: quadros do Google Flow do Davi (nossos), emblema ilegível apagado.
- Fotos reais: 4 fotos de um 992.1 GT3 RS no Wikimedia Commons, **CC BY 4.0** (crédito no rodapé).
- Dados: Porsche Newsroom (lançamento 17/08/2022 e volta de Nürburgring).
- Pista: © colaboradores do OpenStreetMap (ODbL).

## 5. Técnica
HTML + CSS + JS sem build. GSAP 3.13 + ScrollTrigger + Lenis (desligado com movimento reduzido). WebGL2 puro no herói e no túnel (Three.js avaliado: 670 KB pra uma cena não se paga). React avaliado e descartado: sem estado compartilhado que justifique, e o arquivo único fica mais leve.
