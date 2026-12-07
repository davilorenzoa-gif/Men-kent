#!/usr/bin/env python3
"""Manda um workflow da Wan 2.2 pra um ComfyUI que ja esta rodando e baixa o video.

Usa a API HTTP do proprio ComfyUI (a mesma do exemplo oficial
script_examples/websockets_api_example.py): POST /prompt, GET /history/<id>,
GET /view. So biblioteca padrao.

IMPORTANTE: o arquivo tem que estar no FORMATO API. Os templates oficiais
(video_wan2_2_*.json) vem no formato de interface (com "nodes" e subgrafos).
No ComfyUI: abra o template, confira os modelos, e use
Workflow > Export (API). Esse JSON exportado e o que entra aqui.

Exemplos:
  python3 comfy_queue.py --workflow wan22_t2v_api.json --list
  python3 comfy_queue.py --workflow wan22_t2v_api.json \
      --set 6.text="Low angle tracking shot..." --set 7.text="@neg" \
      --seed 42 --out clipes/c01.mp4
  python3 comfy_queue.py --workflow wan22_t2v_api.json --dry-run --set 6.text="..."

"@neg" troca pelo negativo oficial da Wan (em chines, igual aos templates).
"""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wan_specs as S  # noqa: E402

SEED_KEYS = ("seed", "noise_seed")


def load_api_workflow(path: Path) -> dict:
    wf = json.loads(path.read_text())
    if isinstance(wf, dict) and "nodes" in wf and "links" in wf:
        sys.exit(f"{path} esta no formato de INTERFACE (tem 'nodes'/'links').\n"
                 "Abra no ComfyUI e exporte com Workflow > Export (API).")
    if not all(isinstance(v, dict) and "class_type" in v for v in wf.values()):
        sys.exit(f"{path} nao parece um workflow formato API (node_id -> class_type/inputs)")
    return wf


def list_nodes(wf: dict):
    for nid, node in sorted(wf.items(), key=lambda kv: (len(kv[0]), kv[0])):
        simple = {k: v for k, v in node.get("inputs", {}).items()
                  if not isinstance(v, list)}
        txt = json.dumps(simple, ensure_ascii=False)
        print(f"{nid:>5}  {node['class_type']:<28} {txt[:110]}")


def apply_sets(wf: dict, sets: list[str]):
    for s in sets or []:
        target, _, value = s.partition("=")
        nid, _, key = target.partition(".")
        if nid not in wf:
            sys.exit(f"--set {s}: no '{nid}' nao existe (use --list)")
        if value == "@neg":
            value = S.NEG_PROMPT_ZH
        elif value == "@neg_en":
            value = S.NEG_PROMPT_EN
        else:
            try:
                value = json.loads(value)
            except json.JSONDecodeError:
                pass
        wf[nid].setdefault("inputs", {})[key] = value


def set_seed(wf: dict, seed: int) -> int:
    n = 0
    for node in wf.values():
        inp = node.get("inputs", {})
        for k in SEED_KEYS:
            if k in inp and not isinstance(inp[k], list):
                inp[k] = seed
                n += 1
    return n


def call(server, method, path, body=None):
    url = f"http://{server}{path}"
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    if data:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
            return raw if path.startswith("/view") else json.loads(raw.decode() or "{}")
    except urllib.error.HTTPError as e:
        sys.exit(f"HTTP {e.code} {url}\n{e.read().decode(errors='replace')}")
    except urllib.error.URLError as e:
        sys.exit(f"ComfyUI nao respondeu em {server}: {e.reason}. Ele esta rodando?")


def collect_files(outputs: dict) -> list[dict]:
    files = []
    for node_out in outputs.values():
        for v in node_out.values():
            if isinstance(v, list):
                files += [f for f in v if isinstance(f, dict) and "filename" in f]
    return files


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--workflow", required=True)
    ap.add_argument("--server", default="127.0.0.1:8188")
    ap.add_argument("--set", action="append", help="NO.input=valor (repete)")
    ap.add_argument("--seed", type=int, help="troca seed/noise_seed de todos os samplers")
    ap.add_argument("--list", action="store_true", help="lista os nos e sai")
    ap.add_argument("--dry-run", action="store_true", help="mostra o JSON final e sai")
    ap.add_argument("--out", help="arquivo (1 saida) ou pasta (varias)")
    ap.add_argument("--timeout", type=int, default=3600)
    a = ap.parse_args()

    wf = load_api_workflow(Path(a.workflow))
    if a.list:
        list_nodes(wf)
        return
    apply_sets(wf, a.set)
    if a.seed is not None:
        print(f"seed {a.seed} em {set_seed(wf, a.seed)} campo(s)", file=sys.stderr)
    if a.dry_run:
        print(json.dumps(wf, ensure_ascii=False, indent=2))
        return

    client_id = str(uuid.uuid4())
    res = call(a.server, "POST", "/prompt", {"prompt": wf, "client_id": client_id})
    pid = res.get("prompt_id")
    if not pid:
        sys.exit(f"ComfyUI recusou o workflow: {json.dumps(res, ensure_ascii=False)}")
    print(f"na fila: {pid}", file=sys.stderr)

    t0 = time.time()
    while True:
        hist = call(a.server, "GET", f"/history/{pid}")
        if pid in hist:
            entry = hist[pid]
            status = entry.get("status", {})
            if status.get("status_str") == "error":
                sys.exit(f"erro no ComfyUI: {json.dumps(status, ensure_ascii=False)[:2000]}")
            break
        if time.time() - t0 > a.timeout:
            sys.exit("tempo esgotado esperando o ComfyUI")
        time.sleep(5)
    print(f"pronto em {int(time.time() - t0)} s", file=sys.stderr)

    files = collect_files(entry.get("outputs", {}))
    if not files:
        sys.exit("terminou, mas sem arquivo de saida (o workflow tem SaveVideo?)")
    out = Path(a.out) if a.out else Path(".")
    for i, f in enumerate(files):
        q = urllib.parse.urlencode({"filename": f["filename"],
                                    "subfolder": f.get("subfolder", ""),
                                    "type": f.get("type", "output")})
        data = call(a.server, "GET", f"/view?{q}")
        if a.out and len(files) == 1 and out.suffix:
            dest = out
        else:
            dest = out / f["filename"]
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        print(f"salvo: {dest}")


if __name__ == "__main__":
    main()
