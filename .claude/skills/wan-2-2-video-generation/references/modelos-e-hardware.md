# Modelos, hardware e formatos da Wan 2.2

Fonte: repositório oficial `github.com/Wan-Video/Wan2.2` (README, `wan/configs/*.py`, `generate.py`), lido em 07/12/2026. Os mesmos números estão em código em `scripts/wan_specs.py`.

## Os 5 modelos oficiais (todos Apache 2.0, uso comercial permitido)

| Task (`--task`) | Repo de pesos | O que faz | Resoluções aceitas (`--size`, L*A) | Padrão de saída |
|---|---|---|---|---|
| `t2v-A14B` | `Wan-AI/Wan2.2-T2V-A14B` | Texto → vídeo. MoE: 2 especialistas de ~14B (27B no total, 14B ativos por passo) | `1280*720`, `720*1280`, `832*480`, `480*832` | 81 quadros a 16 fps (~5 s) |
| `i2v-A14B` | `Wan-AI/Wan2.2-I2V-A14B` | Imagem → vídeo (a imagem é o 1º quadro). MoE | mesmas do T2V; **`--size` é a área**, a proporção segue a imagem | 81 quadros a 16 fps |
| `ti2v-5B` | `Wan-AI/Wan2.2-TI2V-5B` | Texto **ou** imagem → vídeo num modelo só, 5B denso + Wan2.2-VAE (compressão 4×16×16) | só `1280*704` e `704*1280` | 121 quadros a 24 fps (~5 s) |
| `s2v-14B` | `Wan-AI/Wan2.2-S2V-14B` | Áudio + imagem de referência (+ prompt, + pose opcional) → pessoa falando/cantando | 480P/720P e `1024*704`… (`--size` é área) | duração segue o áudio |
| `animate-14B` | `Wan-AI/Wan2.2-Animate-14B` | Anima um personagem (imagem) com o movimento de um vídeo, ou troca a pessoa do vídeo pelo personagem | `1280*720`, `720*1280` | 30 fps, pede pré-processamento |

Também existem versões Diffusers: `Wan-AI/Wan2.2-T2V-A14B-Diffusers`, `-I2V-A14B-Diffusers`, `-TI2V-5B-Diffusers`, `-Animate-14B-Diffusers`. Todos os pesos estão também no ModelScope (`modelscope download Wan-AI/...`).

## Parâmetros padrão de cada config

| Task | Passos | `sample_shift` | Guidance (CFG) | Troca de especialista (`boundary`) | fps | Quadros |
|---|---|---|---|---|---|---|
| t2v-A14B | 40 | 12.0 | 3.0 (baixo ruído) / 4.0 (alto ruído) | 0.875 | 16 | 81 |
| i2v-A14B | 40 | 5.0 | 3.5 / 3.5 | 0.900 | 16 | 81 |
| ti2v-5B | 50 | 5.0 | 5.0 | — | 24 | 121 |
| s2v-14B | 40 | 3.0 | 4.5 | — | 16 | 80 por clipe (`--infer_frames`) |
| animate-14B | 20 | 5.0 | 1.0 | — | 30 | 77 por segmento |

Regras do `generate.py`:
- `--frame_num` tem que ser **4n+1** (49, 81, 121…). Duração = quadros ÷ fps. 81 a 16 fps ≈ 5,06 s; 121 a 24 fps ≈ 5,04 s. O `wan_specs.frames_for_duration()` calcula.
- `--sample_guide_scale` pela linha de comando é **um número só** e vale para os dois especialistas. Os valores separados (3.0/4.0) só existem na config ou no Diffusers (`guidance_scale` = alto ruído, `guidance_scale_2` = baixo ruído).
- **Não existe flag de prompt negativo** no `generate.py`: ele sempre usa o negativo padrão (em chinês, em `shared_config.py`). Negativo próprio só no ComfyUI, na API da Alibaba ou no Diffusers.
- Saída: `.mp4` com o fps da config. Nome automático `task_size_..._data.mp4` ou o que vier em `--save_file`. No S2V o áudio é juntado no arquivo.
- Seed: `--base_seed` (padrão −1 = aleatória). Fixe a seed pra comparar versões do prompt.
- Sampler: `--sample_solver unipc` (padrão) ou `dpm++`.

## Hardware (o que o README oficial afirma)

| Cenário | Requisito citado |
|---|---|
| T2V/I2V/S2V A14B numa GPU, com `--offload_model True --convert_model_dtype` | **pelo menos 80 GB de VRAM** |
| TI2V-5B numa GPU, com `--offload_model True --convert_model_dtype --t5_cpu` | **pelo menos 24 GB** (ex. RTX 4090) |
| TI2V-5B, 5 s a 720P numa GPU de consumo | "menos de 9 minutos" sem otimização |
| Multi-GPU | `torchrun --nproc_per_node=8 ... --dit_fsdp --t5_fsdp --ulysses_size 8` (FSDP + DeepSpeed Ulysses) |
| ComfyUI, 5B | a doc do ComfyUI diz que "deve caber bem em 8 GB de VRAM com o offload nativo" |
| Deu OOM | README: somar `--offload_model True`, `--convert_model_dtype` e `--t5_cpu` |

Os 14B no ComfyUI usam pesos fp8 reempacotados (Comfy-Org), o que reduz a memória em relação aos 80 GB do script oficial; a doc do ComfyUI não dá um número fechado de VRAM pro 14B.

Software: Python com `torch>=2.4.0`, `torchvision>=0.19.0`, `diffusers>=0.31.0`, `transformers>=4.49.0,<=4.51.3`, `accelerate>=1.1.1`, `opencv-python`, `imageio[ffmpeg]`, `easydict`, `ftfy`, `dashscope`, `flash_attn`, `numpy>=1.23.5,<2` (`requirements.txt`). Se `flash_attn` falhar, instalar o resto antes e ele por último. S2V pede também `requirements_s2v.txt` (CosyVoice pra TTS).

**Este ambiente de nuvem do Claude não tem GPU.** Aqui a skill planeja, valida, monta comandos, chama a API (se tiver chave) e faz QA. Rodar o modelo exige uma máquina com GPU NVIDIA, um ComfyUI rodando ou a API paga.

## Entrada e saída

| Entrada | Formato |
|---|---|
| prompt | texto livre; os exemplos oficiais e o prompt extender escrevem em **inglês** (chinês também é aceito) |
| imagem (I2V/TI2V/S2V) | arquivo de imagem (o exemplo é `.JPG`); define a proporção do vídeo |
| áudio (S2V) | wav ou mp3 |
| pose (S2V) | vídeo DW-pose (`--pose_video`) |
| Animate | pasta gerada por `wan/modules/animate/preprocess/preprocess_data.py` |

Saída sempre `.mp4`, **sem áudio** (exceto S2V). Pra 24/30 fps finais no CapCut ou ffmpeg: a Wan A14B sai a 16 fps; interpolar (`minterpolate`, RIFE) ou aceitar o 16 fps em cortes curtos.

## Melhorar o prompt automaticamente (prompt extension oficial)

`--use_prompt_extend` reescreve o prompt com um LLM antes de gerar:
- `--prompt_extend_method local_qwen` (padrão): Qwen2.5 local (3B/7B/14B-Instruct pro T2V, Qwen2.5-VL-3B/7B pro I2V). Gasta VRAM.
- `--prompt_extend_method dashscope`: API da Alibaba (`DASH_API_KEY`; internacional também `DASH_API_URL=https://dashscope-intl.aliyuncs.com/api/v1`), modelos `qwen-plus` (T2V) e `qwen-vl-max` (I2V).
- `--prompt_extend_target_lang en|zh` (padrão `zh`). **Use `en`.**

O Claude faz esse mesmo trabalho na skill, com as regras do system prompt oficial (ver `prompts-wan.md`), sem gastar GPU.

## Acelerar

- LoRA **LightX2V 4 passos** (comunidade, citada no README e usada nos templates oficiais do ComfyUI): 4 passos, troca no 2, CFG 1. Muito mais rápido; perde um pouco de movimento e de detalhe. Bom pra rascunho e pra testar seed.
- Comunidade citada no README: LightX2V, FastVideo, Cache-dit, DiffSynth-Studio (offload por camada, FP8), Kijai ComfyUI-WanVideoWrapper.
- Rascunho em 480P (`832*480`) e só depois 720P com a mesma seed.
