#!/usr/bin/env bash
# Junta os quadros (60 q/s → 30 q/s misturando de 2 em 2 = desfoque de movimento) + áudio normalizado.
# Uso: bash juntar.sh 1080x1920 ../gudev-cidade-invisivel.mp4
set -euo pipefail
cd "$(dirname "$0")"
TAG=$1; OUT=$2; A=${3:-audio.wav}
ffmpeg -y -v error -stats -framerate 60 -i ${FR:-fr$TAG}/%05d.jpg -i "$A" -filter_complex \
 "[0:v]tmix=frames=2:weights='1 1',fps=30,format=yuv420p[v]" \
 -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 19 -maxrate 8M -bufsize 16M -profile:v high -level 4.2 \
 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$OUT"
