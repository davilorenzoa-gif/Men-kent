---
name: wan-2-2-video-generation
description: Plans, writes prompts for, runs and reviews AI video with the open Wan 2.2 model (Alibaba, Apache 2.0) - text-to-video, image-to-video, first+last frame, multi-clip commercials. Use when the user asks for an AI-generated video, clip, Reels/TikTok scene, commercial, product/car/architecture film, camera move or transition made with Wan, Wan 2.2, ComfyUI video, or "IA de video", or wants video prompts, a shot list or a review of generated clips. Covers the official repo, ComfyUI workflows, Diffusers and the Alibaba Model Studio API, with cinematic advertising direction. Not for videos rendered from code (Three.js/ffmpeg), which follow gudev/08.
---

# Wan 2.2: geração de vídeo com IA

Skill de **direção + execução** da Wan 2.2. Ela sempre planeja, escreve os prompts, valida parâmetros e avalia o resultado. Ela **só gera vídeo de verdade** quando existe um destes três caminhos funcionando:

| Caminho | Precisa de | Script |
|---|---|---|
| Local, repo oficial | GPU NVIDIA (5B: 24 GB; 14B: 80 GB no script oficial), repo `Wan-Video/Wan2.2` e pesos | `scripts/wan_local.py` |
| ComfyUI | ComfyUI rodando e acessível, workflow exportado em formato API | `scripts/comfy_queue.py` |
| API na nuvem | conta no Alibaba Model Studio + `DASHSCOPE_API_KEY` + host liberado na rede | `scripts/wan_api.py` |

**Regra de honestidade:** antes de dizer que gerou, confirme que um desses caminhos rodou e que o arquivo `.mp4` existe. Sem isso, entregue o plano e os comandos e diga claramente: "não gerei o vídeo; falta X". Este container de nuvem **não tem GPU**, não alcança o ComfyUI da casa do Davi e não tem chave da Alibaba configurada (dez/2026). Nunca invente endpoint, parâmetro, nome de modelo ou resultado: o que existe está em `references/`.

## Fluxo (sempre nesta ordem)

### 1. Entender o objetivo
Pergunte só o que faltar e mudar o resultado: pra que é (Reels, anúncio, site, apresentação), formato (9:16 ou 16:9), duração final, o que é **real** do cliente (fotos, produto, carro, prédio) e qual caminho de execução ele tem (GPU/ComfyUI/API/nenhum). Na GuDev, dados e marcas vêm do `gudev/04`; só Katraka, Andrade e Péçaí aparecem como trabalho feito em vídeo da GuDev.

### 2. Escolher o workflow

| Situação | Workflow |
|---|---|
| Produto, carro, prédio ou pessoa **real** | **I2V** a partir da foto (nunca descrever o produto e torcer) |
| Abertura, ambiente, textura, clima, coisa genérica | **T2V** |
| Transição controlada, passagem de tempo, "A vira B" | **FLF2V** (primeiro + último quadro): ComfyUI `video_wan2_2_14B_flf2v` ou API `wan2.2-kf2v-flash`. Não existe no `generate.py` |
| Continuar a cena do clipe anterior | I2V com o último quadro do anterior (`wan_qa.py --last-frame`) |
| Rascunho rápido / GPU de 24 GB / ComfyUI com 8 GB | **TI2V-5B** (720P, 24 fps) ou 14B com LoRA LightX2V 4 passos |
| Final de qualidade | **14B** (T2V-A14B ou I2V-A14B), 720P, mesma seed do rascunho |
| Pessoa falando com áudio | S2V-14B (ver `references/modelos-e-hardware.md`) |

### 3. Escrever o roteiro e os prompts
Monte um roteiro JSON igual aos de `examples/` e rode:
```bash
python3 scripts/wan_plan.py roteiro.json --backend comfyui|local|api --out plano/<projeto>
```
Ele calcula quadros (4n+1) por duração e fps de cada modelo, escolhe o tamanho válido, monta o prompt na ordem oficial, junta o negativo, gera o comando de cada clipe e aponta problemas (linter). Leia o `plano.md`, corrija os avisos e mostre o plano ao usuário antes de gastar GPU/crédito.

Regras de prompt (resumo de `references/prompts-wan.md`, que vem do prompt extender oficial):
- Inglês. T2V: 60–200 palavras. I2V: até ~100 e **só o que se move**.
- Até 4 tags estéticas do vocabulário oficial (hora, fonte de luz, intensidade, tom, ângulo da luz, plano, ângulo de câmera, composição).
- Sujeito → ação do começo ao fim → **um** movimento de câmera (`slowly`) → fundo que se mexe → bloco de continuidade.
- Sem adjetivo de clima, sem texto/logo/interface, sem multidão, sem close de mão.

Direção de publicidade (comercial premium, arquitetura, produto, automotivo, transições): `references/direcao-cinematografica.md`.

### 4. Orientar a geração
- Local: `references/execucao-local.md` + `scripts/wan_local.py --from-plan plano/x/plano.json --models-dir <pasta dos pesos> --repo <clone> --run`.
- ComfyUI: `references/comfyui.md` (arquivos, pastas, nós, valores padrão dos templates) + `scripts/comfy_queue.py`.
- API: `references/api-alibaba.md` + `scripts/wan_api.py` (modo seco por padrão; `--submit` gasta crédito, então só com ok do usuário).
- Ordem: rascunho barato → escolher seed → final. Gere um clipe, avalie, só então os outros.

### 5. Avaliar e corrigir
```bash
python3 scripts/wan_qa.py clipes/*.mp4 --sheet --last-frame
```
Abra cada `*_folha.png` com o Read e dê nota pelos critérios de `references/avaliacao-e-correcoes.md` (fidelidade, forma, física, luz, movimento, continuidade, texto). Use a tabela defeito → correção, mude **uma coisa por vez** (mesma seed) e registre. Diga quais 2–3 s de cada clipe servem pra edição.

### 6. Entregar
Clipes + `plano.md` com seeds e prompts finais + o que ainda depende de algo externo. A montagem (texto, logo, música, cortes, speed ramp) é na edição: CapCut do Davi ou ffmpeg (receitas em `gudev/08`). Vídeo de cliente com marca: conferir quadro a quadro antes de postar.

## Arquivos

- `references/modelos-e-hardware.md`: modelos, VRAM, resoluções, fps, quadros, parâmetros padrão, licença
- `references/execucao-local.md`: instalação e comandos do repo oficial e do Diffusers
- `references/comfyui.md`: os 4 workflows oficiais, arquivos, nós e automação
- `references/api-alibaba.md`: API da Alibaba (modelos 2.2, protocolo assíncrono, regiões) e o que conferir
- `references/prompts-wan.md`: regras oficiais de prompt, vocabulário de câmera, negativo
- `references/direcao-cinematografica.md`: publicidade, arquitetura, produto, automotivo, transições
- `references/avaliacao-e-correcoes.md`: QA visual e defeito → correção
- `references/fontes.md`: de onde veio cada informação e o que não foi verificado
- `examples/roteiro-*.json`: roteiros multi-clipe (automotivo, arquitetura, produto)
- `examples/prompts-por-nicho.md`: prompts prontos por nicho
- `scripts/selftest.py`: testa a skill inteira sem GPU (rodar depois de qualquer mudança)
