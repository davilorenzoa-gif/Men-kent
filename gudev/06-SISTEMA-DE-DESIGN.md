# Sistema de design e engenharia (skills + processo)

Como trabalhar em qualquer site ou app: processo, skills instaladas e controle de qualidade.
Vale para site de cliente GuDev **e** para projetos próprios (ex.: `sites/porsche-911`).

**Desde 11/12/2026:** antes de qualquer projeto, ler `GUDEV_MASTER_KNOWLEDGE.md` (raiz do repo: 10 fases, direção de arte por nicho, tecnologias, conversão, autocrítica) e olhar `gudev/biblioteca-efeitos/` (21 efeitos de interface testados, catálogo em `EFEITOS.md`).

## Ordem de autoridade (quando duas regras brigam)
1. `gudev/03-PADRAO-DE-SITE.md` (site de cliente GuDev): 3 WOWs, HTML único, só dados reais, regras de celular, checklist de 19.
2. Skill `impeccable`: o **processo** (init → shape → craft → critique → audit → polish).
3. Skill `design-taste-frontend`: as regras anti-"cara de IA" e a rota de redesign.
4. Skills clássicas (`minimalist-ui`, `industrial-brutalist-ui` etc.): **só quando chamadas pelo nome**, como direção de estilo.

### Conflitos conhecidos (e quem ganha)
| Assunto | Skill diz | GuDev faz |
|---|---|---|
| Efeitos em comércio local | taste-skill: café, loja, salão = zero WebGL e zero efeito de rolagem | **3 WOWs continuam obrigatórios.** A taste-skill vale para o que fica em volta deles (o resto calmo). |
| Fotos | taste-skill busca fotos de banco (Unsplash/Wikimedia) | Só foto real do negócio. Foto de banco ou IA só se estiver marcada "foto ilustrativa", e nunca como se fosse do cliente. |
| Arquivos | taste-skill começa de `starter.html` + `system.css` + `system.js` | **Um HTML só**, CSS e JS dentro. Dá pra copiar trechos do starter, colando inline. |
| Bibliotecas | cada skill tem as suas | Só GSAP 3.13.0 (+ plugins da mesma versão) e Lenis 1.1.13, versão fixa + SRI. |
| Cópia do texto | skills escrevem em inglês | Português do Brasil, do jeito que o cliente fala. |

## Processo (Impeccable), passo a passo
Cada passo tem um comando da skill `impeccable` (`/impeccable <comando> <alvo>`).

| Fase | Comando | O que sai |
|---|---|---|
| Init: entender negócio, público, objetivo | `init` | `PRODUCT.md` na pasta do projeto (`sites/<nome>/`) |
| Document: sistema visual | `document` | `DESIGN.md`: paleta (4 a 6 cores com hex), fontes e papel de cada uma, raio, sombra, movimento |
| Shape: UX antes de codar | `shape` | Arquitetura das seções, onde fica cada CTA de WhatsApp, onde entram os 3 WOWs |
| Craft: construir e iterar olhando | `craft` | O HTML, conferido em 390, 768, 1024 e 1440 px |
| Extract: padrões reutilizáveis | `extract` | Tokens e componentes repetidos viram variáveis CSS e funções JS únicas |
| Critique: hierarquia, clareza | `critique` | Lista do que confunde ou parece template |
| Audit: acessibilidade, performance, responsivo | `audit` | Problemas técnicos com prioridade |
| Polish: acabamento | `polish` | Ajuste fino, **tirar um enfeite**, entrega |

Outros úteis: `typeset` (tipografia), `colorize`, `animate`, `quieter` (baixar o barulho), `bolder`, `harden` (estados de erro e vazio), `optimize` (peso e velocidade), `adapt` (celular).

**Antes de codar** sempre: o plano de 4 linhas do `03-PADRAO` (paleta, fontes, esboço, princípio único) + a pergunta "isso ficaria igual pra qualquer pizzaria ou salão?".

## Política de efeitos (cada um precisa de motivo)
- **Glassmorphism:** só quando há imagem ou vídeo atrás e o vidro resolve legibilidade (menu fixo sobre o hero, barra do WhatsApp sobre foto). Nunca em grade de cards. Sempre com fallback sólido (`@supports not (backdrop-filter: blur(1px))`) e contraste AA.
- **Gradiente:** só se vier da marca (fachada, embalagem, logo). Nada de roxo→azul de template.
- **Animação:** os 3 WOWs são a estrela; o resto entra quieto. Animar só `transform` e `opacity`. Duração entre 150 e 400 ms em microinterações; curvas `cubic-bezier(.2,.7,.2,1)` ou parecidas. "Reduzir movimento" = fade curto, não desligar tudo.
- **Transição "cinematográfica":** no máximo uma por página (a abertura), e com tempo total abaixo de ~2,5 s antes do conteúdo aparecer.

## Reformular projeto existente
1. Abrir no navegador e tirar print do **antes** (390 e 1440 px).
2. Listar problemas de design e de engenharia, separando "quebra" de "gosto".
3. Preservar marca, textos, links, nomes de campos, URLs e tudo que funciona.
4. Mudar na ordem: tipografia → cor → enquadramento/espaço → estados → componentes.
5. Print do **depois** nas mesmas larguras e listar o que mudou e por quê.

## Controle de qualidade (antes de dizer "pronto")
**Desde 21/12/2026 o QA é a etapa 7 do processo obrigatório (`gudev/20-PROCESSO-OBRIGATORIO.md`)**, depois da inspeção visual com fotos (`node gudev/ferramentas/inspecao_visual.js sites/<nome>`, folhas lidas tela por tela) e da correção. A lista abaixo continua valendo dentro dela.
Rodar no Playwright (já instalado no ambiente na nuvem):
- Larguras 390, 768, 1024 e 1440 px: sem rolagem horizontal, nada cortado, nada sobreposto.
- Console sem erro e sem 404 de imagem, fonte ou script.
- Todo botão e link testado: WhatsApp abre com a mensagem certa, âncoras rolam pro lugar certo.
- Imagens: `alt`, `height:auto`, `loading="lazy"` fora do topo, peso razoável (<300 KB cada quando possível).
- Contraste AA, foco visível no teclado, "reduzir movimento" testado.
- Modo `?embed` e modo dentro de iframe (regras do `03-PADRAO`).
- Checklist dos 19 itens.
- Nada de texto de preenchimento, botão sem ação ou "lorem ipsum".
- Diga o que foi verificado e o que **não** deu pra verificar. Nunca afirmar que testou sem ter testado.

## Skills instaladas (em `.claude/skills/`, carregam em toda sessão deste repositório)
| Skill | Origem | Quando entra |
|---|---|---|
| `impeccable` (v4.8.0) | pbakaus/impeccable, Apache 2.0 | Automático em trabalho de interface; ou `/impeccable <comando>` |
| `design-taste-frontend` (2.5.0) | Leonxlnx/taste-skill, MIT | Automático ao criar ou reformular página. Já inclui o antigo `redesign-existing-projects`. Verificador: `gudev/ferramentas/taste_consistencia.sh` |
| `design-taste` (21/12/2026) | ethanplusai/designtaste, MIT | Referências medidas (`designtaste_buscar.py`, `designtaste_estilo.sh extract-style`) e glance check. Regras por cima no `.claude/skills/README.md` |
| Playwright MCP (21/12/2026) | microsoft/playwright-mcp 0.0.88, Apache 2.0 (`.mcp.json`) | Inspeção e interação no navegador como ferramenta, com foto que volta pra conversa |
| `design-taste-frontend-v1`, `gpt-taste`, `high-end-visual-design`, `minimalist-ui`, `industrial-brutalist-ui`, `stitch-design-taste` | Leonxlnx/taste-skill-classics, MIT | Só chamando pelo nome |

| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance`, `gsap-react`, `gsap-frameworks`, `gsap-utils` | greensock/gsap-skills (oficial), MIT | Automático ao animar com GSAP (sites e vídeos). Em conflito, vale o `03` |
| `shader-dev` | MiniMax-AI/skills, MIT | Automático em shader/WebGL (fluido, partículas, ray marching, procedural) |
| `hyperframes` (+ `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`, `remotion-to-hyperframes`, `figma`, `slideshow`) | heygen-com/hyperframes (oficial), Apache 2.0 | Vídeo feito de HTML/GSAP renderizado em MP4 (Reels, comerciais, recriar vídeo de referência). **Nunca mandar feedback/nota de uso pra HeyGen** |
| `frontend-design` | anthropics/skills (oficial), Apache 2.0 | Direção de arte própria por assunto (15/12/2026). Curta; soma com a `impeccable`. Em conflito, vale o `03` |
| `threejs-*` (13: fundamentals, geometry, materials, lighting, textures, loaders, animation, interaction, shaders, postprocessing, performance, asset-pipeline, react-three-fiber) | CloudAI-X/threejs-skills, MIT, three r186 | Automático em cena 3D (15/12/2026) |
| `remotion-best-practices` | remotion-dev/skills (oficial), licença Remotion (grátis até 3 pessoas) | Só vídeo em React. **HyperFrames continua o padrão de vídeo por código** (15/12/2026) |
| `agent-browser` | vercel-labs/agent-browser, Apache 2.0 | QA clicando no site pelo terminal: `gudev/ferramentas/agent-browser.sh` (15/12/2026) |
| `systematic-debugging`, `verification-before-completion` | obra/superpowers, MIT | Bug: achar a causa antes de mexer. "Pronto": só com o teste rodado (15/12/2026) |
| `seo-audit`, `ai-seo`, `schema`, `cro`, `copywriting`, `marketing-psychology`, `social` | coreyhaines31/marketingskills, MIT | SEO local, JSON-LD, conversão, texto, posts. Leem `.claude/product-marketing.md` (contexto da GuDev). Em PT-BR o filtro de texto é o do `03` (15/12/2026) |

Detalhes, versões e como atualizar: `.claude/skills/README.md`.

### Não instaladas, e por quê
- `redesign-existing-projects`: aposentada pelo autor; virou parte da `design-taste-frontend`.
- `full-output-enforcement`: removida pelo autor na 2.1.1. A regra "entregar completo" está no `CLAUDE.md` e na `impeccable` ("Finish the job").
- **Avaliadas em 15/12/2026 e deixadas de fora** (relatório completo no `.claude/skills/README.md`): taste-skill 2.5.1 (põe um gancho de parada que trava o fim da resposta até o verificador dele passar, com regras em inglês e "zero WebGL em comércio", contra os 3 WOWs: ficamos na 2.5.0), o resto do Superpowers (gancho de início que obriga skill em toda resposta, TDD e subagentes que não combinam com HTML único nem com a regra de não abrir agente sem pedir), `webapp-testing` da Anthropic (pede Playwright em Python, que não temos; o nosso QA em Node faz o mesmo), `remotion-license` (fluxo de compra), `skill-creator` (já vem pelo plugin da Anthropic nesta conta; testado o validador).
- `image-to-code` (agora em Leonxlnx/imagegen-skills): exige gerar imagem antes de codar, feita para o Codex. O Claude Code não gera imagem, então não funciona aqui. Se tiver print ou mockup, é só mandar: o Claude lê a imagem direto.

## React Bits pelo MCP (09/12/2026)
- **O que é:** o React Bits (reactbits.dev, ~320 componentes animados: fundos, texto, cursor, cartões, 3D) ligado ao Claude pelo **servidor MCP do shadcn**. O Claude busca, lê o código e as opções de cada componente sozinho, sem o Davi mandar link.
- **Configuração no repo:** `components.json` na raiz (registro `@react-bits` → `https://reactbits.dev/r/{name}.json`) e entrada `shadcn` no `.mcp.json` (`npx -y shadcn@latest mcp`). Host `reactbits.dev` liberado no ambiente "GuDev sites (fotos livres)". As ferramentas (`get_project_registries`, `search_items_in_registries`, `view_items_in_registries`, `get_item_examples_from_registries`...) aparecem numa sessão nova; pelo terminal funciona sempre: `npx -y shadcn@latest search @react-bits -q <termo>` e `npx -y shadcn@latest view @react-bits/<Nome>-JS-CSS`.
- **Variantes:** cada componente vem em 4 (`-JS-CSS`, `-JS-TW`, `-TS-CSS`, `-TS-TW`). Pra converter pra HTML puro, ler sempre a **`-JS-CSS`** (sem TypeScript e sem Tailwind).
- **Como a GuDev usa:** banco de efeito, não biblioteca. Ler o código, entender a técnica e **reescrever do zero em JS puro** dentro do site (como em `gudev/efeitos/react-bits-convertidos.html`). Nunca rodar `shadcn add` num site da GuDev (é React; os sites são HTML único).
- **Licença: MIT + Commons Clause.** Pode usar em site de cliente, inclusive comercial, **dentro do site**. Não pode vender nem redistribuir os componentes em si, nem sozinhos nem "como versão portada". Então: efeito convertido vive dentro do site do cliente; nada de pasta/arquivo de "componentes React Bits convertidos" pra vender ou distribuir, e não colar o código original no repo (é público).
- O `get_audit_checklist` do MCP é do shadcn (projetos React); o QA da GuDev continua sendo o deste arquivo.
- **1º teste (09/12/2026):** `gudev/efeitos/ferrofluido-ima.html`, técnica do **Ferrofluid** do React Bits lida pelo registro e reescrita do zero em WebGL2 puro (19 KB, sem biblioteca), com um gesto nosso: **o nome do cliente nasce em espinhos, como ferrofluido em cima de um ímã**. O dedo levanta um cone de fluido, o toque solta um pulso em anel, dá pra digitar o nome de qualquer lead, ligar/desligar o ímã e trocar a luz (quente, fria, estúdio). No celular os espinhos encolhem (`mundo = 0.72`) pra caber o nome. Usos: barbearia, tatuagem, oficina, som automotivo, perfumaria (preto brilhante). Falta ver o fps num celular de verdade (aqui o WebGL é por software).
- **Base de conhecimento completa (10/12/2026):** `gudev/reactbits-knowledge/` (começar pelo `README.md`). Os 223 componentes lidos no código e medidos (`COMPONENT-INDEX.md`, gerado por `gudev/ferramentas/reactbits_analisar.py`, que também sugere por nicho: `--offline --nicho restaurante`), curadoria por categoria, receitas por nicho (`combinations/`), padrões de desempenho, `DESIGN-SYSTEM.md` (tokens de duração, curva e mola) e o **kit próprio** `examples/kit/gudev-motion-kit.js` (16 efeitos em JS puro, zero dependência, código nosso) com a demo **GUDEV — Interactive Experience Lab** (`examples/lab/`, arquivo único de 489 KB). Num site novo: ver se o efeito já está no kit antes de converter outro.

## Figma
- Conector oficial existe (claude.ai → Configurações → Conectores → Figma). Ainda **não está conectado** nesta conta (verificado em 05/11/2026).
- Depois de conectar, abrir uma sessão nova. Aí dá pra ler layout, medidas, tipografia e variáveis (`get_design_context`, `get_variable_defs`, `get_screenshot`) antes de implementar.
- No Claude Code no próprio PC: `claude mcp add --transport http figma https://mcp.figma.com/mcp --scope user` e depois `/mcp` → Authenticate.
