# Fontes e grau de confiança

Pesquisa feita em 07/12/2026. Rede do ambiente: `raw.githubusercontent.com` liberado; `huggingface.co`, `docs.comfy.org`, `alibabacloud.com` e `help.aliyun.com` bloqueados (DNS). Onde a fonte primária não abriu, está marcado.

| Informação | Fonte | Confiança |
|---|---|---|
| Modelos, flags, tamanhos, fps, quadros, passos, CFG, shift, boundary, negativo padrão | `github.com/Wan-Video/Wan2.2` @ main: `README.md`, `generate.py`, `wan/configs/*.py`, `wan/text2video.py` | **lida no código** |
| Regras de prompt (vocabulário estético, limites de palavras, I2V só movimento) | `wan/utils/system_prompt.py` do mesmo repo | **lida no código** |
| VRAM 80 GB (A14B) e 24 GB (5B), "< 9 min" no 5B | README oficial | **lida** |
| Licença Apache 2.0, uso comercial | `LICENSE.txt` + README + doc do ComfyUI | **lida** |
| Workflows, arquivos, pastas e nós do ComfyUI; "5B cabe em 8 GB" | `github.com/Comfy-Org/docs` → `tutorials/video/wan/wan2_2.mdx` | **lida (fonte da doc oficial)** |
| Valores padrão dos templates (passos, troca, CFG, shift, tamanho, fps, LoRA LightX2V) | `github.com/Comfy-Org/workflow_templates/templates/video_wan2_2_*.json` | **lida nos JSON** |
| API HTTP do ComfyUI (`/prompt`, `/history`, `/view`) | `comfyanonymous/ComfyUI/script_examples/websockets_api_example.py` | **lida no código** |
| Diffusers: classes, `guidance_scale_2`, `boundary_ratio`, VAE float32, LoRA no transformer_2 | `huggingface/diffusers`: `docs/.../pipelines/wan.md`, `pipeline_wan.py`, `pipeline_wan_i2v.py` | **lida no código** |
| API Alibaba: modelos `wan2.2-t2v-plus`, `-i2v-plus`, `-i2v-flash`, `-kf2v-flash`, rotas, header async, `img_url`, `first_frame_url`/`last_frame_url`, 5 s, 30 fps, resoluções | trechos da doc da Alibaba por busca na web | **média: conferir na doc antes de pagar** |
| Base internacional `dashscope-intl.aliyuncs.com/api/v1` | README oficial da Wan2.2 (seção prompt extension) | **lida** |
| `output.task_status` / `output.video_url` / `GET /tasks/{id}` | padrão do DashScope; não apareceu nos trechos | **a confirmar** |
| Páginas do ComfyUI de Fun Control/Camera, S2V e Animate | existem, não lidas | **não verificado** |
| Guia de prompt oficial (alidocs.dingtalk.com) | citado no README e na doc do ComfyUI | **não acessível daqui** |

Pra atualizar: reler os arquivos acima (`curl https://raw.githubusercontent.com/Wan-Video/Wan2.2/main/...`), corrigir `scripts/wan_specs.py` e as referências, rodar `python3 scripts/selftest.py`.
