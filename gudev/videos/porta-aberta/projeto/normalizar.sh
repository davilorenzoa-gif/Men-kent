#!/usr/bin/env bash
# audio_bruto.wav → audio.wav a −14 LUFS, pico real ≤ −1,5 dBTP (limitador + loudnorm em 2 passadas, linear)
set -euo pipefail; cd "$(dirname "$0")"
IN=${1:-audio_bruto.wav}; OUT=${2:-audio.wav}
ffmpeg -v error -y -i "$IN" -af "alimiter=limit=0.7:attack=2:release=60:level=false" -ar 48000 -c:a pcm_f32le lim.wav
J=$(ffmpeg -hide_banner -i lim.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$J" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i lim.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true" -ar 48000 "$OUT"
rm lim.wav
ffmpeg -hide_banner -i "$OUT" -af loudnorm=print_format=json -f null - 2>&1 | grep -E '"input_(i|tp)"'
