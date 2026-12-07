# Wan 2.2 por API (Alibaba Cloud Model Studio / DashScope)

**Status da verificação:** os sites `alibabacloud.com` e `help.aliyun.com` estão bloqueados na rede deste ambiente. O que está aqui veio (a) do README oficial da Wan2.2, que cita o DashScope e o endereço internacional, e (b) de trechos da doc oficial da Alibaba retornados por busca em 07/12/2026. **Antes do primeiro uso pago, abrir a doc da sua região e conferir cada campo.** O `wan_api.py` tem modo seco por padrão justamente pra isso.

Docs oficiais (conferir):
- Texto→vídeo (2.1–2.6, inclui wan2.2): `https://www.alibabacloud.com/help/en/model-studio/text-to-video-api-reference` (a Alibaba também tem uma página "legacy" com o mesmo conteúdo pros modelos até 2.6)
- Imagem→vídeo, 1º quadro: `https://www.alibabacloud.com/help/en/model-studio/image-to-video-api-reference`
- Primeiro + último quadro (2.2): `https://www.alibabacloud.com/help/en/model-studio/image-to-video-by-first-and-last-frame-api-reference`
- S2V (pessoa falando): `https://www.alibabacloud.com/help/en/model-studio/wan-s2v-api`

## Modelos Wan 2.2 na API

| Modelo | Modo | O que a doc diz |
|---|---|---|
| `wan2.2-t2v-plus` | texto→vídeo | 480P e 1080P; 5 s fixos; 30 fps, MP4 H.264; parâmetro `size` (exemplo oficial `832*480`; doc em chinês cita `1920*1080` como padrão) |
| `wan2.2-i2v-plus` | imagem→vídeo | `parameters.resolution` (exemplos com `480P`, `720P`, `1080P`); 5 s |
| `wan2.2-i2v-flash` | imagem→vídeo, rápido | 5 s fixos; resolução: as fontes divergem (480P/720P numa, até 1080P em outra) → conferir |
| `wan2.2-kf2v-flash` | primeiro + último quadro | `first_frame_url` e `last_frame_url` obrigatórios; 480P/720P/1080P, padrão 720P; 5 s; proporção segue o 1º quadro |

Todos geram vídeo **sem áudio**. A Alibaba já tem modelos mais novos (2.5, 2.6, 2.7) na mesma plataforma; a skill fica na 2.2 de propósito, mas o `wan_api.py` aceita qualquer nome de modelo com aviso.

## Protocolo (assíncrono)

1. **Criar a tarefa**
   ```
   POST {base}/services/aigc/video-generation/video-synthesis      # t2v e i2v
   POST {base}/services/aigc/image2video/video-synthesis           # kf2v (primeiro+último)
   Authorization: Bearer $DASHSCOPE_API_KEY
   Content-Type: application/json
   X-DashScope-Async: enable          # obrigatório; sem ele a API recusa ("não suporta chamada síncrona")
   ```
   Corpo (exemplo oficial de T2V):
   ```json
   {"model": "wan2.2-t2v-plus",
    "input": {"prompt": "A kitten running in the moonlight", "negative_prompt": "flower"},
    "parameters": {"size": "832*480"}}
   ```
   I2V: `input.img_url` (URL ou base64) e `parameters.resolution`. Opcionais citados: `parameters.prompt_extend` (padrão true; reescreve o prompt com LLM e demora mais), `parameters.seed`, marca d'água (nome exato na doc).
2. **Consultar** `GET {base}/tasks/{task_id}` até `output.task_status` virar `SUCCEEDED` ou `FAILED`. Leva de 1 a 5 minutos. O `task_id` vale 24 h.
3. **Baixar** `output.video_url` logo (link temporário).

Os nomes `output.task_id`, `output.task_status` e `output.video_url` seguem o padrão do DashScope; a busca não trouxe a resposta de exemplo. O script imprime a resposta inteira se algum campo vier diferente.

## Regiões (`base`)

| Região | Base | Fonte |
|---|---|---|
| Internacional (Singapura) | `https://dashscope-intl.aliyuncs.com/api/v1` | README oficial da Wan2.2 |
| China (Pequim) | `https://dashscope.aliyuncs.com/api/v1` | doc da Alibaba |
| EUA (Virgínia) | `https://dashscope-us.aliyuncs.com/api/v1` | doc da Alibaba (via busca) |

A doc atual também mostra endereço por workspace (`{WorkspaceId}.ap-southeast-1.maas.aliyuncs.com`). **Chave, modelo e endereço têm que ser da mesma região.** Use `--base-url` se o console mostrar outro.

## Pela skill

```bash
# modo seco (mostra a requisição, não gasta)
python3 scripts/wan_api.py t2v --model wan2.2-t2v-plus --size 1920*1080 --prompt "..."
# de verdade
export DASHSCOPE_API_KEY=...        # ou credencial injetada pelo proxy do ambiente
python3 scripts/wan_api.py i2v --model wan2.2-i2v-plus --image foto.jpg --resolution 1080P \
  --prompt "..." --seed 7 --submit --out clipes/c02.mp4
python3 scripts/wan_api.py kf2v --model wan2.2-kf2v-flash --first a.png --last b.png --prompt "..." --submit
python3 scripts/wan_api.py status <task_id> --out c.mp4
# campo novo da doc sem mexer no script:
python3 scripts/wan_api.py t2v ... --param watermark=false
```

## O que falta configurar pra API funcionar aqui na nuvem

1. Conta no Alibaba Cloud Model Studio com a Wan ativada e saldo/cota.
2. Chave da API (`DASHSCOPE_API_KEY`). No ambiente de nuvem do Claude Code, o certo é salvar como credencial de rede do host (`dashscope-intl.aliyuncs.com`), não colar no chat.
3. Liberar na rede do ambiente o host da API **e** o host de onde o vídeo é baixado (o `video_url` aponta pra um bucket OSS da Alibaba; o domínio exato aparece na primeira resposta).
