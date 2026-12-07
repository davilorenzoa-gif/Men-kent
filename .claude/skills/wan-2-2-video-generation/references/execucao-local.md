# Rodar a Wan 2.2 localmente (repo oficial ou Diffusers)

Pré-requisito: máquina com GPU NVIDIA e CUDA (ver VRAM em `modelos-e-hardware.md`). Nada disso roda no container de nuvem do Claude.

## 1. Repo oficial (`generate.py`)

```bash
git clone https://github.com/Wan-Video/Wan2.2.git
cd Wan2.2
pip install -r requirements.txt          # torch >= 2.4.0; flash_attn por último se falhar
# só pra Speech-to-Video com TTS:
pip install -r requirements_s2v.txt

pip install "huggingface_hub[cli]"
huggingface-cli download Wan-AI/Wan2.2-TI2V-5B --local-dir ./Wan2.2-TI2V-5B
huggingface-cli download Wan-AI/Wan2.2-T2V-A14B --local-dir ./Wan2.2-T2V-A14B
huggingface-cli download Wan-AI/Wan2.2-I2V-A14B --local-dir ./Wan2.2-I2V-A14B
# ou: pip install modelscope && modelscope download Wan-AI/Wan2.2-T2V-A14B --local_dir ./Wan2.2-T2V-A14B
```

### Comandos oficiais (copiados do README)

```bash
# T2V 14B, 1 GPU (>= 80 GB)
python generate.py --task t2v-A14B --size 1280*720 --ckpt_dir ./Wan2.2-T2V-A14B \
  --offload_model True --convert_model_dtype --prompt "..."

# I2V 14B, 1 GPU (>= 80 GB). --size = área; proporção vem da imagem
python generate.py --task i2v-A14B --size 1280*720 --ckpt_dir ./Wan2.2-I2V-A14B \
  --offload_model True --convert_model_dtype --image foto.jpg --prompt "..."

# TI2V 5B, 1 GPU (>= 24 GB). Sem --image = texto->vídeo; com --image = imagem->vídeo
python generate.py --task ti2v-5B --size 1280*704 --ckpt_dir ./Wan2.2-TI2V-5B \
  --offload_model True --convert_model_dtype --t5_cpu --prompt "..." [--image foto.jpg]

# 8 GPUs
torchrun --nproc_per_node=8 generate.py --task t2v-A14B --size 1280*720 \
  --ckpt_dir ./Wan2.2-T2V-A14B --dit_fsdp --t5_fsdp --ulysses_size 8 --prompt "..."

# S2V: imagem + áudio
python generate.py --task s2v-14B --size 1024*704 --ckpt_dir ./Wan2.2-S2V-14B/ \
  --offload_model True --convert_model_dtype --prompt "..." --image ref.jpg --audio fala.wav
```

Todas as flags do `generate.py`: `--task --size --frame_num --ckpt_dir --offload_model --ulysses_size --t5_fsdp --t5_cpu --dit_fsdp --save_file --prompt --use_prompt_extend --prompt_extend_method --prompt_extend_model --prompt_extend_target_lang --base_seed --image --sample_solver --sample_steps --sample_shift --sample_guide_scale --convert_model_dtype` + Animate (`--src_root_path --refert_num --replace_flag --use_relighting_lora`) + S2V (`--num_clip --audio --enable_tts --tts_prompt_audio --tts_prompt_text --tts_text --pose_video --start_from_ref --infer_frames`). Não existe outra.

### Pela skill

`scripts/wan_local.py` valida tudo contra as configs oficiais antes (tamanho por task, 4n+1, imagem obrigatória no I2V) e monta o comando. Sem `--run` só imprime.

```bash
python3 scripts/wan_local.py --task ti2v-5B --size 704*1280 --ckpt-dir ~/Wan2.2-TI2V-5B \
  --seconds 5 --seed 42 --prompt "..." --save-file c01.mp4            # mostra
python3 scripts/wan_local.py ... --repo ~/Wan2.2 --run                  # roda
python3 scripts/wan_local.py --from-plan plano/x/plano.json --models-dir ~/modelos --repo ~/Wan2.2 --run
# --models-dir = pasta com as pastas baixadas (Wan2.2-T2V-A14B/, Wan2.2-I2V-A14B/, Wan2.2-TI2V-5B/):
# cada clipe usa os pesos da sua task. Antes de rodar confere GPU, repo, pesos e fotos de entrada.
```

Perfis de memória (`--profile`): `single` (o do README pra 1 GPU), `fast` (sem offload, GPU com folga), `lowvram` (soma `--t5_cpu`). `--gpus 8` monta o `torchrun`.

## 2. Diffusers (Python)

Classes: `WanPipeline` (T2V e TI2V), `WanImageToVideoPipeline` (I2V, aceita `last_image` = primeiro+último quadro), `WanAnimatePipeline`. A doc do Diffusers recomenda o VAE (`AutoencoderKLWan`) em `float32` pra decodificar melhor.

Nos A14B o pipeline tem dois transformers: `transformer` (alto ruído) e `transformer_2` (baixo ruído), com `boundary_ratio` na config. `guidance_scale` vale pro alto ruído e `guidance_scale_2` pro baixo ruído.

```python
import torch
from diffusers import AutoencoderKLWan, WanPipeline
from diffusers.utils import export_to_video

model_id = "Wan-AI/Wan2.2-T2V-A14B-Diffusers"
vae = AutoencoderKLWan.from_pretrained(model_id, subfolder="vae", torch_dtype=torch.float32)
pipe = WanPipeline.from_pretrained(model_id, vae=vae, torch_dtype=torch.bfloat16)
pipe.enable_model_cpu_offload()   # ou pipe.to("cuda") se couber

frames = pipe(
    prompt="...",
    negative_prompt="...",          # aqui o negativo próprio funciona
    height=720, width=1280,
    num_frames=81,                  # 4n+1
    num_inference_steps=40,         # padrão da config oficial
    guidance_scale=4.0,             # alto ruído (config oficial)
    guidance_scale_2=3.0,           # baixo ruído (config oficial)
    generator=torch.Generator("cuda").manual_seed(42),
).frames[0]
export_to_video(frames, "saida.mp4", fps=16)
```

Os valores (40 passos, 4.0/3.0, 16 fps) são os da config oficial do repo; o snippet segue a assinatura de `WanPipeline.__call__` do Diffusers (`prompt, negative_prompt, height, width, num_frames, num_inference_steps, guidance_scale, guidance_scale_2, generator`). Pra TI2V-5B: `Wan-AI/Wan2.2-TI2V-5B-Diffusers`, 1280×704, 121 quadros, `fps=24`, CFG 5.0, 50 passos.

LoRAs nos A14B: por padrão entram só no primeiro transformer; `load_into_transformer_2=True` carrega no segundo (doc do Diffusers).
