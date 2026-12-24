# 14 · Skills e repertório pra vídeo, 3D e imagem

> Revisão mais nova (24/12/2026, pela `find-skills`): `gudev/22-REVISAO-FIND-SKILLS.md`.

Pesquisa de 07/12/2026, pedido do Davi: "pesquisa skills e repertórios na internet pro que a gente mexe (vídeo, objetos 3D, imagens) e guarda na memória pra sempre".
**Instaladas em 07/12/2026:** HyperFrames (9 skills), GSAP oficial (8) e shader-dev, em `.claude/skills/` (origem, commit e regras no `.claude/skills/README.md`). O resto é o mapa pra escolher. Antes de instalar qualquer uma: seguir as regras abaixo.

Legenda: ✅ conferido na fonte (clonei o repo e li os `SKILL.md` e a licença) · 🔎 só por busca/agregador (conferir antes) · 🖥️ roda aqui na nuvem · 🔑 precisa de chave · 🎮 precisa de GPU ou programa no computador.

---

## Central de produção por área (15/12/2026)
Pacote instalado e testado em 15/12 (detalhe, commits e testes no `.claude/skills/README.md`). O que usar pra cada coisa:

| Área | Usar | Observação |
|---|---|---|
| 1. Site premium | `impeccable` (processo), `frontend-design` (direção por assunto), `design-taste-frontend` 2.5.0, `motion-gudev` | Em conflito vale o `03` |
| 2. 3D e interação | `threejs-*` (13, three r186), `shader-dev`, Poly Haven, React Bits (MCP shadcn) | `threejs-asset-pipeline` = comprimir GLB (gltf-transform) |
| 3. Animação de cinema | `gsap-*` (8 oficiais), `motion-gudev`, MotionSites, Profitize | — |
| 4. Vídeo com IA / por código | `hyperframes` (padrão), `remotion-best-practices` (só se for React), `wan-2-2-video-generation` | Aqui não gera vídeo de IA (sem GPU/chave) |
| 5. Referências visuais | MotionSites, Profitize, Originkit, Pinterest (Zapier), YouTube e TikTok (HasData), `agent-browser` pra navegar | Biblioteca de referências no `07` |
| 6. SEO e marketing | `seo-audit` (tem SEO local), `schema`, `ai-seo`, `cro`, `copywriting`, `marketing-psychology`, `social` + `.claude/product-marketing.md` | Texto sempre em PT-BR e sem prova social inventada |
| 7. Automação | Zapier (conector), agendamentos do Claude Code, scripts de `gudev/ferramentas/` | — |
| 8. Testes e otimização | QA em Playwright do `06`, `agent-browser.sh` (clicar e ler a página), `lighthouse.sh` (notas + LCP/CLS/TBT), `verification-before-completion`, `systematic-debugging` | Nota de performance de site WebGL aqui é pessimista (sem GPU) |

**Precisam de autorização do Davi (não liguei):**
- **Context7** (documentação sempre atualizada de GSAP, Three.js, Remotion...): criar chave grátis em context7.com/dashboard e salvar como **segredo de rede** do host `mcp.context7.com` (cabeçalho `CONTEXT7_API_KEY`) pelo formulário do ambiente (no computador; no app do celular o formulário não abre). Depois eu ponho no `.mcp.json`.
- **PageSpeed Insights** (nota do Google com dado real de celulares): chave grátis do Google Cloud, segredo de rede do host `www.googleapis.com`. Opcional: o Lighthouse local já cobre.
- **Google Search Console / Google Business Profile** pelo Zapier: só se quiser ler dados de busca e do perfil dos clientes do Google em Dia; precisa logar a conta do Google da GuDev no Zapier.

---

## Fase 2 da infraestrutura: pesquisa e testes (15/12/2026)
Pedido: integrações que trabalham de verdade (não só documentação), grátis primeiro, nada instalado sem teste. **Nada foi instalado nesta fase**: os testes rodaram numa pasta temporária.

**Testado e funcionando aqui:**
- **Blender 4.5.17 LTS sem tela** (download oficial, sha256 conferido, ~1 GB descompactado): abriu o `fusca.glb`, renderizou em Cycles com o HDRI `apartment.exr` (800×500, 32 amostras, 7,3 s no processador) e exportou com Draco e malha reduzida (1,6 MB → 826 KB). O GLB com meshopt (Poly Haven, Fusca) não abre direto: antes passa por `npx @gltf-transform/cli copy` (também testado). Serve pra: foto de estúdio de produto 3D, girar 360 em quadros, otimizar GLB, assar luz. Pra ter em toda sessão precisa de setup script no ambiente (autorização).
- **Blender no ambiente (15/12/2026, aprovado pelo Davi):** o ambiente "GuDev sites (fotos livres)" ganhou setup script que instala o Blender 4.5.17 em `/opt/blender` (comando `blender`, checksum conferido, ~33 s). Se falhar, a sessão abre sem ele. Usar: `blender -b -P script.py -- args`.
- **Sketchfab API sem chave:** busca funciona (`api.sketchfab.com/v3/search?type=models&downloadable=true`, 24 resultados de "porsche 911" com licença CC). Baixar exige token grátis da conta.
- **Poly Haven API:** já funcionava (12/12).
- **PySceneDetect 0.6.4** (BSD-3, pip): achou os 4 cortes do `gudev-passa-reto.mp4` (900 quadros em 2,3 s). Junto com ffmpeg (quadros) e a leitura de imagem do Claude = analisar vídeo de referência quadro a quadro nos cortes certos.
- **axe-core 4 + pixelmatch 7 no Playwright:** Katraka em 390/1440: contraste (24/33 elementos) e 1 `aria-prohibited-attr`, sem rolagem lateral, sem erro de console; pixelmatch entre 2 capturas iguais = 257 px de 329 mil (animação). Base pra um QA automático completo.
- **OpenStreetMap (Overpass) sem chave:** os espelhos `overpass.private.coffee` e `maps.mail.ru` funcionam (o oficial e o kumi não). Guarulhos: 171 restaurantes/lanchonetes/cafés com nome, 157 sem site cadastrado, mas só 10 com telefone. Dado fraco no Brasil: serve de complemento.
- **HasData (conector que já temos):** o mesmo servidor tem **Google Maps** (busca com telefone, site, nota, nº de avaliações, horário; lugar, avaliações, fotos, posts), **Instagram** (perfil, posts, reels, local) e **Google SERP**. Testado: `?apis=tiktok,google-maps,instagram` lista 19 ferramentas. Gasta os mesmos créditos grátis.
- **BrasilAPI (CNPJ)**: abre sem chave.
- **Galerias que abrem:** CSS Design Awards e One Page Love (no navegador de verdade, com fotos e links). Pinterest pelo Zapier (já ligado).

**Bloqueado daqui:** Awwwards (o próprio site derruba a conexão vinda da nuvem; a rede do ambiente já é liberada, então pedir liberação não resolve: ver pelo computador do Davi), Behance (desafio anti-robô, sem API pública), Dribbble (desafio anti-robô; a API só lê os próprios shots), Land-book/Lapa (Cloudflare), Godly. Nominatim recusa.

**Precisa de chave ou é pago (não testado de verdade):** Gemini API (analisa vídeo com tempo; plano grátis no AI Studio, mas no grátis o Google pode usar os dados), Google Places (cota grátis mensal, mas pede cartão no Google Cloud), MiniMax/Hailuo e Kling (pagos por uso), Veo pela API (pago; o Google Flow não tem API), ElevenLabs (grátis 10 mil créditos/mês), Pexels/Pixabay (vídeo e foto de banco, chave grátis), Freesound (efeitos, chave grátis), Blender MCP (ahujasid, precisa do Blender aberto no computador do Davi; aqui o Blender sem tela resolve o mesmo).

---

## Regras antes de instalar uma skill

1. **Ler o código inteiro antes** (SKILL.md + scripts). Skill é instrução que o Claude obedece e script que roda aqui. Skill de terceiro pode ter instrução maliciosa.
2. **Licença:** MIT, Apache 2.0 e CC0 tranquilo. CC BY: dar crédito. CC BY-SA: o que derivar herda a licença. "Community license" (Hunyuan3D) e "source-available" (Remotion): ler as condições.
3. **O repo da GuDev é público:** nada de chave ou código proprietário (ex.: código original do Originkit) dentro de skill commitada.
4. **Chave de API** (ElevenLabs, fal.ai, Gemini, MiniMax...): sempre como **segredo de rede** do ambiente, nunca em arquivo (mesmo esquema do GPT, `gudev/13`).
5. **O que dá pra fazer daqui:** clonar do GitHub e instalar do npm funcionam (testado 07/12). Os catálogos (skills.sh, claudemarketplaces, smithery, tessl, codenote) **não abrem daqui**; achar pela busca e baixar do GitHub. **Não tem GPU aqui**: gerar 3D por IA, vídeo por IA e Blender rodam no computador do Davi ou por API paga.
6. Onde instalar: `.claude/skills/<nome>/` no repo (vale em toda sessão). Registrar no `CLAUDE.md` e no `06` como as outras.

---

## Top 10 pra GuDev (ordem de prioridade)

| # | Skill | Por que serve | Licença | Aqui? |
|---|---|---|---|---|
| 1 | **HyperFrames** (HeyGen) ✅ | Vídeo feito de HTML/CSS/GSAP renderizado em MP4: **é exatamente o nosso jeito** (HTML + Playwright + ffmpeg), só que pronto. ~450 blocos (transições, títulos, legendas, gráficos), "reverse-any-video" (recriar vídeo de referência), doutrina de motion e cortes | Apache 2.0 | 🖥️ |
| 2 | **GSAP oficial** (GreenSock) ✅ | 8 skills oficiais (core, timeline, ScrollTrigger, plugins, performance, React, frameworks, utils). Base de todos os nossos sites; complementa a `motion-gudev` | MIT | 🖥️ |
| 3 | **shader-dev** (MiniMax) ✅ | 36 técnicas GLSL (ray marching, SDF, fluido, partículas, procedural) com regras de WebGL2 em HTML único: nossos WOWs de shader | MIT | 🖥️ |
| 4 | **Three.js skills** (CloudAI-X) 🔎 | Cena, materiais, shaders, R3F; nossos 3D (Âncora, Fio, Poente) | ver repo | 🖥️ |
| 5 | **ElevenLabs oficial** ✅ | Voz (TTS), efeitos sonoros, música, legenda (speech-to-text), isolar voz, dublagem. O Davi já usa ElevenLabs (voz Adam) | MIT | 🖥️🔑 |
| 6 | **Anthropic oficiais** ✅ | `algorithmic-art` (arte generativa p5.js), `canvas-design` (pôster PNG/PDF), `slack-gif-creator` (GIF animado), `theme-factory`, `frontend-design`, `webapp-testing` (QA no Playwright) | Apache 2.0 (essas 6) | 🖥️ |
| 7 | **Remotion oficial** ✅ | 14 skills (criar, legenda animada, mapas, elementos prontos, render). Alternativa ao HyperFrames, em React | source-available: grátis até 3 funcionários (conferir em remotion.dev) | 🖥️ |
| 8 | **LottieFiles motion-design** ✅ | Animação Lottie/dotLottie (ícones e micro-animações leves pro site) | MIT | 🖥️ |
| 9 | **visual-skills** (smixs) 🔎 | Prompts de vídeo/imagem pra Seedance, Kling e Veo (Google Flow, Canva): melhora o que a gente já faz | CC BY 4.0 | 🖥️ |
| 10 | **ffmpeg-skill** (kajisho5) 🔎 | Cortar, encaixar, exportar e **medir** o vídeo final (checa o que saiu) com ffmpeg local, sem chave | ver repo | 🖥️ |

**Recomendação:** instalar primeiro **HyperFrames + GSAP oficial + shader-dev** (grátis, rodam aqui, licença limpa, encaixam no que já fazemos). ElevenLabs quando o Davi quiser voz/efeito pelo Claude (precisa de chave).

---

## Por categoria

### Vídeo por código (motion graphics, comerciais, Reels)
- ✅ **heygen-com/hyperframes** (Apache 2.0): skills `hyperframes`, `hyperframes-cli`, `hyperframes-registry` (~450 blocos), `media-use` (música, efeitos, imagem, voz, recorte), `reverse-any-video`, `remotion-to-hyperframes`, `style-sampling` (estilos prontos: Collage Explainer, 3D Brand Explainer...), `motion-doctrine`, `cut-the-curve` (5 cortes casados na velocidade: zoom-through, rack-focus...), `seam-craft`, `captions-overlay`, `oversized-cursor`, `figma`. CLI: `npx hyperframes` (npm, versão 0.10.21 em 07/12). Instalar: `npx skills add heygen-com/hyperframes`.
- ✅ **remotion-dev/skills**: `remotion-best-practices` (roteador), `create`, `captions`, `elements`, `maps`, `markup`, `multimedia`, `render`, `studio`, `interactivity`, `docs`, `license`, `saas`, `upgrade`. Plugin: `claude plugin marketplace add remotion-dev/claude-code-plugin`.
- 🔎 Da lista **awesome-claude-video-skills** (estrelas e notas são da lista, não auditadas; nota de segurança é só do README):
  - `nexu-io/openmotion`: vídeo de referência → motion graphics editável (o que o Davi pede sempre).
  - `feitangyuan/onetake`: filme em plano-sequência (tipo PORTA ABERTA).
  - `howseen-ai/claude-motion-design`: motion em HTML + Playwright + ffmpeg (nosso método; nota CAUTION).
  - `voyager-so/vork`: motor de 3D, VFX e motion pra agente.
  - `cumalibilgic/cinematic-3d-video`: vídeo 3D com Three.js + Chrome headless + ffmpeg.
  - `op7418/guizang-product-video-skill`, `aaitor/skill-video-studio`, `tugrawork-creator/saas-motion-kit`: vídeo de produto.
  - `artemnovitckii/claude-animation-skills`: 11 estilos (low-poly, voxel, cartoon 3D).
  - `0xpratzyy/subtle`: legenda animada e lyric video. `JimLiu/baocut`: legenda, tradução e dublagem.
  - `diffusionstudio/lottie`: Lottie com Claude.
  - `soundza/soundkit` (250 sons pra Remotion), `kmilo93sd/agent-video-editor` (128 sons CC0).

### Vídeo por IA (prompts e geração)
- Nossa skill **wan-2-2-video-generation** já cobre Wan 2.2 (`.claude/skills/`).
- 🔎 `smixs/visual-skills` (Seedance 1.0–2.5, Kling 1.6–3.0, Veo 3/3.1; prompt final em inglês), `inferen-sh` video-prompting-guide (Veo, Runway, Sora, Kling, Wan, Pika), `rediumvex/ai-video-generator-claude` (Seedance 2.0 no **Higgsfield**), `michaelboeding/skills` video-generation (Veo 3.1 + Sora, com extensão de clipe). Geração precisa de chave (fal.ai, Gemini) 🔑.

### Edição (ffmpeg)
- 🔎 `kajisho5/ffmpeg-skill` (sonda, corta, encaixa, exporta e mede; `npx ffmpeg-skill doctor`), `ychoi-kr/claude-ffmpeg-skill` (simples), `heygen-com/skills` video-edit, `erichowens` video-processing-editing. Cuidado conhecido: corte com `-ss/-to` + cópia de stream cai no quadro-chave, não no quadro exato.

### 3D e WebGL
- ✅ **MiniMax-AI/skills → `shader-dev`** (MIT, 36 técnicas, WebGL2 em HTML único).
- 🔎 `CloudAI-X/threejs-skills` (várias skills de Three.js), `kndoshn/threejs-skill-plugin` (Vanilla, R3F, Vue, Svelte, Next), `zebbern` r3f-best-practices (drei, postprocessing, rapier), `bfollington/terma` shadertoy (**CC BY-SA**), `ckorhonen/claude-skills` shadertoy.
- 🔎 **Blender MCP** (`ahujasid/blender-mcp`, MIT): o Claude controla o Blender (Poly Haven, Sketchfab, Hunyuan3D, Rodin integrados). 🎮 Precisa do Blender aberto no computador do Davi + addon; **não roda aqui**. Aviso de quem testou: modelar personagem do zero sai ruim; serve pra posicionar, iluminar e renderizar asset pronto.

### Imagem por IA (gerar, editar)
- 🔎 Nano Banana (Gemini): `feiskyer/claude-code-settings` nanobanana-skill, `ckorhonen/claude-skills` nano-banana. Via fal.ai: `artwist-polyakov` fal-ai-image (nano-banana-pro, também GPT Image 2), `ilkerzg/agent-skills` fal-generate. Todas 🔑.
- 🔎 Recorte de fundo: `michaelboeding/skills` background-remove (rembg local). Upscale: `inference-sh` image-upscaling (Real-ESRGAN, hospedado 🔑). **Nós já temos local e grátis:** `gudev/ferramentas/recortar_fundo.py` e `nitidez_ia.py` (Real-ESRGAN sem torch).
- ✅ Anthropic `canvas-design` e `algorithmic-art` (arte e pôster por código, sem chave).

### Imagem → modelo 3D (foto do produto vira GLB)
- 🔎 Abertos: **TRELLIS.2** (Microsoft, MIT, apontado como o melhor aberto), **Pixal3D** (TencentARC, SIGGRAPH 2026, gera GLB de 1 imagem, modo de pouca VRAM), **TripoSR** (rápido e leve, menos detalhe), **Hunyuan3D** (Tencent, ótimo mas licença "community", ler antes de vender). Todos 🎮 (GPU, ~16 GB).
- 🔎 Por API paga: fal.ai tem Hunyuan3D v3 e Tripo v2.5 image-to-3D devolvendo GLB 🔑. ComfyUI já roda TRELLIS2 e Pixal3D nativo.
- Regra da GuDev continua: **comida e produto de cliente = foto real ou 3D real do produto**, nunca 3D genérico no lugar.

### Áudio
- ✅ **elevenlabs/skills** (MIT): `text-to-speech`, `sound-effects` (com loop e duração), `music`, `speech-to-text` (legenda), `voice-isolator`, `voice-changer`, `dubbing`. 🔑 chave ElevenLabs.
- ✅ MiniMax `minimax-music-gen` (🔑 MiniMax).

### Animação de interface (site)
- ✅ GSAP oficial (8 skills). ✅ LottieFiles `motion-design`. 🔎 freshtechbro: `lottie-animations`, `rive-interactive` (Rive com state machine), Spline interactive.

---

## Repertório (não é skill): bancos de assets

| Fonte | O que tem | Licença | Observação |
|---|---|---|---|
| **Poly Haven** | HDRI, texturas, modelos | CC0 | Já é nossa fonte padrão (18 HDRIs em `gudev/efeitos/hdri/`); site dá 403 daqui |
| **Kenney** (kenney.nl) | 270+ pacotes, GLB/GLTF/OBJ/FBX | CC0 | Estilo low-poly/jogo |
| **Quaternius** | ~80 pacotes, 1.100+ modelos GLTF/GLB | CC0 | Low-poly bonito |
| **ambientCG** | Texturas PBR (normal, rugosidade, metal) | CC0 | Pra chão, parede, madeira, metal |
| **Poly Pizza** | 10.600+ modelos (inclui o antigo Google Poly) | maioria **CC BY** (crédito), parte CC0 | Ver licença de cada um |
| **Sketchfab** | O maior acervo, glTF | **varia por modelo** | Conferir licença sempre (o Fusca do PORTA ABERTA era CC BY) |
| **awesome-cc0** (github.com/madjin/awesome-cc0) | Lista de tudo que é CC0 | — | Ponto de partida |
| Mixkit, Pexels, Pixabay | Vídeo e foto | licenças próprias, livres pra uso comercial | Já liberados na rede daqui |

## Listas pra voltar a pesquisar
- github.com/zhuyansen/awesome-claude-video-skills: 634 repos de vídeo em 10 categorias, com nota de segurança (da agentskillshub; avalia o README, não o código).
- github.com/BehiSecc/awesome-claude-skills: lista geral com seção de mídia.
- github.com/anthropics/skills: as oficiais (20 pastas em 07/12).
- Catálogos (não abrem daqui, usar busca): skills.sh, claudemarketplaces.com, smithery.ai/skills, tessl.io/registry, mcpservers.org/claude-skills, agentskillshub.top.

## Pesquisa no GitHub: 3D de carros e roupas (17/12/2026)
Pedido do Davi: "procura MCPs, estilos, objetos 3D, principalmente carros e roupas". Estrelas e datas da busca do GitHub em 17/12 (estrela não garante qualidade). Nada instalado; código não lido inteiro (ler antes de instalar, regra acima).

**MCPs que dão pra usar daqui (sem GPU):**
- **modelscout-mcp** (`brunoti/modelscout-mcp`, MIT): uma busca em Sketchfab, Poly Haven, Printables, MakerWorld, Poly Pizza e mais, devolve links (não baixa). Precisa de Bun. Bom pra achar carro/roupa rápido.
- **Sketchfab MCP** (`gregkop/sketchfab-mcp-server`, 52★, sem licença declarada): busca, detalhes e **download em GLB/glTF/USDZ**. Precisa do token grátis do Sketchfab (via segredo de rede, nunca no chat).
- **Kiln** (`instruktlabs/kiln`, MIT): o agente escreve JS com helpers de geometria/material, o Kiln renderiza vistas, confere e exporta GLB. Bom pra objeto simples/estilizado (embalagem, troféu, peça), não pra carro realista. Sucessor: `instruktlabs/greenware`.
- **three-live** (`google/three-live`, Apache 2.0, 614★): roda Three.js gerado por IA em sandbox, confere a cena por MCP e exporta pra USDZ/Android XR. Interessante pra QA de cena e AR no iPhone (USDZ).

**MCPs/skills de Blender (temos Blender sem tela aqui):** `ahujasid/mcp-for-blender` (GPL-3.0, o Blender MCP, precisa Blender com tela no PC do Davi), `EL4CTEO/blender-skills` e `arjun988/blender-skills` (MIT, skills de modelagem/render pra Claude Code; avaliar se servem no `blender -b`), `agmmnn/awesome-blender` (CC0, lista com seção de IA/MCP). `wrong-nebula/sculta` (GPL-3.0, motor de modelagem em Rust pra agente, alternativa ao Blender sem tela) parece forte, mas 30 mil ★ em repo novo: desconfiar até testar.

**Modelos prontos (testado daqui, 17/12):**
- **Khronos glTF-Sample-Assets** (`KhronosGroup/glTF-Sample-Assets`, raw abre daqui; licença por modelo, quase tudo CC BY/CC0): **CarConcept**, **ClearCoatCarPaint** (pintura de carro com verniz), **CarbonFibre**, ToyCar, **SheenCloth / CompareSheen / GlamVelvetSofa / SheenWoodLeatherSofa** (tecido e veludo de verdade, material `sheen`), MaterialsVariantsShoe (já usado no SOLA), SunglassesKhronos, ChronographWatch, iridescência. Servem de **material de referência**: o shader de pintura do carro e o de tecido saem daí.
- **Sketchfab API** (busca sem chave, download com token): carros grátis com licença boa: **Porsche 911 (930) Turbo 1975** (CC BY, 7,3 mil likes), **BMW M3 E30** (CC BY), Porsche 911 Carrera 4S (CC BY-SA, é o que já usamos). Lamborghini Countach e Nissan 240Z são **NC** (não pode em site vendido). Roupas: **Rock Jacket** (CC BY), Cyberpunk Jacket (CC BY), "Clothes" (CC BY); tênis "sneakers" e "Brown Sneakers" (CC BY). Marca real (Nike, Porsche) = só estudo, nunca site de cliente que não seja dela.

**Estilos/configuradores pra estudar (ler o código, recriar do zero):**
- Carro: `rendercodeninja/automotive-configurator` (MIT, 129★, cor, rodas, câmera), `Prajyot-Desai/AutoVerse` (showroom React+Three), `ModerateRain/amg-one-configurator` (MIT, PBR + reflexo em tempo real), `warcit0/veloce-3d-showroom` (rolagem cinematográfica).
- Roupa: `afilahkle/3D-Clothing-Configurator` (R3F, 89★), `Starklord17/threejs-t-shirt` (MIT, camiseta com cor/logo/estampa, o "customizador de camiseta" clássico), `VasilisG/3d-t-shirt-designer` (JS puro, mais fácil de converter), `jsmastery-pro/kix` (loja de tênis com configurador).
- Tecido mexendo: `Mourtz/WebGL-Tearable-Cloth` (pano que rasga), `RobertoLovece/Cloth` (Verlet em Three.js), `flement/VAT-blender-addon` (assar animação do Blender, ex. pano/bandeira, pra tocar leve no Three.js).
- Provador virtual (foto da pessoa + roupa): `SwayamInSync/clothes-virtual-try-on` e afins precisam de GPU e modelo de IA; **não roda aqui**. Roupas 3D em pesquisa: `maria-korosteleva/Garment-Pattern-Generator` (MIT, roupa a partir do molde de costura), `Shanthika/Awesome-3D-Garments` (lista).
- Foto → 3D: `Saganaki22/Pixal3D-ComfyUI` (MIT, GLB com textura) e TRELLIS: GPU, PC do Davi ou API paga.

**O que fazer primeiro (recomendação):** (1) shader de pintura de carro e de tecido com sheen a partir dos modelos da Khronos, no kit; (2) Sketchfab MCP com token do Davi pra baixar carro/roupa CC BY direto; (3) estudar o configurador de camiseta pra um nicho de loja de roupa/estamparia.

## Pendente
- ~~Instalar HyperFrames + GSAP oficial + shader-dev~~ feito em 07/12 (render de teste ok aqui). Próximas candidatas: ElevenLabs (precisa de chave), Anthropic criativas, LottieFiles.
- Conferir a licença do Remotion pra empresa de 2 pessoas e a licença de cada skill 🔎 antes de usar.

## Atualização de 24/12/2026
Ferramentas testadas e reprovadas nesta data (Mediabunny, TSL, WebGPU, fontes de traço único, vozes em português, skills novas de vídeo): tudo no `23-O-QUE-SERVE-E-O-QUE-NAO-SERVE.md`. Nenhuma skill nova instalada.

## Skills lidas em 24/12/2026 (nada instalado)
`/jury` (não testada), `real-sound` (instalar no próximo vídeo), `reanimate`, `rea-video`. Pra ouvir vídeo: `gudev/ferramentas/ouvir_video.sh`. Detalhe em `gudev/aprendizados/pesquisa-profunda-2026-12-24.md`.
