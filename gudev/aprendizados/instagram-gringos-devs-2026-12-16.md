# Instagram (e TikTok) dos devs gringos: o que serve e o que não serve (16/12/2026)

Pedido do Davi: "busca no Instagram o que está em alta sobre sites, tutoriais, sites que ajudam programador (geralmente canais gringos) e traz animações/efeitos que você consegue pegar".

**Como foi feito:** Instagram pela API da Meta (token curto do Davi, usado só na hora, não salvo), `business_discovery` de 30 @ gringos, últimos 30 posts de cada, ordenados por curtida; reels sem música protegida baixados e vistos em quadros. Como hashtag não abre pela API, os nomes vieram do **TikTok (HasData, ~16 chamadas)**: os mesmos criadores postam igual nos dois, e lá dá pra ler a **transcrição** (o nome de cada efeito falado). Nada curtido, seguido ou comentado.

**Abrem pela API:** @charles.unemployed (109 mil), @lucaswebq (705 mil), @adrien.ninet (299 mil), @coding.stella (675 mil), @frontendjoe (412 mil), @codepen (63 mil), @mengto (19 mil), @lusionltd, @uiverse.io, @jh3yy, @settigation, @aiwebforge. **Não abrem** (pessoal ou nome diferente no IG): webforge6, webloved, saraevuploads, wearebrand.io, mengto.design, codewithsloba, reactbits, greensock, jhey.dev, the.dev.mindset.

## Veredito por conta (o que serve pra GuDev)

| Conta | O que posta | Serve? |
|---|---|---|
| **@charles.unemployed** (Charles Liu) | "10 efeitos que a IA não faz se você não der o NOME", "17 dicas de polimento pro Claude", 8 rodapés, microinterações, pôsteres neo-suíços | **Serve muito.** Melhor conta achada: dá nome técnico de efeito, mostra antes/depois e cita a fonte (IB). |
| **@webforge6** (TikTok; @aiwebforge no IG) | "Como esse site é feito": desmonta site premiado e escreve o prompt ruim × bom com os números | **Serve muito** pra técnica (receitas abaixo). |
| **@webloved** (TikTok) | Mesma linha: stack real de site 3D de loja (sequência de quadros + GSAP + Shopify headless) | Serve; confirma a receita do Pingado. |
| **@saraevuploads / @nicksaraev** | "Aprenda 10 nomes de animação", "5 repositórios pro Claude fazer 3D/motion" | Serve como checklist básico; nada que não temos. |
| **@lucaswebq** (705 mil) | "Powerful Websites You Should Know" parte 850+ | **Quase não serve.** Os mais curtidos (93 mil) são **papel de parede animado de PC** (relógio com Porsche, chip na protoboard, pixel art). Um bom: site de ideias de motion filtrável por efeito (Apple, Duolingo, Revolut). |
| **@adrien.ninet** (299 mil) | Bibliotecas grátis (1,3 mi de views num de UI open source, provavelmente Uiverse; um de React Bits) | Serve só pra confirmar: **React Bits e Uiverse são o que os gringos usam**. Já temos React Bits ligado. |
| **@coding.stella** (675 mil) | Efeito em HTML/CSS/JS "comenta X pro código" (árvore de Natal em ASCII 3D) + publi da Dreamina | Pouco: efeito de vitrine, sem uso em comércio. |
| **@frontendjoe** (412 mil) | Sidebars, logins e dropdowns em CSS "Parte 10" | Não: componente de painel, não site de comércio. |
| **@codewithbhurtel / @frontiend** (TikTok, 3,7 mi e 1,5 mi) | Coração animado em JS | Não. Viraliza, mas é brincadeira. |
| **@settigation** | Microinteração pura em CSS (OTP que vira anel e parafusa num bloco; sacola que voa pro carrinho) | Serve como detalhe (formulário, carrinho). |
| **@mengto** | Landing com partículas e raios de luz feita por IA, "comenta X" | Pouco: é venda de template. |
| **@wearebrand.io** (TikTok, 2 mi) | "Websites in 2026": notebook com site 3D (arara de roupa, guindaste com contêiner) | Serve de **formato de post** (site no notebook real), não de técnica. |

**Padrão de todos:** "comenta PALAVRA que eu mando" (gera milhares de comentários: 15 mil no @mengto, 6 mil no @charles). Não copiar no @gudev.ofc por enquanto (regra do mínimo no Instagram; e responder DM em massa é robô).

## Efeitos com nome, cruzados com o nosso mapa (`18`)

Dos vídeos do @charles.unemployed (406 mil, 74 mil e 10 mil views) e do @saraevuploads:

| Efeito | O que é | Nós |
|---|---|---|
| Liquid cursor reveal | o cursor mexe um fluido que revela **uma 2ª foto** embaixo | ➖ temos fluido (Névoa, Sabor da Cor), falta a revelação de foto |
| 3D page fly-through | a página inteira deita pra trás e vira mundo 3D na rolagem (html-in-canvas do Chrome) | ❌ (experimental, Chrome) |
| Object click momentum | objetos com física, o clique empurra e troca a cor | ➖ letras do 911/ORBIT com Matter.js |
| Particle disintegration | modelo 3D de 150 mil partículas que se desfaz no cursor | ✅ ORBIT 2.0 (fone em partículas) |
| **Genie scroll** | cartões apertam como o "gênio" do Mac na rolagem e voltam ao parar | ❌ **novo** |
| 3D product flip | rolagem gira o produto e **troca o rótulo no meio do giro** | ✅ PRENSA (giro + rótulo) |
| Hyperspace tunnel | túnel de fotos com paredes esticando em dobra | ✅ túnel de fotos (falta o esticão de velocidade) |
| Click path reveal | a home escondida sob máscara que cresce de uma linha até a tela cheia | ➖ cortinas/íris |
| Cylinder carousel | cartões curvados num cilindro 3D inclinado | ➖ (item 75 do `18`, prioridade 5) |
| **Agentic build** | um enxame de cursores "constrói" o site na rolagem | ❌ **novo**, ótimo pro site da própria GuDev |
| Exploded view | componente se separa com rótulos e volta | ✅ ORBIT |
| **Before/after hero** | arrasta um divisor e aparece outro herói inteiro | ❌ **novo**, serve pra barbearia, estética, lava-rápido, reforma, Google em Dia |
| Liquid distortion | a foto ondula e derrete na próxima seção | ➖ vidro/refração |
| **Venom button** | o botão solta tentáculos que agarram o cursor | ❌ **novo** (CTA de WhatsApp memorável; usar com moderação) |
| Spiral gallery | trabalhos orbitam o título em espiral | ✅ Oleira (MotionSites pottery-spiral) |
| Particle portrait | foto de pessoa vira nuvem de pontos 3D | ➖ (fruta → paleta no Sabor da Cor) |
| Image accordion | passa o mouse numa foto, ela abre e as outras apertam | ➖ |
| **ASCII animation** | vídeo redesenhado em letras, quadro a quadro | ❌ (React Bits tem ASCIIText) |
| 3D parallax por mapa de profundidade | foto plana vira 3D com o cursor | ✅ Atelier NØR 3.0 |
| **Dither explosion** | imagem em pontinhos que estoura em riscos de luz na rolagem | ❌ **novo** |
| Lista do 1º vídeo | holographic card, image trail, text roll, stacking cards, liquid metal, magnetic button, image sequence, split flap, cover flow, dock, pinning, flip, reveal footer, CRT, horizontal scroll, curved wipe | quase tudo ✅; faltam **CRT**, **dock** e **curved wipe** |
| Microinterações (IB: Jakub Antalik, 371 mil views) | número que salta em 3D, confete, check de sucesso, grupo de avatares, erro que treme, campo que limpa dissolvendo, skeleton, brilho no texto, menu que se transforma, toast, curtir | detalhe de formulário e carrinho: usar no pedido pro WhatsApp |
| 8 rodapés "que valem a rolagem" | rodapé com **ilustração grande do lugar** (traço e aguada, gravura, nanquim, longa exposição, grão de filme, hora azul) | ❌ **ideia nova**: rodapé com gravura da fachada/rua do cliente |

## Receitas técnicas que valem ouro (@webforge6, legendas lidas)

1. **Sequência de quadros sem travar** (site de construtora, 786 JPGs): carregar **1 a cada 8 quadros primeiro** e preencher o resto depois; `image.decode()` antes de desenhar; ler a posição real da rolagem e suavizar com lerp. → **Melhora a receita do Pingado/PRENSA/911.** Aplicar no próximo.
2. **Andar do prédio clicável sem SVG:** 23 botões transparentes colados por cima da foto da torre (altura ÷ nº de andares), hover liga linha até um cartão com unidade/preço. → Serve pra condomínio, galpão (Andrade), shopping, prédio comercial.
3. **Estádio/cinema "escolha o assento e veja a vista":** 72 fotos + homografia num canvas 2D (`ctx.setTransform`), sem 3D. → Cinema, teatro, restaurante com mesa reservável (Quintal Burger).
4. **Andares que viram vídeo:** render da torre em 22 faixas; clique toca um clipe que termina **no quadro exato** da próxima tela (e o gêmeo ao contrário pra voltar).
5. **Telescópio "3D" que é vídeo:** 21 `<video>` desenhados num canvas preso pelo ScrollTrigger. Confirma: vídeo da rolagem > 3D de verdade quando o produto é fixo.
6. **Chocolate:** 3 cenas pequenas de Three.js + 3 vídeos com `currentTime` amarrado à rolagem, **sem GSAP**.
7. **Passarela de moda:** mola **criticamente amortecida (C = 2·√K)** chega sem quicar; no PC anel 3D, no celular seção presa; pés de todos os modelos alinhados lendo o canal alfa do recorte.
8. **Milkshake:** palavra que estica **só na largura** pra encher a coluna (`scale: var(--w) 1`, medida com `offsetWidth`).
9. **Sorveteria:** card que voa pro carrinho com FLIP manual (já usamos no VEREDA e na Vitrine de pinos).

## Checklist de polimento (@charles.unemployed, "17 Design Polish Tips to Give Claude")
1 menos linhas de alinhamento · 2 meta tags + imagem de prévia · 3 animação a 24 fps ou mais · 4 todos os tons do mesmo matiz · 5 botões numa linha só · 6 gradientes com curva (eased) · 7 zero cortado em código · 8 sobreposições somem em grupo · 9 destaque que salta · 10 usar o sistema de design · 11 manter o anel de foco · 12 nada rola de lado · 13 nada de texto fino pequeno · 14 urgência nas palavras · 15 telas cheias em `svh` · 16 sombra tingida da cor do fundo · 17 aspas penduradas.
E do "o que falta no seu site": tirar "sobrancelha" (eyebrow) que repete o título, tirar borda em tudo, **tirar bolinha verde pulsando** e brilho genérico (cara de IA), aumentar o CTA, grão por cima de gradiente liso, dados animados, entrada em sequência com pausa no título, profundidade no herói com o cursor.
→ Quase tudo já está no `03`; os novos (6, 7, 8, 16, 17, bolinha verde) foram somados lá.

## Ferramentas/sites citados que valem olhar
- **Referência por área** (@yatesvids, 117 mil): animação → apple.com; onboarding → Duolingo; UI → Linear; tipografia → Pentagram; minimalismo → Muji; busca e filtros → Airbnb; direção de arte → Aesop; landing → Stripe; microinteração → Framer.
- **Design com IA** (@charles.unemployed): Archetype (fonte por uso), Screen Design, Iconly, Collect UI, **MotionSites** (já temos), Spora.
- **threeui** (github.com/MengTo/threeui, 160+ heróis 3D open source): conferir licença antes de qualquer uso.
- Bibliotecas que todo mundo indica: GSAP (grátis desde 2025), Lenis, **React Bits** (o "hidden gem" de 1,3 mi de views é o que já usamos), Uiverse.

## O que NÃO serve
- Papel de parede animado, gerador de jogo, "acesso grátis a todos os modelos de IA" (o que mais viraliza no lucaswebq): nada de site de comércio.
- Componente de painel (sidebar, login, dashboard): não é nosso produto.
- Coração/galáxia em JS: brincadeira de programador.
- "Construa e publique site sem código" (construtores com IA): concorrente do nosso serviço, não ferramenta.
- "Comenta X que eu te mando": isca de DM; no @gudev.ofc só se o Davi responder na mão.

## Próximos efeitos sugeridos (ordem)
1. **Before/after hero** (arrastar e ver o antes/depois): barbearia, estética, lava-rápido e, principalmente, **post do Google em Dia** (perfil antes × depois).
2. **Genie scroll** no cardápio/portfólio.
3. **Rodapé ilustrado** com gravura da fachada do cliente.
4. **Agentic build** pro site da GuDev (cursores montando o site).
5. Aplicar o **carregamento 1-a-cada-8 + decode** no próximo site com sequência de quadros.
