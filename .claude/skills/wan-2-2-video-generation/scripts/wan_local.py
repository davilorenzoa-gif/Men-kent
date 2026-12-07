#!/usr/bin/env python3
"""Monta (e opcionalmente roda) o comando do generate.py OFICIAL da Wan 2.2.

Nao reimplementa o modelo: so valida os argumentos contra as configs oficiais
(wan_specs.py) e chama o generate.py do repo Wan-Video/Wan2.2 que voce clonou.

Exemplos:
  # so mostra o comando (padrao, roda em qualquer maquina)
  python3 wan_local.py --task ti2v-5B --size 1280*704 \
      --ckpt-dir ~/models/Wan2.2-TI2V-5B --prompt "..." --seconds 5

  # roda de verdade (precisa de GPU NVIDIA, repo clonado e pesos baixados)
  python3 wan_local.py ... --repo ~/Wan2.2 --run

  # varios clipes de um plano (saida do wan_plan.py). --models-dir e a pasta que
  # tem Wan2.2-T2V-A14B/, Wan2.2-I2V-A14B/... (nomes do README oficial): cada
  # clipe pega os pesos da sua task (T2V e I2V sao modelos diferentes)
  python3 wan_local.py --from-plan plano.json --repo ~/Wan2.2 --models-dir ~/modelos
"""

from __future__ import annotations

import argparse
import json
import os
import shlex
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wan_specs as S  # noqa: E402

# Perfis de memoria, todos tirados do README oficial.
MEMORY_PROFILES = {
    # 1 GPU com 80 GB (A14B) ou 24 GB (5B): o que o README usa no single-GPU
    "single": {"A14B": ["--offload_model", "True", "--convert_model_dtype"],
               "5B": ["--offload_model", "True", "--convert_model_dtype", "--t5_cpu"]},
    # 1 GPU com folga (>=80 GB no 5B): README manda tirar os 3 flags
    "fast": {"A14B": [], "5B": []},
    # OOM: README sugere somar --t5_cpu
    "lowvram": {"A14B": ["--offload_model", "True", "--convert_model_dtype", "--t5_cpu"],
                "5B": ["--offload_model", "True", "--convert_model_dtype", "--t5_cpu"]},
}


def family(task: str) -> str:
    return "5B" if task == "ti2v-5B" else "A14B"


def build_command(task, size, ckpt_dir, prompt=None, image=None, audio=None,
                  frame_num=None, seed=None, steps=None, guide=None, shift=None,
                  solver=None, save_file=None, profile="single", gpus=1,
                  prompt_extend=None, extend_lang="en"):
    errs = S.validate(task, size, frame_num, image)
    if errs:
        raise ValueError("; ".join(errs))
    if gpus > 1:
        cmd = ["torchrun", f"--nproc_per_node={gpus}", "generate.py"]
    else:
        cmd = ["python", "generate.py"]
    cmd += ["--task", task, "--size", size, "--ckpt_dir", str(ckpt_dir)]
    if gpus > 1:
        cmd += ["--dit_fsdp", "--t5_fsdp", "--ulysses_size", str(gpus)]
    else:
        cmd += MEMORY_PROFILES[profile][family(task)]
    if prompt is not None:
        cmd += ["--prompt", prompt]
    if image:
        cmd += ["--image", str(image)]
    if audio:
        cmd += ["--audio", str(audio)]
    if frame_num:
        cmd += ["--frame_num", str(frame_num)]
    if seed is not None:
        cmd += ["--base_seed", str(seed)]
    if steps:
        cmd += ["--sample_steps", str(steps)]
    if guide is not None:
        cmd += ["--sample_guide_scale", str(guide)]
    if shift is not None:
        cmd += ["--sample_shift", str(shift)]
    if solver:
        cmd += ["--sample_solver", solver]
    if prompt_extend:
        cmd += ["--use_prompt_extend", "--prompt_extend_method", prompt_extend,
                "--prompt_extend_target_lang", extend_lang]
    if save_file:
        cmd += ["--save_file", str(save_file)]
    return cmd


def ckpt_for(task, ckpt_dir=None, models_dir=None):
    """--models-dir/<nome do repo oficial>, ou --ckpt-dir se for uma task so."""
    if models_dir:
        repo = S.TASKS.get(task, {}).get("hf_repo")
        if repo:
            return Path(models_dir) / repo.split("/")[1]
    return Path(ckpt_dir) if ckpt_dir else Path(models_dir or ".")


def preflight(repo: Path, ckpt_dir: Path) -> list[str]:
    problems = []
    if not (repo / "generate.py").exists():
        problems.append(f"{repo}/generate.py nao existe (git clone "
                        "https://github.com/Wan-Video/Wan2.2.git)")
    if not ckpt_dir.exists():
        problems.append(f"pesos nao encontrados em {ckpt_dir} "
                        "(huggingface-cli download Wan-AI/... --local-dir ...)")
    if shutil.which("nvidia-smi") is None:
        problems.append("nvidia-smi nao encontrado: sem GPU NVIDIA visivel. "
                        "A Wan 2.2 oficial roda em CUDA.")
    try:
        import torch  # noqa: F401
    except Exception:
        problems.append("torch nao instalado neste Python (pip install -r requirements.txt)")
    return problems


def main():
    ap = argparse.ArgumentParser(description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--task", choices=list(S.TASKS))
    ap.add_argument("--size")
    ap.add_argument("--ckpt-dir", help="pesos de UMA task (ex. ~/Wan2.2-TI2V-5B)")
    ap.add_argument("--models-dir",
                    help="pasta com Wan2.2-T2V-A14B/, Wan2.2-I2V-A14B/, Wan2.2-TI2V-5B/...: "
                         "escolhe os pesos certos por clipe (use com --from-plan)")
    ap.add_argument("--prompt")
    ap.add_argument("--image")
    ap.add_argument("--audio")
    ap.add_argument("--seconds", type=float,
                    help="duracao desejada; vira --frame_num 4n+1 no fps do modelo")
    ap.add_argument("--frame-num", type=int)
    ap.add_argument("--seed", type=int)
    ap.add_argument("--steps", type=int)
    ap.add_argument("--guide", type=float)
    ap.add_argument("--shift", type=float)
    ap.add_argument("--solver", choices=["unipc", "dpm++"])
    ap.add_argument("--profile", choices=list(MEMORY_PROFILES), default="single")
    ap.add_argument("--gpus", type=int, default=1)
    ap.add_argument("--prompt-extend", choices=["local_qwen", "dashscope"])
    ap.add_argument("--extend-lang", choices=["zh", "en"], default="en")
    ap.add_argument("--save-file")
    ap.add_argument("--from-plan", help="plano JSON gerado por wan_plan.py")
    ap.add_argument("--repo", default=".", help="pasta do clone Wan-Video/Wan2.2")
    ap.add_argument("--run", action="store_true", help="executa de verdade")
    a = ap.parse_args()

    jobs = []
    if a.from_plan:
        plan = json.loads(Path(a.from_plan).read_text())
        for c in plan["clips"]:
            jobs.append(dict(task=c["task"], size=c["size"], prompt=c["prompt"],
                             image=c.get("imagem"), frame_num=c["frame_num"],
                             seed=c.get("seed"), save_file=c["output"]))
    else:
        if not (a.task and a.size):
            ap.error("--task e --size sao obrigatorios sem --from-plan")
        fn = a.frame_num
        if a.seconds and not fn:
            fn = S.frames_for_duration(a.seconds, S.TASKS[a.task]["fps"])
        jobs.append(dict(task=a.task, size=a.size, prompt=a.prompt, image=a.image,
                         frame_num=fn, seed=a.seed, save_file=a.save_file))

    if not (a.ckpt_dir or a.models_dir):
        ap.error("informe --ckpt-dir ou --models-dir")
    for j in jobs:
        j["ckpt"] = ckpt_for(j["task"], a.ckpt_dir, a.models_dir)

    cmds = []
    for j in jobs:
        try:
            cmds.append(build_command(
                j["task"], j["size"], j["ckpt"], prompt=j["prompt"], image=j["image"],
                audio=a.audio, frame_num=j["frame_num"], seed=j["seed"], steps=a.steps,
                guide=a.guide, shift=a.shift, solver=a.solver, save_file=j["save_file"],
                profile=a.profile, gpus=a.gpus, prompt_extend=a.prompt_extend,
                extend_lang=a.extend_lang))
        except ValueError as e:
            print(f"ERRO: {e}", file=sys.stderr)
            sys.exit(2)

    for c in cmds:
        print(shlex.join(c))

    if not a.run:
        print("\n# Modo seco: nada foi gerado. Use --run numa maquina com GPU.",
              file=sys.stderr)
        return
    problems = []
    for ck in sorted({str(j["ckpt"]) for j in jobs}):
        problems += preflight(Path(a.repo).expanduser(), Path(ck).expanduser())
    problems = list(dict.fromkeys(problems))
    for j in jobs:
        if j["image"] and not Path(j["image"]).expanduser().exists():
            problems.append(f"imagem de entrada nao existe: {j['image']} (gere o "
                            "quadro anterior com wan_qa.py --last-frame ou ponha a foto)")
    if problems:
        print("Nao da pra rodar aqui:\n- " + "\n- ".join(problems), file=sys.stderr)
        sys.exit(3)
    for c in cmds:
        print(f"\n>>> {shlex.join(c)}", flush=True)
        r = subprocess.run(c, cwd=Path(a.repo).expanduser(), env=os.environ.copy())
        if r.returncode != 0:
            sys.exit(r.returncode)


if __name__ == "__main__":
    main()
