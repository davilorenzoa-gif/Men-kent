#!/usr/bin/env bash
# Junta os quadros (60 q/s → 30 q/s misturando de 2 em 2 = desfoque de movimento) + grão leve + áudio.
# Uso: bash juntar.sh 1080x1920 ../gudev-beyond-digital-3-vertical.mp4
#      bash juntar.sh 1920x1080 ../gudev-beyond-digital-3-horizontal.mp4
set -euo pipefail
cd "$(dirname "$0")"
TAG=$1; OUT=$2
ffmpeg -y -v error -stats -framerate 60 -i fr$TAG/%05d.jpg -i audio.wav -filter_complex \
 "[0:v]tmix=frames=2:weights='1 1',fps=30,noise=alls=3:allf=t,format=yuv420p[v]" \
 -map "[v]" -map 1:a -c:v libx264 -preset slow -crf 19 -maxrate 11M -bufsize 22M -profile:v high -level 4.2 \
 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$OUT"
