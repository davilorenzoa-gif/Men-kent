#!/usr/bin/env python3
"""Autoteste da skill, sem GPU e sem internet.

Testa: estrutura e frontmatter, specs oficiais, planejador e linter, montagem
do comando local, cliente da API e cliente do ComfyUI contra servidores FALSOS
locais (prova o protocolo, nao o modelo), e o QA com um video sintetico do ffmpeg.

  python3 scripts/selftest.py
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
import wan_specs as S  # noqa: E402

PY = sys.executable
results = []


def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))
    print(("ok   " if cond else "FAIL ") + name + (f"  [{detail}]" if detail and not cond else ""))


def run(args, env=None, cwd=ROOT):
    e = os.environ.copy()
    e.update(env or {})
    return subprocess.run([PY, *args], capture_output=True, text=True, cwd=cwd, env=e)


# ---------- 1. estrutura ----------
def t_structure():
    skill = (ROOT / "SKILL.md").read_text()
    m = re.match(r"^---\n(.*?)\n---\n", skill, re.S)
    check("SKILL.md tem frontmatter", m)
    fm = dict(re.findall(r"^(\w[\w-]*):\s*(.+)$", m.group(1), re.M)) if m else {}
    name = fm.get("name", "")
    check("name em kebab-case (sem ponto)", re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", name), name)
    check("name = nome da pasta", name == ROOT.name, f"{name} vs {ROOT.name}")
    desc = fm.get("description", "")
    check("description 1..1024 chars", 0 < len(desc) <= 1024, str(len(desc)))
    check("SKILL.md < 500 linhas", skill.count("\n") < 500)
    refs = set(re.findall(r"`((?:references|examples|scripts)/[^`*\s]+)`", skill))
    missing = [r for r in refs if not (ROOT / r).exists()]
    check("arquivos citados no SKILL.md existem", not missing, str(missing))
    for d in ("references", "examples", "scripts"):
        check(f"pasta {d}/ nao vazia", any((ROOT / d).iterdir()))
    for j in (ROOT / "examples").glob("*.json"):
        try:
            json.loads(j.read_text())
            check(f"JSON valido: {j.name}", True)
        except json.JSONDecodeError as e:
            check(f"JSON valido: {j.name}", False, str(e))
    for p in HERE.glob("*.py"):
        r = subprocess.run([PY, "-m", "py_compile", str(p)], capture_output=True, text=True)
        check(f"compila: {p.name}", r.returncode == 0, r.stderr[-200:])


# ---------- 2. specs ----------
def t_specs():
    check("5 s a 16 fps = 81 quadros", S.frames_for_duration(5, 16) == 81)
    check("5 s a 24 fps = 121 quadros", S.frames_for_duration(5, 24) == 121)
    check("4n+1: 81 ok, 80 nao", S.is_valid_frame_num(81) and not S.is_valid_frame_num(80))
    check("ti2v-5B recusa 1280*720", S.validate("ti2v-5B", "1280*720"))
    check("i2v-A14B exige imagem", S.validate("i2v-A14B", "1280*720"))
    check("t2v-A14B 832*480 valido", not S.validate("t2v-A14B", "832*480", 81))
    for t in S.TASKS:
        check(f"task {t} tem tamanhos", t in S.SUPPORTED_SIZES)


# ---------- 3. planejador ----------
def t_plan(tmp):
    for ex in sorted((ROOT / "examples").glob("roteiro-*.json")):
        out = tmp / ex.stem
        r = run(["scripts/wan_plan.py", str(ex), "--out", str(out)])
        check(f"plano sem erro: {ex.name}", r.returncode == 0, r.stdout + r.stderr)
        plan = json.loads((out / "plano.json").read_text())
        for c in plan["clips"]:
            ok = S.is_valid_frame_num(c["frame_num"]) and (
                c["task"] == "flf2v" or c["size"] in S.SUPPORTED_SIZES[c["task"]])
            check(f"  {ex.stem}/{c['id']} quadros e tamanho validos", ok,
                  f"{c['task']} {c['size']} {c['frame_num']}")
    bad = {"projeto": "ruim", "formato": "16:9", "clips": [
        {"id": "x1", "tipo": "t2v", "duracao": 5,
         "tags": ["Day time", "Cinematic vibes"],
         "assunto": "A stunning shop with a big logo and text on the window",
         "acao": "Fast whip pan, the camera orbits then dollies then cranes up"},
        {"id": "x2", "tipo": "i2v", "duracao": 5, "acao": "moves"},
        {"id": "x3", "tipo": "i2v", "continua_de": "naoexiste", "acao": "moves"}]}
    bp = tmp / "ruim.json"
    bp.write_text(json.dumps(bad))
    r = run(["scripts/wan_plan.py", str(bp), "--out", str(tmp / "ruim")])
    check("roteiro ruim da erro (exit 1)", r.returncode == 1)
    plan = json.loads((tmp / "ruim" / "plano.json").read_text())
    w = " ".join(plan["clips"][0]["avisos"])
    for needle in ("texto/logo", "clima", "rapido", "vocabulario", "movimentos de camera"):
        check(f"linter pega: {needle}", needle in w, w[:300])
    check("i2v sem imagem vira erro", "x2" in r.stderr)
    check("continua_de inexistente vira erro", "naoexiste" in r.stderr)


# ---------- 4. comando local ----------
def t_local():
    r = run(["scripts/wan_local.py", "--task", "ti2v-5B", "--size", "704*1280",
             "--ckpt-dir", "/m/5B", "--seconds", "5", "--seed", "7", "--prompt", "a b"])
    cmd = r.stdout.strip()
    check("local: monta comando oficial do 5B", r.returncode == 0 and
          "--task ti2v-5B" in cmd and "--frame_num 121" in cmd and "--t5_cpu" in cmd
          and "--base_seed 7" in cmd, cmd)
    plan = Path(tempfile.mkdtemp()) / "p"
    run(["scripts/wan_plan.py", "examples/roteiro-automotivo.json", "--backend", "local",
         "--out", str(plan)])
    r = run(["scripts/wan_local.py", "--from-plan", str(plan / "plano.json"),
             "--models-dir", "/m"])
    lines = r.stdout.strip().splitlines()
    check("local --from-plan: 3 comandos, imagem passada no I2V", r.returncode == 0 and
          len(lines) == 3 and all("--image" in l for l in lines[1:]), r.stdout + r.stderr)
    check("local --from-plan: pesos certos por task (T2V x I2V)",
          "/m/Wan2.2-T2V-A14B" in lines[0] and "/m/Wan2.2-I2V-A14B" in lines[1], r.stdout)
    pj = json.loads((plan / "plano.json").read_text())
    check("plano avisa foto de entrada que nao existe",
          any("ainda nao existe" in w for w in pj["clips"][1]["avisos"]))
    r = run(["scripts/wan_local.py", "--from-plan", str(plan / "plano.json"),
             "--models-dir", "/m", "--run", "--repo", "/naoexiste"])
    check("local --run: lista imagem que falta", r.returncode == 3 and
          "imagem de entrada nao existe" in r.stderr, r.stderr)
    r = run(["scripts/wan_local.py", "--task", "ti2v-5B", "--size", "1280*720",
             "--ckpt-dir", "/m"])
    check("local: recusa tamanho invalido", r.returncode == 2)
    r = run(["scripts/wan_local.py", "--task", "t2v-A14B", "--size", "1280*720",
             "--ckpt-dir", "/m", "--gpus", "8", "--prompt", "x"])
    check("local: multi-GPU usa torchrun + ulysses", "torchrun --nproc_per_node=8" in r.stdout
          and "--ulysses_size 8" in r.stdout)
    r = run(["scripts/wan_local.py", "--task", "t2v-A14B", "--size", "1280*720",
             "--ckpt-dir", "/naoexiste", "--prompt", "x", "--run", "--repo", "/naoexiste"])
    check("local: --run sem GPU/repo para com explicacao", r.returncode == 3 and
          "generate.py" in r.stderr, r.stderr)


# ---------- servidores falsos ----------
class Fake(BaseHTTPRequestHandler):
    calls = []
    polls = {"n": 0}

    def log_message(self, *a):
        pass

    def _json(self, obj, code=200):
        b = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(b)

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        Fake.calls.append((self.path, dict(self.headers), body))
        if self.path.endswith("/video-synthesis"):
            if self.headers.get("X-DashScope-Async") != "enable":
                return self._json({"code": "sync not supported"}, 400)
            return self._json({"output": {"task_id": "t-1", "task_status": "PENDING"}})
        if self.path == "/prompt":
            return self._json({"prompt_id": "p-1", "number": 0})
        self._json({}, 404)

    def do_GET(self):
        Fake.calls.append((self.path, dict(self.headers), None))
        port = self.server.server_address[1]
        if self.path.endswith("/tasks/t-1"):
            Fake.polls["n"] += 1
            st = "SUCCEEDED" if Fake.polls["n"] >= 2 else "RUNNING"
            out = {"task_id": "t-1", "task_status": st}
            if st == "SUCCEEDED":
                out["video_url"] = f"http://127.0.0.1:{port}/files/v.mp4"
            return self._json({"output": out})
        if self.path == "/history/p-1":
            return self._json({"p-1": {"status": {"status_str": "success"}, "outputs": {
                "9": {"images": [{"filename": "wan_00001.mp4", "subfolder": "video",
                                  "type": "output"}]}}}})
        if self.path.startswith("/view") or self.path == "/files/v.mp4":
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"FAKEMP4")
            return
        self._json({}, 404)


def t_api(tmp, port):
    img = tmp / "in.png"
    img.write_bytes(b"\x89PNG\r\n\x1a\n" + b"0" * 64)
    r = run(["scripts/wan_api.py", "i2v", "--model", "wan2.2-i2v-plus", "--image", str(img),
             "--prompt", "x", "--resolution", "720P", "--seed", "3", "--param", "watermark=false"])
    check("api seco: rota video-synthesis + img_url base64 + resolution",
          "video-generation/video-synthesis" in r.stdout and '"img_url": "data:image/png;base64,<...>"'
          in r.stdout and '"resolution": "720P"' in r.stdout and '"watermark": false' in r.stdout,
          r.stdout)
    r = run(["scripts/wan_api.py", "kf2v", "--model", "wan2.2-kf2v-flash", "--first", str(img),
             "--last", str(img), "--prompt", "x"])
    check("api seco: kf2v usa image2video + first/last_frame_url",
          "image2video/video-synthesis" in r.stdout and "first_frame_url" in r.stdout
          and "last_frame_url" in r.stdout)
    r = run(["scripts/wan_api.py", "t2v", "--model", "wan2.2-t2v-plus", "--prompt", "x",
             "--submit"], env={"DASHSCOPE_API_KEY": ""})
    check("api: --submit sem chave recusa", r.returncode != 0 and "DASHSCOPE_API_KEY" in r.stderr)
    out = tmp / "api.mp4"
    Fake.calls.clear()
    r = run(["scripts/wan_api.py", "t2v", "--model", "wan2.2-t2v-plus", "--prompt", "x",
             "--size", "1920*1080", "--submit", "--out", str(out),
             "--base-url", f"http://127.0.0.1:{port}/api/v1"],
            env={"DASHSCOPE_API_KEY": "sk-test"})
    post = [c for c in Fake.calls if c[2] is not None]
    hdr = {k.lower(): v for k, v in post[0][1].items()} if post else {}
    check("api (servidor falso): cria, consulta e baixa", r.returncode == 0 and
          out.exists() and out.read_bytes() == b"FAKEMP4", r.stderr[-400:])
    check("api: manda Bearer + X-DashScope-Async", hdr.get("authorization") == "Bearer sk-test"
          and hdr.get("x-dashscope-async") == "enable")


def t_comfy(tmp, port):
    ui = tmp / "ui.json"
    ui.write_text(json.dumps({"nodes": [], "links": []}))
    r = run(["scripts/comfy_queue.py", "--workflow", str(ui), "--list"])
    check("comfy: recusa formato de interface", r.returncode != 0 and "Export (API)" in r.stderr)
    api = tmp / "api.json"
    api.write_text(json.dumps({
        "6": {"class_type": "CLIPTextEncode", "inputs": {"text": "old", "clip": ["38", 0]}},
        "7": {"class_type": "CLIPTextEncode", "inputs": {"text": "", "clip": ["38", 0]}},
        "57": {"class_type": "KSamplerAdvanced", "inputs": {"noise_seed": 1, "steps": 20}},
        "9": {"class_type": "SaveVideo", "inputs": {"filename_prefix": "video/x"}}}))
    r = run(["scripts/comfy_queue.py", "--workflow", str(api), "--dry-run",
             "--set", "6.text=new prompt", "--set", "7.text=@neg", "--set", "57.steps=4",
             "--seed", "99"])
    wf = json.loads(r.stdout)
    check("comfy: --set troca prompt, @neg e passos; --seed troca noise_seed",
          wf["6"]["inputs"]["text"] == "new prompt" and wf["7"]["inputs"]["text"] == S.NEG_PROMPT_ZH
          and wf["57"]["inputs"]["steps"] == 4 and wf["57"]["inputs"]["noise_seed"] == 99)
    out = tmp / "comfy.mp4"
    r = run(["scripts/comfy_queue.py", "--workflow", str(api), "--set", "6.text=x",
             "--server", f"127.0.0.1:{port}", "--out", str(out)])
    check("comfy (servidor falso): enfileira, espera e baixa", r.returncode == 0 and
          out.read_bytes() == b"FAKEMP4", r.stderr[-300:])


def t_qa(tmp):
    v = tmp / "teste.mp4"
    # 2 s em movimento + 2 s parado + 1 quadro preto (cintilacao/salto)
    gen = subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=16:duration=2",
        "-f", "lavfi", "-i", "color=c=gray:size=640x360:rate=16:duration=2",
        "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=16:duration=1",
        "-filter_complex", "[0][1][2]concat=n=3:v=1[v]", "-map", "[v]",
        "-pix_fmt", "yuv420p", str(v)], capture_output=True, text=True)
    if gen.returncode:
        check("qa: ffmpeg gera video de teste", False, gen.stderr[-200:])
        return
    r = run(["scripts/wan_qa.py", str(v), "--sheet", "--last-frame", "--expect-fps", "16",
             "--json", str(tmp / "qa.json")])
    rep = json.loads((tmp / "qa.json").read_text())[0]
    check("qa: le metadados (640x360, 16 fps, 80 quadros)",
          rep["width"] == 640 and rep["fps"] == 16 and rep["frames"] == 80, str(rep)[:200])
    check("qa: detecta trecho congelado", rep["congelamentos"], str(rep["congelamentos"]))
    check("qa: detecta salto de cena", rep["saltos_de_cena_s"], str(rep["saltos_de_cena_s"]))
    check("qa: status REVISAR (exit 1)", r.returncode == 1 and rep["status"] == "REVISAR")
    check("qa: folha de contato PNG", rep.get("folha_de_contato") and
          Path(rep["folha_de_contato"]).stat().st_size > 1000)
    check("qa: ultimo quadro PNG", rep.get("ultimo_quadro") and Path(rep["ultimo_quadro"]).exists())


def main():
    with tempfile.TemporaryDirectory() as d:
        tmp = Path(d)
        srv = HTTPServer(("127.0.0.1", 0), Fake)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        port = srv.server_address[1]
        os.environ["NO_PROXY"] = os.environ.get("NO_PROXY", "") + ",127.0.0.1,localhost"
        os.environ["no_proxy"] = os.environ["NO_PROXY"]
        for name, fn in [("estrutura", t_structure), ("specs", t_specs),
                         ("planejador", lambda: t_plan(tmp)), ("local", t_local),
                         ("api", lambda: t_api(tmp, port)), ("comfyui", lambda: t_comfy(tmp, port)),
                         ("qa", lambda: t_qa(tmp))]:
            print(f"\n== {name}")
            try:
                fn()
            except Exception as e:  # noqa: BLE001
                check(f"{name} sem excecao", False, repr(e))
        srv.shutdown()
    fails = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(fails)}/{len(results)} ok")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
