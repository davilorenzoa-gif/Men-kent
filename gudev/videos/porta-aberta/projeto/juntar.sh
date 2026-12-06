#!/usr/bin/env bash
# Junta os quadros (24 q/s; o desfoque de movimento já vem do render, obturador de 180°) + áudio normalizado.
# Uso: bash juntar.sh <pasta_dos_quadros> <saida.mp4> [audio.wav]
set -euo pipefail
cd "$(dirname "$0")"
FR=$1; OUT=$2; A=${3:-audio.wav}
ffmpeg -y -v error -stats -framerate 24 -i "$FR/%05d.jpg" -i "$A" -vf "format=yuv420p" \
 -map 0:v -map 1:a -c:v libx264 -preset slow -crf 18 -tune film -maxrate 12.5M -bufsize 25M -profile:v high -level 4.2 \
 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart -shortest "$OUT"
