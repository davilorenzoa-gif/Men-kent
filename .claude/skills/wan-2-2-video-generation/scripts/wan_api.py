#!/usr/bin/env python3
"""Cliente da API oficial da Wan 2.2 na nuvem (Alibaba Cloud Model Studio / DashScope).

So biblioteca padrao. Fluxo assincrono documentado pela Alibaba:
  1. POST .../services/aigc/<rota>/video-synthesis   (header X-DashScope-Async: enable)
  2. GET  .../tasks/<task_id>  ate task_status = SUCCEEDED ou FAILED
  3. baixa output.video_url (link temporario: baixe logo)

PADRAO = MODO SECO: mostra a requisicao (chave escondida) e nao gasta nada.
Pra enviar de verdade: --submit e a variavel DASHSCOPE_API_KEY.

Confira na doc da sua regiao antes do 1o uso (os campos mudam entre versoes):
  T2V  https://www.alibabacloud.com/help/en/model-studio/text-to-video-api-reference
  I2V  https://www.alibabacloud.com/help/en/model-studio/image-to-video-api-reference
  KF2V https://www.alibabacloud.com/help/en/model-studio/image-to-video-by-first-and-last-frame-api-reference
A chave, o modelo e o endereco precisam ser da MESMA regiao.

Exemplos:
  python3 wan_api.py t2v --model wan2.2-t2v-plus --prompt "..." --size 1920*1080
  python3 wan_api.py i2v --model wan2.2-i2v-flash --image foto.jpg --prompt "..." \
      --resolution 720P --submit --out clipe.mp4
  python3 wan_api.py kf2v --model wan2.2-kf2v-flash --first a.png --last b.png --prompt "..."
  python3 wan_api.py status <task_id>
"""

from __future__ import annotations

import argparse
import base64
import json
import mimetypes
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

REGIONS = {
    # O README oficial da Wan2.2 cita o endereco internacional (Singapura) e o de Pequim.
    "intl": "https://dashscope-intl.aliyuncs.com/api/v1",
    "cn": "https://dashscope.aliyuncs.com/api/v1",
    # Citado na doc atual da Alibaba (Virginia). Conferir no console.
    "us": "https://dashscope-us.aliyuncs.com/api/v1",
}

# Rotas por modo (doc da Alibaba, dez/2026).
ROUTES = {
    "t2v": "services/aigc/video-generation/video-synthesis",
    "i2v": "services/aigc/video-generation/video-synthesis",
    "kf2v": "services/aigc/image2video/video-synthesis",
}

# Modelos Wan 2.2 citados na doc da Alibaba. Todos: 5 s fixos, sem audio.
KNOWN_MODELS = {
    "t2v": ["wan2.2-t2v-plus"],
    "i2v": ["wan2.2-i2v-plus", "wan2.2-i2v-flash"],
    "kf2v": ["wan2.2-kf2v-flash"],
}


def image_field(path_or_url: str) -> str:
    """URL publica passa direto; arquivo local vira data URL em base64."""
    if path_or_url.startswith(("http://", "https://", "data:", "oss://")):
        return path_or_url
    p = Path(path_or_url).expanduser()
    mime = mimetypes.guess_type(p.name)[0] or "image/png"
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode()


def parse_params(pairs):
    out = {}
    for kv in pairs or []:
        k, _, v = kv.partition("=")
        try:
            out[k] = json.loads(v)
        except json.JSONDecodeError:
            out[k] = v
    return out


def build_body(a) -> dict:
    inp = {}
    if a.prompt:
        inp["prompt"] = a.prompt
    if a.negative:
        inp["negative_prompt"] = a.negative
    params = {}
    if a.mode == "t2v":
        if a.size:
            params["size"] = a.size
    elif a.mode == "i2v":
        inp["img_url"] = image_field(a.image)
        if a.resolution:
            params["resolution"] = a.resolution
    elif a.mode == "kf2v":
        inp["first_frame_url"] = image_field(a.first)
        inp["last_frame_url"] = image_field(a.last)
        if a.resolution:
            params["resolution"] = a.resolution
    if a.prompt_extend is not None:
        params["prompt_extend"] = a.prompt_extend == "true"
    if a.seed is not None:
        params["seed"] = a.seed
    params.update(parse_params(a.param))
    body = {"model": a.model, "input": inp}
    if params:
        body["parameters"] = params
    return body


def http(method, url, key, body=None, async_header=False):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", f"Bearer {key}")
    if body is not None:
        req.add_header("Content-Type", "application/json")
    if async_header:
        req.add_header("X-DashScope-Async", "enable")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")
        sys.exit(f"HTTP {e.code} em {url}\n{detail}")


def redact(body):
    s = json.dumps(body, ensure_ascii=False, indent=2)
    # nao imprimir base64 inteiro
    import re
    return re.sub(r'(data:[^;]+;base64,)[A-Za-z0-9+/=]{40,}', r'\1<...>', s)


def wait(base, key, task_id, every=15, timeout=1800):
    t0 = time.time()
    while True:
        res = http("GET", f"{base}/tasks/{task_id}", key)
        out = res.get("output", {})
        st = out.get("task_status")
        print(f"[{int(time.time() - t0):>4}s] {task_id}: {st}", file=sys.stderr)
        if st in ("SUCCEEDED", "FAILED", "CANCELED", "UNKNOWN"):
            return res
        if time.time() - t0 > timeout:
            sys.exit(f"tempo esgotado; consulte depois: wan_api.py status {task_id}")
        time.sleep(every)


def download(url, dest):
    Path(dest).parent.mkdir(parents=True, exist_ok=True)
    with urllib.request.urlopen(url, timeout=300) as r, open(dest, "wb") as f:
        f.write(r.read())
    print(f"salvo: {dest}", file=sys.stderr)


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=["t2v", "i2v", "kf2v", "status"])
    ap.add_argument("task_id", nargs="?", help="so no modo status")
    ap.add_argument("--model")
    ap.add_argument("--prompt")
    ap.add_argument("--negative")
    ap.add_argument("--image")
    ap.add_argument("--first")
    ap.add_argument("--last")
    ap.add_argument("--size", help="t2v: ex. 1920*1080, 832*480")
    ap.add_argument("--resolution", help="i2v/kf2v: 480P, 720P ou 1080P")
    ap.add_argument("--prompt-extend", choices=["true", "false"])
    ap.add_argument("--seed", type=int)
    ap.add_argument("--param", action="append",
                    help="outro campo de parameters da doc, ex. --param watermark=false")
    ap.add_argument("--region", choices=list(REGIONS), default="intl")
    ap.add_argument("--base-url", default=os.environ.get("DASHSCOPE_BASE_URL"),
                    help="sobrescreve a regiao (ex. endereco do workspace)")
    ap.add_argument("--submit", action="store_true", help="envia de verdade (gasta credito)")
    ap.add_argument("--no-wait", action="store_true")
    ap.add_argument("--out", help="onde salvar o mp4")
    a = ap.parse_args()

    base = (a.base_url or REGIONS[a.region]).rstrip("/")
    key = os.environ.get("DASHSCOPE_API_KEY", "")

    if a.mode == "status":
        if not a.task_id:
            ap.error("status precisa do task_id")
        if not key:
            sys.exit("defina DASHSCOPE_API_KEY")
        res = http("GET", f"{base}/tasks/{a.task_id}", key)
        print(json.dumps(res, ensure_ascii=False, indent=2))
        url = res.get("output", {}).get("video_url")
        if url and a.out:
            download(url, a.out)
        return

    if not a.model:
        ap.error("--model e obrigatorio")
    if a.mode == "i2v" and not a.image:
        ap.error("i2v precisa de --image")
    if a.mode == "kf2v" and not (a.first and a.last):
        ap.error("kf2v precisa de --first e --last")
    if a.mode in ("t2v",) and not a.prompt:
        ap.error("t2v precisa de --prompt")
    if a.model not in KNOWN_MODELS[a.mode]:
        print(f"aviso: '{a.model}' nao esta na lista Wan 2.2 conhecida para {a.mode} "
              f"({', '.join(KNOWN_MODELS[a.mode])}). Seguindo mesmo assim.",
              file=sys.stderr)

    body = build_body(a)
    url = f"{base}/{ROUTES[a.mode]}"
    print(f"POST {url}\nAuthorization: Bearer ***\nX-DashScope-Async: enable\n"
          f"Content-Type: application/json\n\n{redact(body)}")

    if not a.submit:
        print("\n# Modo seco: nada foi enviado. Use --submit com DASHSCOPE_API_KEY.",
              file=sys.stderr)
        return
    if not key:
        sys.exit("defina DASHSCOPE_API_KEY (chave do Model Studio da mesma regiao)")

    res = http("POST", url, key, body, async_header=True)
    task_id = res.get("output", {}).get("task_id")
    print(json.dumps(res, ensure_ascii=False, indent=2))
    if not task_id:
        sys.exit("a resposta nao trouxe output.task_id (ver acima)")
    if a.no_wait:
        print(f"consulte depois: wan_api.py status {task_id}", file=sys.stderr)
        return
    res = wait(base, key, task_id)
    print(json.dumps(res, ensure_ascii=False, indent=2))
    out = res.get("output", {})
    if out.get("task_status") != "SUCCEEDED":
        sys.exit(1)
    if out.get("video_url"):
        download(out["video_url"], a.out or f"{task_id}.mp4")


if __name__ == "__main__":
    main()
