#!/usr/bin/env python3
"""QA objetivo de um clipe gerado (Wan 2.2 ou qualquer outro), so com ffmpeg/ffprobe.

O que mede:
  - metadados: resolucao, fps, quadros, duracao, codec
  - congelamento: trechos parados (filtro freezedetect)
  - cortes/saltos dentro do clipe: mudanca brusca de cena (teleporte, troca de objeto)
  - cintilacao: saltos de brilho medio entre quadros (signalstats)
Gera tambem:
  - --sheet       folha de contato PNG (12 quadros) pro Claude olhar com o Read
  - --last-frame  ultimo quadro em PNG, pra encadear o proximo clipe em I2V

O que NAO mede (precisa de olho): mao/rosto deformado, fisica errada, texto
embaralhado, objeto que muda de forma. Pra isso: abrir a folha de contato e
seguir references/avaliacao-e-correcoes.md.

  python3 wan_qa.py clipe.mp4 --sheet --last-frame
  python3 wan_qa.py clipes/*.mp4 --json relatorio.json
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import statistics
import subprocess
import sys
from pathlib import Path


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
             "-show_entries", "stream=width,height,r_frame_rate,nb_read_frames,codec_name:"
             "format=duration", "-of", "json", str(path)])
    if r.returncode:
        raise RuntimeError(r.stderr.strip())
    d = json.loads(r.stdout)
    st = d["streams"][0]
    num, den = st["r_frame_rate"].split("/")
    return {"width": st["width"], "height": st["height"],
            "fps": round(int(num) / int(den), 3), "frames": int(st.get("nb_read_frames", 0)),
            "duration_s": round(float(d["format"].get("duration", 0)), 3),
            "codec": st.get("codec_name")}


def freezes(path, noise=0.001, min_d=0.5):
    r = run(["ffmpeg", "-hide_banner", "-i", str(path), "-vf",
             f"freezedetect=n={noise}:d={min_d}", "-map", "0:v", "-f", "null", "-"])
    starts = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", r.stderr)]
    durs = [float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", r.stderr)]
    out = [{"inicio_s": s, "duracao_s": d} for s, d in zip(starts, durs)]
    if len(starts) > len(durs):  # congelado ate o fim
        out.append({"inicio_s": starts[-1], "duracao_s": None})
    return out


def scene_jumps(path, thr=0.35):
    r = run(["ffmpeg", "-hide_banner", "-i", str(path), "-vf",
             f"select='gt(scene,{thr})',showinfo", "-map", "0:v", "-f", "null", "-"])
    return [round(float(x), 3) for x in re.findall(r"pts_time:([\d.]+)", r.stderr)]


def luma_series(path):
    r = run(["ffprobe", "-v", "error", "-f", "lavfi", "-i",
             f"movie={_lavfi_escape(path)},signalstats", "-show_entries",
             "frame_tags=lavfi.signalstats.YAVG", "-of", "csv=p=0"])
    vals = []
    for line in r.stdout.splitlines():
        try:
            vals.append(float(line.strip().split(",")[0]))
        except ValueError:
            pass
    return vals


def _lavfi_escape(p):
    s = str(Path(p).resolve())
    return s.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'").replace(",", "\\,")


def flicker(vals, thr=6.0):
    if len(vals) < 3:
        return {"saltos": [], "desvio_delta": 0.0}
    deltas = [abs(b - a) for a, b in zip(vals, vals[1:])]
    med = statistics.median(deltas)
    jumps = [i + 1 for i, d in enumerate(deltas) if d > max(thr, med * 4)]
    return {"saltos": jumps, "desvio_delta": round(statistics.pstdev(deltas), 3),
            "luma_min": round(min(vals), 1), "luma_max": round(max(vals), 1)}


def contact_sheet(path, meta, out, n=12, cols=4):
    rows = (n + cols - 1) // cols
    step = max(1, meta["frames"] // n) if meta["frames"] else 1
    w = 480 if meta["width"] >= meta["height"] else 270
    # drawtext antes do select: o numero e o quadro real do clipe
    vf = (f"drawtext=text='%{{n}}':x=8:y=8:fontsize=40:fontcolor=white:box=1:"
          f"boxcolor=black@0.6,select='not(mod(n\\,{step}))',scale={w}:-2,"
          f"tile={cols}x{rows}")
    r = run(["ffmpeg", "-hide_banner", "-y", "-i", str(path), "-vf", vf,
             "-frames:v", "1", str(out)])
    if r.returncode:  # sem fonte pro drawtext: tenta sem numeracao
        vf = f"select='not(mod(n\\,{step}))',scale={w}:-2,tile={cols}x{rows}"
        r = run(["ffmpeg", "-hide_banner", "-y", "-i", str(path), "-vf", vf,
                 "-frames:v", "1", str(out)])
    return r.returncode == 0


def last_frame(path, out):
    r = run(["ffmpeg", "-hide_banner", "-y", "-sseof", "-0.5", "-i", str(path),
             "-update", "1", "-q:v", "1", str(out)])
    return r.returncode == 0 and Path(out).exists()


def verdict(meta, frz, jumps, flk, expect):
    probs = []
    if expect.get("fps") and abs(meta["fps"] - expect["fps"]) > 0.01:
        probs.append(f"fps {meta['fps']} (esperado {expect['fps']})")
    if expect.get("size"):
        w, h = map(int, expect["size"].split("*"))
        if (meta["width"], meta["height"]) != (w, h):
            probs.append(f"resolucao {meta['width']}x{meta['height']} (esperado {w}x{h}); "
                         "normal em I2V, onde --size e area e a proporcao segue a imagem")
    for f in frz:
        d = f["duracao_s"]
        if d is None or d >= 1.0:
            probs.append(f"congelado a partir de {f['inicio_s']} s -> prompt com pouca acao "
                         "ou negativo sem 'static'; descreva o movimento do comeco ao fim")
    if jumps:
        probs.append(f"salto de cena em {jumps} s -> objeto/camera teleportou; reduza o "
                     "movimento, trave a camera ou use I2V com o quadro-chave")
    if flk.get("saltos"):
        probs.append(f"cintilacao em {len(flk['saltos'])} quadro(s) "
                     f"(ex. {flk['saltos'][:5]}) -> luz instavel; fixe a fonte de luz "
                     "no prompt ('steady soft daylight') e evite 'flashing'")
    return ("OK no automatico (ainda falta o olho)" if not probs else "REVISAR"), probs


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("videos", nargs="+")
    ap.add_argument("--sheet", action="store_true")
    ap.add_argument("--last-frame", action="store_true")
    ap.add_argument("--expect-fps", type=float)
    ap.add_argument("--expect-size", help="ex. 1280*720")
    ap.add_argument("--json", help="salva o relatorio completo")
    a = ap.parse_args()
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        sys.exit("precisa de ffmpeg e ffprobe no PATH")

    report = []
    for v in a.videos:
        p = Path(v)
        meta = probe(p)
        frz, jumps = freezes(p), scene_jumps(p)
        flk = flicker(luma_series(p))
        # salto de brilho no mesmo quadro de um corte ja contado: nao e cintilacao
        cut_frames = {round(t * meta["fps"]) for t in jumps}
        flk["saltos"] = [f for f in flk["saltos"]
                         if not any(abs(f - c) <= 1 for c in cut_frames)]
        status, probs = verdict(meta, frz, jumps, flk,
                                {"fps": a.expect_fps, "size": a.expect_size})
        item = {"arquivo": str(p), **meta, "congelamentos": frz, "saltos_de_cena_s": jumps,
                "cintilacao": flk, "status": status, "problemas": probs}
        if a.sheet:
            sp = p.with_name(p.stem + "_folha.png")
            item["folha_de_contato"] = str(sp) if contact_sheet(p, meta, sp) else None
        if a.last_frame:
            lp = p.with_name(p.stem + "_ultimo_quadro.png")
            item["ultimo_quadro"] = str(lp) if last_frame(p, lp) else None
        report.append(item)
        print(f"\n{p.name}: {meta['width']}x{meta['height']} {meta['fps']} fps "
              f"{meta['frames']} quadros {meta['duration_s']} s [{meta['codec']}]")
        print(f"  {status}")
        for pr in probs:
            print(f"  - {pr}")
        for k in ("folha_de_contato", "ultimo_quadro"):
            if item.get(k):
                print(f"  {k}: {item[k]}")
    if a.json:
        Path(a.json).write_text(json.dumps(report, ensure_ascii=False, indent=2))
    sys.exit(0 if all(r["status"].startswith("OK") for r in report) else 1)


if __name__ == "__main__":
    main()
