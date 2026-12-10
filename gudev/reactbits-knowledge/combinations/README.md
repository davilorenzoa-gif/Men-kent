# Combinações premium

Como juntar componentes sem poluir. Base: o código do React Bits + o padrão da GuDev (`gudev/03-PADRAO-DE-SITE.md` manda em conflito: 3 WOWs, HTML único, só dado real).

## A regra das 3 camadas
Toda página tem no máximo:
1. **1 assinatura** (o WOW grande, ex.: fundo WebGL, galeria 3D, ferrofluido com o nome).
2. **2 WOWs de apoio** (interação com propósito: tilt no produto, comanda que imprime, manchete que reage).
3. **Microinterações sem limite**, desde que **silenciosas** (feedback de toque, foco, mola no botão).

E nunca duas coisas disputando a mesma atenção na mesma tela: se o fundo mexe, a manchete entra e **para**; se a manchete reage ao dedo, o fundo fica parado.

## Orçamento por tela (o que cabe em uma "dobra")
| Peso | Exemplos | Máximo por tela |
|---|---|---|
| Alto (WebGL tela cheia, three.js, fluido) | Silk, Hyperspeed, Ferrofluid, CircularGallery | **1** |
| Médio (canvas, WebGL pequeno) | ClickSpark, StarBorder, ElectricBorder, HoloCard | 2 |
| Baixo (CSS/DOM, transform/opacity) | SpotlightCard, Magnet, BlurText, ScrollReveal | à vontade, com bom senso |

---

## A. Site de luxo (joalheria, perfumaria, relojoaria, moda)
- **Fundo do topo:** `Silk` ou `DarkVeil` nas cores da marca (preto + 1 metal), velocidade baixa (0,2–0,4).
- **Manchete:** `SplitText` com `mask` por **linha** (não por letra: luxo é calmo), serifada editorial; linha de apoio em `BlurText`.
- **Imagens:** `ScrollExpand` na foto principal (moldura cresce até tela cheia), `GlareHover` no produto.
- **Seções:** `FadeContent` efeito "mist" (névoa) — um só tipo na página toda.
- **Interação refinada:** `Magnet` fraco (`magnetStrength=4`) só no CTA; cursor normal (sem cursor customizado: luxo não brinca).
- **Evitar:** partículas, glitch, neon, ClickSpark, cores saturadas.
- **Já temos parecido:** Névoa, Âncora, Fio (`sites/`).

## B. Site automotivo (oficina premium, revenda, estética automotiva)
- **Hero:** foto/vídeo real do carro (regra do `05`: carro é foto ou 3D real) + `LightRays` vindo de cima como holofote de estúdio **ou** `Hyperspeed` só no desktop.
- **Profundidade:** `TiltedCard` em cada carro do estoque, com ficha no verso (`flipOnClick`).
- **Números:** `CountUp` em odômetro (km, ano), `DecryptedText` na ficha técnica.
- **Transição de seção:** `ScrollVelocity` com os nomes das marcas atendidas entortando na velocidade.
- **CTA:** `StarBorder` ou `ElectricBorder` no "Agendar avaliação" (1 só).
- **Cursor:** `TargetCursor` mirando nos cards (desktop).
- **Evitar:** Silk/Aurora (não combina com metal), muita cor.
- **Já temos:** Vereda, Poente, Aureon, SCURO.

## C. Institucional premium (empresa, indústria, escritório)
- **Manchete:** `SplitText` + `RotatingText` na palavra-chave ("Aço que [sustenta / entrega / dura]").
- **Fundo:** `Aurora`/`SoftAurora` só no topo, sumindo na rolagem; resto em cor sólida.
- **Seções:** `AnimatedContent` (subida curta + leve blur), `ScrollReveal` no manifesto.
- **Navegação:** `PillNav` (ou `CardNav` se houver muitas páginas).
- **Cartões:** `SpotlightCard` nas áreas/serviços, `ScrollStack` no "como trabalhamos".
- **Prova:** `LogoLoop` **somente** com marcas reais (fornecedores/marcas revendidas), `CountUp` com anos de mercado real.
- **Já temos:** Andrade, Reis e Reis.

## D. Restaurante (pizzaria, hamburgueria, açaí, padaria)
- **Fotografia de impacto:** `MaskedHeading` (a foto do prato **dentro** do nome) ou `ScrollExpand` na foto principal.
- **Texto animado:** `SplitFlapText` pra horário/"aberto agora" (padaria e pizzaria têm horário como protagonista), `CircularText` como selo.
- **Cardápio interativo:** `ChromaGrid` (prato em cinza, ganha cor sob o dedo) ou `CircularGallery`; categorias com `RubberSegment` (Lanches/Porções/Bebidas); quantidade com `ScrubField`.
- **Microinterações:** `ClickSpark` ao adicionar, `PulseHeart` no favorito, `TearTicket` no cupom, `HoldButton` ou `SlideCommit` pra mandar a comanda pro WhatsApp.
- **Rastro:** `ImageTrail` com os pratos no topo (desktop).
- **Evitar:** fundo WebGL atrás do cardápio (precisa de leitura e foto real).
- **Já temos:** King Lanches, Oliveira, Comal, Péçaí.

## E. Site médico (clínica, consultório, fisioterapia)
- **Aparência confiável:** zero cursor customizado, zero glitch/partícula. Regras de saúde/CFM no `03`.
- **Movimento discreto:** `BlurText` na manchete (palavra, 0,35 s), `FadeContent` simples (fade + 16 px).
- **Hierarquia:** `SpotlightCard` em intensidade 0,06 nas especialidades (só com RQE), `Stepper` no agendamento (nome → telefone → motivo → WhatsApp, sem sintoma).
- **Fundo:** nenhum, ou `SoftAurora` claro em opacidade 0,15 no topo.
- **Navegação objetiva:** `PillNav` com "Agendar" sempre visível; `SpringCheck` na lista do que levar; `FlipCard` em "Mito ou verdade".
- **Já temos:** Renan Varginha 4.0 (padrão de médico premium no `03`).

---

## Combinações que NÃO funcionam (testado/observado)
- Fundo WebGL + cursor de fluido + partículas: três coisas se mexendo, nenhuma lida.
- `GradientText` + `ShinyText` + `GlitchText` na mesma página: fica "template React Bits".
- `Magnet` em todos os botões: a página parece escorregadia.
- `ScrollReveal` em scrub + `FadeContent` + `AnimatedContent`: três linguagens de entrada.
- Carrossel com autoplay + `LogoLoop` + `ScrollVelocity`: tudo correndo pro lado ao mesmo tempo.

## Ferramenta
`python3 gudev/ferramentas/reactbits_analisar.py --nicho <restaurante|luxo|automotivo|medico|institucional|portfolio|tecnologia>` lista as sugestões com custo e celular medidos no código.
