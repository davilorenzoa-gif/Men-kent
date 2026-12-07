#!/usr/bin/env python3
"""Especificacoes oficiais da Wan 2.2, numa fonte so.

Tudo aqui foi copiado do repositorio oficial (github.com/Wan-Video/Wan2.2,
branch main, lido em 07/12/2026): wan/configs/__init__.py, shared_config.py,
wan_t2v_A14B.py, wan_i2v_A14B.py, wan_ti2v_5B.py, wan_s2v_14B.py,
wan_animate_14B.py e generate.py. Se o repo mudar, atualize aqui e rode
`python3 scripts/selftest.py`.

Os outros scripts da skill importam este modulo. Nao tem dependencia externa.
"""

from __future__ import annotations

import math

SOURCE = "github.com/Wan-Video/Wan2.2 @ main (lido em 2026-12-07)"

# SUPPORTED_SIZES de wan/configs/__init__.py (largura*altura).
SUPPORTED_SIZES = {
    "t2v-A14B": ("720*1280", "1280*720", "480*832", "832*480"),
    "i2v-A14B": ("720*1280", "1280*720", "480*832", "832*480"),
    "ti2v-5B": ("704*1280", "1280*704"),
    "s2v-14B": ("720*1280", "1280*720", "480*832", "832*480", "1024*704",
                "704*1024", "704*1280", "1280*704"),
    "animate-14B": ("720*1280", "1280*720"),
}

# Padroes de cada config (sample_steps, sample_shift, sample_guide_scale,
# sample_fps, frame_num). guide_scale do A14B e (low_noise, high_noise).
TASKS = {
    "t2v-A14B": {
        "descricao": "Texto -> video. MoE 27B (14B ativos), 480P e 720P.",
        "hf_repo": "Wan-AI/Wan2.2-T2V-A14B",
        "diffusers_repo": "Wan-AI/Wan2.2-T2V-A14B-Diffusers",
        "entrada": ["prompt"],
        "steps": 40, "shift": 12.0, "guide_scale": (3.0, 4.0),
        "boundary": 0.875, "fps": 16, "frame_num": 81,
        "vram_1gpu": "80 GB (README: com --offload_model True --convert_model_dtype)",
    },
    "i2v-A14B": {
        "descricao": "Imagem -> video. MoE 27B (14B ativos), 480P e 720P. "
                     "--size e a AREA; a proporcao segue a imagem.",
        "hf_repo": "Wan-AI/Wan2.2-I2V-A14B",
        "diffusers_repo": "Wan-AI/Wan2.2-I2V-A14B-Diffusers",
        "entrada": ["image", "prompt (opcional com prompt extend)"],
        "steps": 40, "shift": 5.0, "guide_scale": (3.5, 3.5),
        "boundary": 0.900, "fps": 16, "frame_num": 81,
        "vram_1gpu": "80 GB (README: com --offload_model True --convert_model_dtype)",
    },
    "ti2v-5B": {
        "descricao": "Texto OU imagem -> video, 5B denso + Wan2.2-VAE (16x16x4). "
                     "720P = 1280*704 ou 704*1280, 24 fps.",
        "hf_repo": "Wan-AI/Wan2.2-TI2V-5B",
        "diffusers_repo": "Wan-AI/Wan2.2-TI2V-5B-Diffusers",
        "entrada": ["prompt", "image (opcional)"],
        "steps": 50, "shift": 5.0, "guide_scale": 5.0,
        "boundary": None, "fps": 24, "frame_num": 121,
        "vram_1gpu": "24 GB, ex. RTX 4090 (README: com --offload_model True "
                     "--convert_model_dtype --t5_cpu)",
    },
    "s2v-14B": {
        "descricao": "Audio + imagem de referencia (+ prompt, + pose opcional) -> "
                     "video falando/cantando. Duracao segue o audio.",
        "hf_repo": "Wan-AI/Wan2.2-S2V-14B",
        "diffusers_repo": None,
        "entrada": ["image", "audio (wav/mp3) ou --enable_tts", "prompt",
                    "pose_video (opcional)"],
        "steps": 40, "shift": 3.0, "guide_scale": 4.5,
        "boundary": None, "fps": 16, "frame_num": 81,
        "vram_1gpu": "80 GB (README)",
    },
    "animate-14B": {
        "descricao": "Animacao/substituicao de personagem: video de referencia + "
                     "imagem do personagem, com pre-processamento obrigatorio.",
        "hf_repo": "Wan-AI/Wan2.2-Animate-14B",
        "diffusers_repo": "Wan-AI/Wan2.2-Animate-14B-Diffusers",
        "entrada": ["src_root_path (saida do preprocess_data.py)"],
        "steps": 20, "shift": 5.0, "guide_scale": 1.0,
        "boundary": None, "fps": 30, "frame_num": 77,
        "vram_1gpu": "nao informado no README",
    },
}

# Negativo padrao oficial (shared_config.sample_neg_prompt), usado quando
# nenhum negativo e passado. O generate.py oficial NAO tem flag de negativo.
NEG_PROMPT_ZH = (
    "色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，"
    "低质量，JPEG压缩残留，丑陋的，残缺的，多余的手指，画得不好的手部，画得不好的脸部，畸形的，"
    "毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，背景人很多，倒着走"
)
# Traducao usada no exemplo oficial do Diffusers (pipeline_wan.py).
NEG_PROMPT_EN = (
    "Bright tones, overexposed, static, blurred details, subtitles, style, works, "
    "paintings, images, static, overall gray, worst quality, low quality, JPEG "
    "compression residue, ugly, incomplete, extra fingers, poorly drawn hands, "
    "poorly drawn faces, deformed, disfigured, misshapen limbs, fused fingers, "
    "still picture, messy background, three legs, many people in the background, "
    "walking backwards"
)

# Defaults dos templates oficiais do ComfyUI (Comfy-Org/workflow_templates).
COMFY_TEMPLATES = {
    "video_wan2_2_5B_ti2v": {
        "modelos": ["diffusion_models/wan2.2_ti2v_5B_fp16.safetensors",
                    "text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                    "vae/wan2.2_vae.safetensors"],
        "latente": "Wan22ImageToVideoLatent 1280x704, length 121",
        "sampler": "KSampler 20 passos, cfg 5, uni_pc/simple, shift 8 (ModelSamplingSD3)",
        "fps": 24,
    },
    "video_wan2_2_14B_t2v": {
        "modelos": ["diffusion_models/wan2.2_t2v_high_noise_14B_fp8_scaled.safetensors",
                    "diffusion_models/wan2.2_t2v_low_noise_14B_fp8_scaled.safetensors",
                    "text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                    "vae/wan_2.1_vae.safetensors"],
        "latente": "EmptyHunyuanLatentVideo 640x640, length 81",
        "sampler": "2x KSamplerAdvanced (high 0->10, low 10->fim), 20 passos, cfg 3.5, "
                   "euler/simple, shift 5. Com LoRA LightX2V 4 passos: 4 passos, "
                   "troca no 2, cfg 1",
        "fps": 16,
    },
    "video_wan2_2_14B_i2v": {
        "modelos": ["diffusion_models/wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors",
                    "diffusion_models/wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors",
                    "text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors",
                    "vae/wan_2.1_vae.safetensors"],
        "latente": "WanImageToVideo 640x640, length 81",
        "sampler": "igual ao T2V 14B (20 passos, troca no 10, cfg 3.5, shift 5; "
                   "LightX2V: 4/2/cfg 1)",
        "fps": 16,
    },
    "video_wan2_2_14B_flf2v": {
        "modelos": "os mesmos do I2V 14B",
        "latente": "WanFirstLastFrameToVideo 640x640, length 81",
        "sampler": "2x KSamplerAdvanced 20 passos, troca no 10, cfg 4, euler/simple, shift 8",
        "fps": 16,
    },
}


def parse_size(size: str) -> tuple[int, int]:
    w, h = size.split("*")
    return int(w), int(h)


def is_valid_frame_num(n: int) -> bool:
    """generate.py: 'The number should be 4n+1'."""
    return n >= 5 and (n - 1) % 4 == 0


def frames_for_duration(seconds: float, fps: int) -> int:
    """Menor 4n+1 que cobre `seconds` no fps do modelo."""
    raw = seconds * fps
    n = math.ceil((raw - 1) / 4)
    return max(5, 4 * n + 1)


def duration_for_frames(frames: int, fps: int) -> float:
    return frames / fps


def validate(task: str, size: str, frame_num: int | None = None,
             image: str | None = None) -> list[str]:
    """Erros que o generate.py oficial daria (ou que o resultado daria)."""
    errs = []
    if task not in TASKS:
        return [f"task '{task}' nao existe. Opcoes: {', '.join(TASKS)}"]
    if "s2v" not in task and size not in SUPPORTED_SIZES[task]:
        errs.append(f"size '{size}' nao suportado em {task}. "
                    f"Suportados: {', '.join(SUPPORTED_SIZES[task])}")
    if frame_num is not None and not is_valid_frame_num(frame_num):
        errs.append(f"frame_num {frame_num} invalido: precisa ser 4n+1 "
                    f"(ex. 49, 81, 121)")
    if task == "i2v-A14B" and not image:
        errs.append("i2v-A14B exige --image")
    if task == "s2v-14B" and not image:
        errs.append("s2v-14B exige imagem de referencia")
    return errs


if __name__ == "__main__":
    import json
    print(json.dumps({"source": SOURCE, "tasks": TASKS,
                      "sizes": SUPPORTED_SIZES}, indent=2, ensure_ascii=False))
