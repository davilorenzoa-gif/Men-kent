# wan-2-2-video-generation

Skill do Claude pra vídeo com IA usando a **Wan 2.2** (modelo aberto da Alibaba, Apache 2.0). Criada em 07/12/2026.

> O nome usa `2-2` e não `2.2` porque o padrão de Skills só aceita letras minúsculas, números e hífen no `name`.

## O que é e o que não é

| Parte | Tipo | Funciona sem nada externo? |
|---|---|---|
| Escolher workflow, roteiro em vários clipes, prompts técnicos, direção de publicidade | **orientação** (SKILL.md + `references/`) | sim |
| `wan_plan.py`: roteiro → plano validado (quadros 4n+1, tamanhos aceitos, prompt, negativo, comando) + linter | ferramenta | sim |
| `wan_qa.py`: QA do clipe gerado (congelado, salto, cintilação, folha de contato, último quadro) | ferramenta | sim (ffmpeg) |
| `wan_local.py`: roda o `generate.py` **oficial** | **execução real** | não: GPU NVIDIA + repo + pesos |
| `comfy_queue.py`: manda o workflow pro **ComfyUI** e baixa o vídeo | **execução real** | não: ComfyUI rodando e acessível |
| `wan_api.py`: API da **Alibaba Model Studio** (assíncrona) | **execução real** | não: conta + chave + rede liberada |

A skill **não contém o modelo**. Ela orienta e aciona um dos três caminhos acima. Sem nenhum deles, entrega plano e comandos e diz que não gerou.

## Instalação

Já vem instalada neste repositório: o Claude Code carrega tudo de `.claude/skills/` em toda sessão (local e nuvem).

Em outro projeto:
```bash
cp -r .claude/skills/wan-2-2-video-generation  <outro-projeto>/.claude/skills/
# ou, pra todos os projetos da máquina:
cp -r .claude/skills/wan-2-2-video-generation  ~/.claude/skills/
```
No claude.ai (Skills): compactar a pasta em zip e enviar em Configurações → Capabilities → Skills.

Dependências dos scripts: Python 3.9+ (só biblioteca padrão) e `ffmpeg`/`ffprobe` pro QA.

## Uso

Peça ao Claude normalmente: "faz um comercial de 15 s do carro com a Wan", "transforma essa foto em vídeo", "planeja um vídeo de obra em 3 clipes". Ou chame `/wan-2-2-video-generation`.

Direto no terminal:
```bash
cd .claude/skills/wan-2-2-video-generation
python3 scripts/wan_plan.py examples/roteiro-automotivo.json --out /tmp/plano    # planejar
python3 scripts/wan_local.py --from-plan /tmp/plano/plano.json --ckpt-dir ~/Wan2.2-T2V-A14B --repo ~/Wan2.2 --run
python3 scripts/comfy_queue.py --workflow wan22_t2v_api.json --list            # ComfyUI
python3 scripts/wan_api.py t2v --model wan2.2-t2v-plus --prompt "..."         # API (seco)
python3 scripts/wan_qa.py clipe.mp4 --sheet --last-frame                       # avaliar
python3 scripts/selftest.py                                                    # testar a skill
```

## O que configurar pra gerar de verdade (escolha um)

1. **PC com GPU** (o mais barato no longo prazo): RTX 4090/24 GB roda o TI2V-5B pelo script oficial; o 14B pelo script oficial pede 80 GB. Instalar conforme `references/execucao-local.md`.
2. **ComfyUI** (mais flexível; 5B roda até em 8 GB com offload segundo a doc do ComfyUI; 14B usa pesos fp8): instalar, baixar os arquivos de `references/comfyui.md`, abrir o template, exportar em formato API. Pra o Claude da nuvem acionar, o ComfyUI precisa estar acessível pela internet (túnel) e o host liberado na rede do ambiente; senão, o Claude prepara e quem está no PC roda.
3. **API da Alibaba** (sem GPU, paga por vídeo): conta no Model Studio, chave da mesma região, e no ambiente do Claude Code liberar `dashscope-intl.aliyuncs.com` + o domínio de download do vídeo e salvar a chave como credencial de rede. Conferir os campos na doc oficial antes (`references/api-alibaba.md`).

## Manutenção

Fonte de verdade dos números: `scripts/wan_specs.py` (copiado das configs oficiais). Quando o repo da Wan mudar: atualizar ali, nas `references/` e rodar `python3 scripts/selftest.py`. O que foi e não foi verificado: `references/fontes.md`.
