#!/usr/bin/env python3
"""Planejador de video em varios clipes para a Wan 2.2.

Entrada: um roteiro (shot list) em JSON, no formato de examples/*.json.
Saida:
  - <saida>.json : cada clipe com task, size, frame_num, prompt final, negativo,
                   arquivo de saida e o comando pronto pro backend escolhido
  - <saida>.md   : o mesmo, legivel, com avisos do linter de prompt

Nao gera video. Ele prepara tudo e valida contra as specs oficiais
(wan_specs.py), pra que a geracao rode sem erro de parametro.

  python3 wan_plan.py examples/roteiro-automotivo.json --out plano/automotivo
  python3 wan_plan.py roteiro.json --backend api --out plano/x
"""

from __future__ import annotations

import argparse
import json
import re
import shlex
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wan_specs as S  # noqa: E402

# Vocabulario estetico do prompt extender oficial (wan/utils/system_prompt.py).
VOCAB = {
    "tempo": ["Day time", "Night time", "Dawn time", "Sunrise time"],
    "fonte_luz": ["Daylight", "Artificial lighting", "Moonlight", "Practical lighting",
                  "Firelight", "Fluorescent lighting", "Overcast lighting", "Sunny lighting"],
    "intensidade": ["Soft lighting", "Hard lighting"],
    "tom": ["Warm colors", "Cool colors", "Mixed colors"],
    "angulo_luz": ["Top lighting", "Side lighting", "Underlighting", "Edge lighting"],
    "plano": ["Medium shot", "Medium close-up shot", "Wide shot", "Medium wide shot",
              "Close-up shot", "Extreme close-up shot", "Extreme wide shot"],
    "angulo_camera": ["Over-the-shoulder shot", "Low angle shot", "High angle shot",
                      "Dutch angle shot", "Aerial shot", "Overhead shot"],
    "composicao": ["Center composition", "Balanced composition", "Right-heavy composition",
                   "Left-heavy composition", "Symmetrical composition",
                   "Short-side composition"],
}
ALL_TAGS = {t.lower() for v in VOCAB.values() for t in v}

SIZES = {  # formato -> tamanho por familia
    ("16:9", "A14B"): "1280*720", ("9:16", "A14B"): "720*1280",
    ("16:9", "5B"): "1280*704", ("9:16", "5B"): "704*1280",
    ("16:9-rascunho", "A14B"): "832*480", ("9:16-rascunho", "A14B"): "480*832",
}

CAMERA_WORDS = r"\b(dolly|dollies|dollying|push(es)? in|pull(s)? back|pans?|panning|tilts?|" \
               r"orbits?|orbiting|arcs?|tracking|cranes?|craning|pedestal|truck(s|ing)?|" \
               r"zoom(s|ing)?|handheld|rises|descends|circles)\b"
RISKY = [
    (r"\b(text|logo|lettering|sign that reads|letters|typography|caption|subtitle|"
     r"menu|button|website|ui)\b",
     "texto/logo/interface na cena: modelos de video embaralham letras. Ponha o "
     "texto na edicao (CapCut/ffmpeg), nao no prompt."),
    (r"\b(hands?|fingers?)\b.*\b(close|macro)\b|\b(close|macro)\b.*\b(hands?|fingers?)\b",
     "close de maos: risco alto de dedo a mais/fundido. Prefira plano medio ou "
     "produto sem maos."),
    (r"\b(stunning|amazing|breathtaking|epic|beautiful|incredible|vibrant energy|"
     r"sense of)\b",
     "adjetivo de clima/literario: o guia oficial manda NAO descrever clima/"
     "sensacao. Troque por luz, lente e movimento concretos."),
    (r"\b(fast|rapid|quickly|whip)\b",
     "movimento rapido: costuma borrar/deformar em 5 s. Use 'slow', 'steady', "
     "'gradual' e acelere na edicao."),
    (r"\b(crowd|many people|dozens of)\b",
     "multidao: o negativo oficial evita 'muita gente no fundo'. Mantenha 0 a 2 pessoas."),
]


def family(task):
    return "5B" if task == "ti2v-5B" else "A14B"


def task_for(clip, default_model):
    tipo = clip.get("tipo", "t2v")
    if tipo == "flf2v":
        return "flf2v"
    if default_model == "ti2v-5B":
        return "ti2v-5B"
    return "i2v-A14B" if tipo == "i2v" else "t2v-A14B"


def compose_prompt(clip, style, task):
    tags = [t for t in clip.get("tags", []) if t]
    bad = [t for t in tags if t.lower() not in ALL_TAGS]
    parts = []
    if style.get("estilo_nao_realista"):
        parts.append(style["estilo_nao_realista"].rstrip(".") + ".")
    if tags:
        parts.append(", ".join(tags) + ".")
    is_i2v = task in ("i2v-A14B", "flf2v") or (task == "ti2v-5B" and clip.get("imagem"))
    for key in (["assunto"] if not is_i2v else []) + ["acao", "camera", "ambiente_movimento"]:
        if clip.get(key):
            parts.append(clip[key].strip().rstrip(".") + ".")
    if not is_i2v:
        for key in ("ambiente", "luz"):
            if clip.get(key):
                parts.append(clip[key].strip().rstrip(".") + ".")
        if style.get("continuidade"):
            parts.append(style["continuidade"].strip().rstrip(".") + ".")
    return " ".join(parts), bad, is_i2v


def lint(clip, prompt, bad_tags, is_i2v):
    warns = []
    n = len(prompt.split())
    if is_i2v and n > 100:
        warns.append(f"{n} palavras: o guia oficial de I2V limita a ~100 e manda "
                     "descrever so o que se MOVE.")
    if not is_i2v and not 60 <= n <= 200:
        warns.append(f"{n} palavras: o extender oficial de T2V mira 60 a 200.")
    if bad_tags:
        warns.append(f"tags fora do vocabulario oficial: {bad_tags}")
    if len(clip.get("tags", [])) > 4:
        warns.append("mais de 4 tags esteticas: o guia oficial usa no maximo 4.")
    cams = re.findall(CAMERA_WORDS, prompt, flags=re.I)
    if len(cams) > 2:
        warns.append(f"{len(cams)} movimentos de camera num clipe de ~5 s: escolha 1 "
                     "(no maximo 2 encadeados).")
    if not clip.get("camera"):
        warns.append("sem movimento de camera explicito: o modelo decide sozinho.")
    for rx, msg in RISKY:
        if re.search(rx, prompt, flags=re.I):
            warns.append(msg)
    return warns


def command_for(backend, c, plan_dir):
    if backend == "local":
        if c["task"] == "flf2v":
            return None, ("generate.py oficial nao tem primeiro+ultimo quadro. "
                          "Use ComfyUI (video_wan2_2_14B_flf2v) ou API (wan2.2-kf2v-flash).")
        cmd = ["python3", "scripts/wan_local.py", "--task", c["task"], "--size", c["size"],
               "--models-dir", "$WAN_MODELS", "--frame-num", str(c["frame_num"]),
               "--prompt", c["prompt"], "--save-file", c["output"]]
        if c.get("imagem"):
            cmd += ["--image", c["imagem"]]
        if c.get("seed") is not None:
            cmd += ["--seed", str(c["seed"])]
        note = ("generate.py oficial nao tem flag de negativo: usa o negativo padrao "
                "da Wan. O 'negativo_extra' so vale em ComfyUI, API ou Diffusers.")
        return shlex.join(cmd).replace("'$WAN_MODELS'", "$WAN_MODELS"), note
    if backend == "api":
        if c["task"] == "flf2v":
            cmd = ["python3", "scripts/wan_api.py", "kf2v", "--model", "wan2.2-kf2v-flash",
                   "--first", c.get("imagem", "?"), "--last", c.get("imagem_final", "?"),
                   "--prompt", c["prompt"], "--resolution", "720P"]
        elif c.get("imagem"):
            cmd = ["python3", "scripts/wan_api.py", "i2v", "--model", "wan2.2-i2v-plus",
                   "--image", c["imagem"], "--prompt", c["prompt"], "--resolution", "1080P"]
        else:
            w, h = S.parse_size(c["size"])
            size = "1920*1080" if w > h else "1080*1920"
            cmd = ["python3", "scripts/wan_api.py", "t2v", "--model", "wan2.2-t2v-plus",
                   "--prompt", c["prompt"], "--size", size]
        cmd += ["--negative", c["negativo"], "--out", c["output"]]
        if c.get("seed") is not None:
            cmd += ["--seed", str(c["seed"])]
        note = "API: 5 s fixos por clipe; confira tamanhos aceitos na doc da sua regiao."
        return shlex.join(cmd), note
    if backend == "comfyui":
        cmd = ["python3", "scripts/comfy_queue.py", "--workflow", "<seu_workflow_api.json>",
               "--set", f"<NO_POSITIVO>.text={c['prompt']}",
               "--set", f"<NO_NEGATIVO>.text={c['negativo']}",
               "--out", c["output"]]
        if c.get("seed") is not None:
            cmd += ["--seed", str(c["seed"])]
        note = (f"template: {c['comfy_template']}; length={c['frame_num']}; "
                "descubra os IDs com --list")
        return shlex.join(cmd), note
    raise ValueError(backend)


def missing_inputs(clip, base_dir):
    """Fotos de entrada que ainda nao existem (o quadro do continua_de e gerado depois)."""
    if base_dir is None:
        return []
    out = []
    for key in ("imagem", "imagem_final"):
        v = clip.get(key)
        if v and not v.startswith(("http://", "https://")):
            p = Path(v).expanduser()
            if not (p if p.is_absolute() else base_dir / p).exists():
                out.append(f"{key} '{v}' ainda nao existe (relativo ao roteiro): "
                           "providenciar a foto real antes de gerar este clipe.")
    return out


def build(plan_src: dict, backend: str, outdir: Path, base_dir: Path | None = None):
    style = plan_src.get("estilo", {})
    default_model = plan_src.get("modelo", "A14B")
    fmt = plan_src.get("formato", "16:9")
    neg_extra = plan_src.get("negativo_extra", "")
    clips_out, errors = [], []
    known_ids = set()
    for i, clip in enumerate(plan_src["clips"], 1):
        cid = clip.get("id", f"c{i:02d}")
        task = task_for(clip, default_model)
        fam = family(task if task != "flf2v" else "i2v-A14B")
        size = clip.get("size") or SIZES.get((fmt, fam)) or SIZES[(fmt.split("-")[0], fam)]
        fps = S.TASKS["i2v-A14B" if task == "flf2v" else task]["fps"]
        frames = S.frames_for_duration(float(clip.get("duracao", 5)), fps)
        prompt, bad, is_i2v = compose_prompt(clip, style, task)
        image = clip.get("imagem")
        if clip.get("continua_de"):
            prev = clip["continua_de"]
            if prev not in known_ids:
                errors.append(f"{cid}: continua_de '{prev}' nao vem antes")
            if not image:
                image = str(outdir / "clipes" / f"{prev}_ultimo_quadro.png")
        if task != "flf2v":
            errors += [f"{cid}: {e}" for e in S.validate(task, size, frames, image)]
        elif not (image and clip.get("imagem_final")):
            errors.append(f"{cid}: flf2v precisa de 'imagem' (ou 'continua_de') e 'imagem_final'")
        neg = S.NEG_PROMPT_EN + (", " + clip["negativo_extra"] if clip.get("negativo_extra") else "") \
            + (", " + neg_extra if neg_extra else "")
        c = {
            "id": cid, "task": task, "size": size, "fps": fps, "frame_num": frames,
            "duracao_real_s": round(S.duration_for_frames(frames, fps), 2),
            "prompt": prompt, "negativo": neg, "imagem": image,
            "imagem_final": clip.get("imagem_final"),
            "seed": clip.get("seed", plan_src.get("seed")),
            "transicao": clip.get("transicao", ""),
            "output": str(outdir / "clipes" / f"{cid}.mp4"),
            "comfy_template": {"t2v-A14B": "video_wan2_2_14B_t2v",
                               "i2v-A14B": "video_wan2_2_14B_i2v",
                               "ti2v-5B": "video_wan2_2_5B_ti2v",
                               "flf2v": "video_wan2_2_14B_flf2v"}[task],
            "avisos": lint(clip, prompt, bad, is_i2v) + missing_inputs(clip, base_dir),
        }
        cmd, note = command_for(backend, c, outdir)
        c["comando"], c["nota_backend"] = cmd, note
        clips_out.append(c)
        known_ids.add(cid)
    total = round(sum(c["duracao_real_s"] for c in clips_out), 2)
    return {"projeto": plan_src.get("projeto", ""), "objetivo": plan_src.get("objetivo", ""),
            "backend": backend, "formato": fmt, "estilo": style,
            "duracao_total_bruta_s": total, "clips": clips_out}, errors


def to_markdown(plan, errors):
    L = [f"# Plano Wan 2.2: {plan['projeto']}", "",
         f"- Objetivo: {plan['objetivo']}", f"- Backend: `{plan['backend']}`",
         f"- Formato: {plan['formato']}",
         f"- Duracao bruta somada: {plan['duracao_total_bruta_s']} s "
         "(antes de cortar na edicao)", ""]
    if errors:
        L += ["## ERROS (corrigir antes de gerar)", ""] + [f"- {e}" for e in errors] + [""]
    for c in plan["clips"]:
        L += [f"## {c['id']} · {c['task']} · {c['size']} · {c['frame_num']} quadros "
              f"@ {c['fps']} fps (~{c['duracao_real_s']} s)", ""]
        if c["imagem"]:
            L.append(f"- Imagem de entrada: `{c['imagem']}`")
        if c["transicao"]:
            L.append(f"- Transicao pro proximo: {c['transicao']}")
        if c["seed"] is not None:
            L.append(f"- Seed: {c['seed']}")
        L += ["", "**Prompt**", "", "```text", c["prompt"], "```", ""]
        if c["avisos"]:
            L += ["**Avisos do linter**", ""] + [f"- {w}" for w in c["avisos"]] + [""]
        if c["comando"]:
            L += ["**Comando**", "", "```bash", c["comando"], "```", ""]
        if c["nota_backend"]:
            L += [f"> {c['nota_backend']}", ""]
    L += ["## Depois de gerar", "",
          "```bash",
          "python3 scripts/wan_qa.py <clipe.mp4> --sheet --last-frame   # QA + quadro final",
          "```", ""]
    return "\n".join(L)


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("roteiro")
    ap.add_argument("--backend", choices=["local", "comfyui", "api"])
    ap.add_argument("--out", required=True, help="prefixo/pasta, ex. plano/automotivo")
    a = ap.parse_args()
    src = json.loads(Path(a.roteiro).read_text())
    backend = a.backend or src.get("backend", "comfyui")
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    plan, errors = build(src, backend, out, Path(a.roteiro).resolve().parent)
    (out / "plano.json").write_text(json.dumps(plan, ensure_ascii=False, indent=2))
    (out / "plano.md").write_text(to_markdown(plan, errors))
    nwarn = sum(len(c["avisos"]) for c in plan["clips"])
    print(f"{len(plan['clips'])} clipes, {plan['duracao_total_bruta_s']} s brutos, "
          f"{nwarn} aviso(s), {len(errors)} erro(s) -> {out}/plano.md")
    for e in errors:
        print("ERRO:", e, file=sys.stderr)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
