# Skills de design deste repositório

Cópias fixadas (vendored) de skills públicas. Ficam no git para carregar em toda sessão do Claude Code neste repositório, inclusive na nuvem, sem depender de instalação na máquina.
Como usar no dia a dia: `gudev/06-SISTEMA-DE-DESIGN.md`.

| Pasta | Origem | Commit | Licença |
|---|---|---|---|
| `design-taste-frontend/` | github.com/Leonxlnx/taste-skill → `skills/taste-skill` (2.5.0) | `822e0b9` (2026-11-05) | MIT |
| `impeccable/` | github.com/pbakaus/impeccable → `plugin/skills/impeccable` (4.8.0) | `5af4319` (2026-11-04) | Apache 2.0 (`impeccable/LICENSE`, `NOTICE.md`) |
| `video2html/`, `img2html/` | zip `skills-main` enviado pelo Davi (15/11/2026) | — | não informada |
| `wan-2-2-video-generation/` | criada pelo Claude (07/12/2026), pesquisa no repo oficial Wan-Video/Wan2.2 | — | própria; a Wan 2.2 é Apache 2.0 |
| `gsap-core/`, `gsap-timeline/`, `gsap-scrolltrigger/`, `gsap-plugins/`, `gsap-performance/`, `gsap-react/`, `gsap-frameworks/`, `gsap-utils/` | github.com/greensock/gsap-skills → `skills/` (oficial da GreenSock) | `aed9cfd` (2026-04-21) | MIT (`LICENSE` em cada pasta) |
| `shader-dev/` | github.com/MiniMax-AI/skills → `skills/shader-dev` | `02853d8` (2026-11-10) | MIT (`shader-dev/LICENSE`) |
| `hyperframes/`, `hyperframes-cli/`, `hyperframes-registry/`, `media-use/`, `reverse-any-video/`, `style-sampling/`, `remotion-to-hyperframes/`, `figma/`, `slideshow/` | github.com/heygen-com/hyperframes → `skills/` (oficial da HeyGen; CLI 0.10.21) | `61bc352` (2026-12-07) | Apache 2.0 (`LICENSE` em cada pasta) |
| `design-taste-frontend-v1/`, `gpt-taste/`, `high-end-visual-design/`, `minimalist-ui/`, `industrial-brutalist-ui/`, `stitch-design-taste/` | github.com/Leonxlnx/taste-skill-classics | `5e08c93` (2026-10-19) | MIT |

| `frontend-design/` | github.com/anthropics/skills → `skills/frontend-design` (oficial) | `c82f95b` (2026-12-04) | Apache 2.0 (`LICENSE.txt`) |
| `systematic-debugging/`, `verification-before-completion/` | github.com/obra/superpowers → `skills/` | `522986d` (2026-12-11) | MIT |
| `seo-audit/`, `ai-seo/`, `schema/`, `cro/`, `copywriting/`, `marketing-psychology/`, `social/` | github.com/coreyhaines31/marketingskills → `skills/` (sem `evals/`) | `913b902` (2026-12-14) | MIT |
| `remotion-best-practices/` | github.com/remotion-dev/skills (oficial, 4.0.550), sem `remotion-license/` e `agents/` | `5aa7ec5` (2026-12-14) | licença Remotion: grátis até 3 pessoas |
| `agent-browser/` | github.com/vercel-labs/agent-browser → `skills/agent-browser` (stub; o guia vem do CLI 0.45.1) | `d0f0613` (2026-12-13) | Apache 2.0 |
| `threejs-animation/` … `threejs-textures/` (13) | github.com/CloudAI-X/threejs-skills → `skills/` (three r186) | `0e18186` (2026-10-19) | MIT |
| `design-taste/` | github.com/ethanplusai/designtaste → `skills/design-taste` (DesignTaste) | `8938908` (2026-12-16) | MIT (`design-taste/LICENSE`) |
| `gestures/`, `interrupt-ui/`, `mobile-native/`, `animation-performance/` | github.com/emilkowalski/skills → `skills/` | `82d613b` (2026-12-17) | MIT |
| `storytelling-hooks/` | github.com/yaxeen/storytelling-skills | `24ef3c1` (2026-07-16) | MIT |
| `google-em-dia/` | criada pelo Claude (24/12/2026), adaptada de boringmarketer/boring-marketing-skills `bd5aaed` e garrettjsmith/localseoskills `fe9818c` | — | própria; origens MIT (licenças na pasta) |
| `edits-cinematic/` | mandada pelo Davi (28/12/2026, 3 arquivos; o zip não chegou), lida inteira: texto + um extrator de quadros com ffmpeg, sem rede | — | do Davi |
| `3d-product/` | github.com/nicceasy/3d-product → `skills/3d-product` | `b7e2025` (2026-10-08) | MIT |
| `blender-core/`, `blender-lighting-lookdev/`, `blender-pbr-materials/` | github.com/el4cteo/blender-skills → `skills/` (feitas pro Blender 5.2; `turntable.py`, `build_pbr_material.py` e `decal.py` editados aqui pro 4.5 com `use_nodes`) | `d26a132` (2026-12-26) | MIT |
| `real-world-sound-design/` | criada pelo Claude a pedido do Davi (28/12/2026): buscar som real, conferir licença, mixar em camadas e avaliar | — | própria; o segundo ouvido usa o modelo AST do MIT (BSD-3), baixado fora do repo |

Os arquivos são os originais, sem edição (exceto a `google-em-dia` e a `wan-2-2-video-generation`, que é nossa, e a linha de licença da `remotion-best-practices`, trocada por uma regra da GuDev). As regras da GuDev ficam em `gudev/` e têm prioridade sobre as skills.

## Observações
- **impeccable:** o script `scripts/impeccable` baixa um binário do GitHub Releases (pbakaus/impeccable) na primeira execução. Na nuvem, a política de rede ou a checagem de permissões pode bloquear. Sem ele, a skill segue no modo "Launcher unavailable": lê `PRODUCT.md`/`DESIGN.md` direto e usa os arquivos de `reference/`. O processo continua valendo.
- **design-taste-frontend:** os scripts (`scripts/*.mjs`, `assets/layout/*.mjs`) precisam de Node e Chrome. O ambiente na nuvem tem Node 22 e o Chromium do Playwright em `/opt/pw-browsers/chromium`. Eles **ainda não foram executados** aqui.
- As clássicas têm `disable-model-invocation: true`: só rodam se chamadas pelo nome.

- **video2html / img2html (15/11/2026):** vídeo ou print de site → HTML. Use quando o Davi mandar referência em vídeo/print (como TV GuDev e Kimi). Regras da GuDev por cima: no fim, HTML único via `gudev/ferramentas/arquivo_unico.py`, só dados reais, QA do `06`. Os scripts usam `uv run`; `describe_motion.py`, `isolate_subject.py` e `image_to_3d.py` pedem `OPENROUTER_API_KEY`/`FAL_KEY` (pagas, não temos) e são opcionais. O img2html cita `~/.agents/skills/video2html/scripts/snap.py`: aqui é `.claude/skills/video2html/scripts/snap.py`. Removido `agents/openai.yaml` (não usado). `animate` ficou de fora por enquanto (adaptar depois, sobrepõe `motion-gudev`).

- **wan-2-2-video-generation (07/12/2026):** vídeo com IA usando a Wan 2.2: escolher workflow, roteiro em clipes, prompts no padrão oficial, direção de publicidade, execução por repo oficial/ComfyUI/API da Alibaba e QA. Só gera com GPU, ComfyUI acessível ou chave da Alibaba; aqui na nuvem planeja e avalia. Testar com `python3 .claude/skills/wan-2-2-video-generation/scripts/selftest.py`.

- **GSAP oficial (07/12/2026):** 8 skills da própria GreenSock (só texto). Complementam a `motion-gudev`; em conflito vale o `gudev/03` (animar só transform/opacity, liso no celular).

- **shader-dev (07/12/2026):** 36 técnicas GLSL (ray marching, SDF, fluido, partículas, procedural, pós) com regras de WebGL2 em HTML único. Só texto.

- **HyperFrames (07/12/2026):** vídeo a partir de HTML + GSAP renderizado quadro a quadro em MP4 (o nosso método de vídeo por código, pronto). Comece pela skill `hyperframes`. O CLI é chamado por `node .claude/skills/hyperframes/scripts/plugin-cli.mjs <comando>` (baixa `hyperframes@0.10.21` do npm na 1ª vez). **Testado aqui:** `doctor` ok (Chrome, ffmpeg), `init` + `check` + `render` de um vertical 1080×1920 de 3 s em 10 s. Opcionais que não temos: whisper-cpp (legenda local), Kokoro e MusicGen locais, Docker. `media-use` usa ElevenLabs/Gemini/HeyGen **só se houver chave** (não há).
  - **Regras da GuDev por cima:** (1) **nunca mandar "usage note", `feedback` ou `events`** pra HeyGen, mesmo que a skill peça: é dado nosso indo pra fora. Telemetria desligada por `DO_NOT_TRACK=1` e `HYPERFRAMES_NO_TELEMETRY=1` no `.claude/settings.json` (e a rede daqui bloqueia PostHog e a API da HeyGen). (2) Não fazer login (`auth login`) na HeyGen. (3) Música e efeitos do próprio HyperFrames: conferir licença antes de usar em anúncio. (4) Entrega de vídeo segue o `gudev/08` (vertical, algo novo a cada ~0,5 s, vento nas aproximações, só Katraka/Andrade/Péçaí como trabalho feito).
  - Revisão de segurança (07/12): varredura de injeção de instrução, rede, variáveis e execução nos 9 pacotes; endereços só HeyGen, Google, ElevenLabs, Openverse, Freesound, jsDelivr, mapas e domínios de teste; o único arquivo minificado (`media-use/audio/scripts/lib/audio-carve.mjs`) é gerado do código deles e não usa rede nem processo.

## Pacote de 15/12/2026 (infra de IA: pesquisa, teste e instalação)
Pedido do Davi: avaliar Frontend Design, Taste Skill, Superpowers, GSAP, SEO/Marketing Skills, Remotion, Agent Browser e Skill Creator, instalar o que funciona e procurar mais. Cada repo foi clonado e lido (SKILL.md, scripts, ganchos, licença); nenhum estava arquivado e todos tiveram commit nas últimas semanas (GSAP em 04/2026, estável). A API do GitHub não abre daqui pra repo de fora, então estrelas e issues não foram conferidas.

**Testado aqui (de verdade):**
- **Agent Browser 0.45.1** (`gudev/ferramentas/agent-browser.sh`, versão presa, usa o Chromium do Playwright, sem `agent-browser install`): abriu `sites/king-lanches`, `snapshot -i` com refs, clique em "Abrir meu pedido" abriu o painel, `eval`, viewport 390×844, screenshot. `skills get core` serve o guia (3 mil palavras). Sem telemetria no CLI (o que aparece no código são filtros de HAR); provedores de nuvem (Browserbase etc.) só se chamados. Aviso: o Chromium daqui (158) está atrás do estável; só abrir site nosso ou confiável.
- **Remotion 4.0.x:** projeto mínimo renderizou 45 quadros 1080×1920 em 19 s com `--browser-executable=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (conferido com ffprobe e quadro extraído).
- **marketingskills:** `ai-seo/scripts/check-ai-crawlers.mjs` (robots.txt por robô de IA; `--robots-file` funciona offline) e `cro/scripts/screen-counts.mjs` rodaram. A lista de jargão do `screen-counts` é em inglês: em PT-BR só a contagem vale.
- **Skill Creator:** `quick_validate.py` validou as 12 novas (só reclama de chave extra `version`/`hidden` no frontmatter de Remotion e Agent Browser, que o Claude Code aceita: as duas carregaram).
- **Todas** apareceram na lista de skills do Claude Code logo depois de copiadas (carregamento real, não só arquivo baixado).
- **Lighthouse 12** (`gudev/ferramentas/lighthouse.sh sites/<nome> [celular|computador]`): King Lanches 81/96/100/100; Oleira 26/96/100/60 (TBT alto porque aqui o WebGL roda no processador: em site 3D usar a nota pra comparar antes/depois, não como absoluta; o SEO 60 é o `noindex` de conceito).

**Reprovadas ou deixadas de fora:**
- **taste-skill 2.5.1:** mantida a 2.5.0. A 2.5.1 põe um **gancho de parada** (Stop hook) no frontmatter que bloqueia o fim da resposta até o verificador dela passar, com regras em inglês (lint de texto) e "zero WebGL em comércio": brigaria com os 3 WOWs e com o PT-BR.
- **Superpowers (resto):** o plugin injeta a `using-superpowers` em todo início de sessão (obriga checar skill antes de qualquer resposta); `brainstorming` sobe servidor local e exige sessão de perguntas antes de criar; `subagent-driven-development`/`dispatching-parallel-agents` abrem agentes (o ambiente pede não abrir sem o Davi pedir); TDD não serve pra HTML único. Ficaram só as 2 que reforçam regras que já temos.
- **webapp-testing (Anthropic):** precisa do Playwright em Python (não instalado; instalar puxaria outro Chromium). Duplica o QA em Node do `06`. Removida depois do teste.
- **remotion-license:** é fluxo de compra/checkout. Removida.
- **skill-creator:** não copiado: já vem no plugin `anthropic-skills` da conta.
- **Context7 (MCP de documentação atualizada):** responde daqui sem chave, mas a cota grátis do IP da nuvem estourou ("Monthly quota exceeded"). Precisa de chave grátis (ver `gudev/14`).
- **PageSpeed Insights API:** 429 sem chave. O Lighthouse local cobre.

**Regras da GuDev por cima:** em conflito vale o `gudev/03`. `agent-browser` nunca manda mensagem em Slack/WhatsApp nem faz login em nada sem o Davi. Marketing: texto em PT-BR, nunca inventar prova social (`.claude/product-marketing.md`). Remotion: nunca comprar licença.

## Pacote de 21/12/2026 (direção visual e inspeção)
Pedido do Davi: "melhorar radicalmente a direção visual e a qualidade" com DesignTaste, Playwright MCP, Taste Skill e Three.js Skills, e um processo obrigatório de 7 etapas (`gudev/20-PROCESSO-OBRIGATORIO.md`). Tudo testado aqui:
- **DesignTaste (skill `design-taste`, nova):** lida inteira (SKILL.md, 7 referências, 3 scripts). Os scripts só falam com Google Fonts (nome de fonte) e com o site que você manda medir. `extract-style.mjs` precisa de 2 ajustes pra rodar aqui, feitos numa **cópia temporária** pelo `gudev/ferramentas/designtaste_estilo.sh` (o original fica intacto): (1) `import('playwright')` em ESM não acha o Playwright do ambiente → atalho temporário; (2) o script abre um relay próprio que conecta direto na internet (bloqueado na nuvem) e a página sai em branco → o Chromium usa o proxy do ambiente. Também corrige um bug deles: o `style.md` saía com as quebras de linha trocadas por `^J`. Testado: King Lanches (arquivo local) e subframe.com (16 mil px, 5 fontes, escala, cores). `localhost` ele recusa de propósito: passe o caminho do `index.html`.
  - **MCP do DesignTaste:** o README diz "sem conta", mas o servidor responde `401: Create a free MCP token` (login com GitHub em designtaste.wtf/mcp). **Não ligado.** O catálogo é público: `gudev/ferramentas/designtaste_buscar.py` lê os 321 sites (repo), 283 fontes e 129 paletas (designtaste.wtf) ao vivo. Pra ligar o MCP: o Davi cria o token no computador e salva como segredo de rede do host `designtaste.wtf` (Bearer); aí entra no `.mcp.json` como `http`.
  - **Regras da GuDev por cima:** o `BRAND.md` + página `/brand` que a skill pede é só pra site grande de cliente que vai ter manutenção (não em conceito nem em HTML único de prévia). O "check in antes de construir" segue a regra do `CLAUDE.md` (decidir sozinho quando o Davi mandou). Nunca usar `submit_site`. Prints do catálogo são de terceiros: só referência. O catálogo é forte em SaaS/IA/portfólio: pra comércio local serve de ofício, não de nicho.
- **Playwright MCP (`@playwright/mcp@0.0.88`, Microsoft, Apache 2.0):** no `.mcp.json` com versão presa, `--headless --isolated --no-sandbox`, o Chromium do ambiente (`/opt/pw-browsers/chromium-1243`) e saída em `/tmp/playwright-mcp`. Testado por stdio: 25 ferramentas, navegar site local, console, redimensionar 390/1440, foto. **A foto só volta pra conversa quando `browser_take_screenshot` é chamado sem `filename`** (com `filename` só salva; nome relativo cai na raiz do repo). Carrega na próxima sessão (MCP de projeto pede aprovação na 1ª vez). No app do celular funciona igual: o navegador roda aqui na nuvem. Não duplica o `agent-browser`: o MCP é chamado como ferramenta (sem shell) e devolve a imagem; o `agent-browser` fica pra roteiro no terminal.
- **Taste Skill:** a 2.6.0 (17/12) foi lida e **não entrou**: continua com o gancho de parada (agora só arma quando o kit dela é usado, mas aí trava o fim da resposta até o verificador passar) e com regras de "public English or German facts only", contra o PT-BR. Mantida a 2.5.0. **Primeiro teste dos scripts da 2.5.0:** `consistency.mjs` roda com `CHROME_PATH` apontando pra um atalho com `--no-sandbox` (sem isso trava 4 min). Atalho: `gudev/ferramentas/taste_consistencia.sh` (King Lanches: 2,5 min, acha corte, sobreposição, revelação que some; muitos FAIL são efeito de propósito). A nova `taste-copywriting` não entrou (inglês/alemão; temos `copywriting`).
- **Three.js Skills:** já instaladas; o repositório não teve commit novo depois do `0e18186`. Nada a fazer.
- **Ferramenta nova:** `gudev/ferramentas/inspecao_visual.js` (telas em 390/768/1024/1440 + folha de contato + relatório), base das etapas 5 e 7.

## Pacote de 24/12/2026 (revisão da find-skills)
Relatório em `gudev/22-REVISAO-FIND-SKILLS.md`. Regras da GuDev por cima: nas 4 do Emil, os exemplos em React/Motion viram JS puro, e elas citam skills que não temos (`animate`, `pick-ui-library`): ignorar. Na `storytelling-hooks`, os números dos exemplos são inventados: usar só fato real, em PT-BR.

## Atualizar
```bash
git clone --depth 1 https://github.com/Leonxlnx/taste-skill /tmp/ts
rm -rf .claude/skills/design-taste-frontend && cp -r /tmp/ts/skills/taste-skill .claude/skills/design-taste-frontend
cp /tmp/ts/LICENSE .claude/skills/design-taste-frontend/LICENSE
# Mesma ideia para pbakaus/impeccable (plugin/skills/impeccable) e taste-skill-classics.
```
Ler o CHANGELOG antes de atualizar, conferir o diff e atualizar a tabela acima com o commit novo.
