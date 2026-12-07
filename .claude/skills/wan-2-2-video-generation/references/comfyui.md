# Wan 2.2 no ComfyUI

Fontes: doc oficial `docs.comfy.org/tutorials/video/wan/wan2_2` (lida pelo repo `Comfy-Org/docs`) e os templates oficiais em `Comfy-Org/workflow_templates/templates/*.json`, lidos em 07/12/2026. Requer ComfyUI atualizado (a doc manda atualizar antes).

Todos os pesos: `huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged` (o text encoder vem de `Comfy-Org/Wan_2.1_ComfyUI_repackaged`).

## Os 4 workflows oficiais

Abrir pelo menu Template Library (buscar "Wan2.2") ou baixar o JSON do repo de templates.

### 1. `video_wan2_2_5B_ti2v`: TI2V 5B (texto ou imagem → vídeo)

```
ComfyUI/models/diffusion_models/wan2.2_ti2v_5B_fp16.safetensors
ComfyUI/models/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors
ComfyUI/models/vae/wan2.2_vae.safetensors
```
Nós: `Load Diffusion Model` → `ModelSamplingSD3` (shift 8) → `KSampler` (20 passos, cfg 5, `uni_pc`/`simple`); `Wan22ImageToVideoLatent` 1280×704, `length` 121; `CreateVideo` 24 fps; `SaveVideo`. Pra imagem→vídeo: ativar o nó `Load image` (Ctrl+B). Doc: "deve caber bem em 8 GB de VRAM com o offload nativo".

### 2. `video_wan2_2_14B_t2v`: T2V 14B

```
diffusion_models/wan2.2_t2v_high_noise_14B_fp8_scaled.safetensors
diffusion_models/wan2.2_t2v_low_noise_14B_fp8_scaled.safetensors
text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors
vae/wan_2.1_vae.safetensors          # o VAE 2.1 é o compatível com os 14B
```
Estrutura MoE: **dois** `KSamplerAdvanced`, um por especialista.
- Alto ruído: `add_noise enable`, passos 0→10 de 20, `return_with_leftover_noise enable`.
- Baixo ruído: `add_noise disable`, passos 10→fim.
- Padrão do template: 20 passos, troca no 10, CFG 3.5, `euler`/`simple`, `ModelSamplingSD3` shift 5, `EmptyHunyuanLatentVideo` 640×640 e 81 quadros, `CreateVideo` 16 fps. Duração = `floor(fps × segundos) + 1`.
- Interruptor "Enable Lightning LoRA" (LightX2V): carrega `wan2.2_t2v_lightx2v_4steps_lora_v1.1_high_noise` / `_low_noise`, 4 passos, troca no 2, CFG 1.

### 3. `video_wan2_2_14B_i2v`: I2V 14B

```
diffusion_models/wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors   (a doc também lista as versões fp16)
diffusion_models/wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors
text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors
vae/wan_2.1_vae.safetensors
```
`WanImageToVideo` 640×640, 81 quadros; resto igual ao T2V 14B (20 passos/troca 10/CFG 3.5/shift 5; com LoRA `wan2.2_i2v_lightx2v_4steps_lora_v1_*`: 4/2/CFG 1). A imagem entra no `Load Image`.

### 4. `video_wan2_2_14B_flf2v`: primeiro + último quadro (14B)

Mesmos modelos do I2V. Dois `Load Image` (início e fim) → `WanFirstLastFrameToVideo` (640×640, 81 quadros; a doc diz que o tamanho padrão é pequeno de propósito e que com VRAM sobrando dá pra tentar ~720P). Template: 20 passos, troca no 10, CFG 4, shift 8, 16 fps.

**É o melhor workflow pra transição entre cenas e passagem de tempo**: você controla onde o clipe começa e termina.

## Outros workflows Wan 2.2 citados no ecossistema

A doc do ComfyUI tem páginas separadas pra Wan2.2 Fun Control, Fun Camera, Fun Inpaint, S2V e Animate. Não foram lidas nesta pesquisa (rede bloqueada para docs.comfy.org); conferir lá antes de usar.

## Automatizar pela skill (`scripts/comfy_queue.py`)

1. No ComfyUI, abrir o template, confirmar os modelos e rodar uma vez à mão.
2. `Workflow > Export (API)` → salvar como `wan22_t2v_api.json`. (Os templates vêm no formato de interface, com subgrafos; o script recusa esse formato e explica.)
3. Descobrir os IDs dos nós:
   ```bash
   python3 scripts/comfy_queue.py --workflow wan22_t2v_api.json --list
   ```
4. Gerar trocando prompt, negativo e seed:
   ```bash
   python3 scripts/comfy_queue.py --workflow wan22_t2v_api.json \
     --set 6.text="Low angle tracking shot..." --set 7.text="@neg_en, warped wheels" \
     --seed 42 --out clipes/c01.mp4 --server 127.0.0.1:8188
   ```
   `@neg` = negativo oficial em chinês (o dos templates); `@neg_en` = tradução do Diffusers. Pra mudar tamanho/duração: `--set <id_do_latent>.width=720 --set <id>.height=1280 --set <id>.length=81`.

O script usa a API HTTP do próprio ComfyUI (`POST /prompt`, `GET /history/<id>`, `GET /view`), a mesma do exemplo oficial `script_examples/websockets_api_example.py`. Precisa do ComfyUI rodando e acessível (local, rede da casa, RunPod, Comfy Cloud não: o Comfy Cloud tem interface própria).

**Do container de nuvem do Claude não dá pra alcançar um ComfyUI na máquina do Davi** sem expor a porta (túnel) e liberar o host na rede do ambiente. O caminho normal: o Claude prepara o plano e os comandos; quem tem a GPU roda.
