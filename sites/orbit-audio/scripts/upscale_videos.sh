#!/usr/bin/env bash
# Amplia os vídeos do Flow (1024x576) para 1920x1080 com Real-ESRGAN (gudev/ferramentas/nitidez_ia.py).
# Uso: bash scripts/upscale_videos.sh <modelo.onnx> <pasta_temp>   (~4,5 s por quadro em 4 núcleos)
set -e
M=$1; T=$2; ROOT=$(cd "$(dirname "$0")/.." && pwd); TOOL=$ROOT/../../gudev/ferramentas/nitidez_ia.py
for n in hero-rotunda logo-reveal ambient macro; do
  [ -f $ROOT/public/assets/$n-hd.mp4 ] && continue
  rm -rf $T/$n; mkdir -p $T/$n/in $T/$n/out
  fps=$(ffprobe -v error -select_streams v -show_entries stream=r_frame_rate -of csv=p=0 $ROOT/fontes/flow-$n.mp4)
  ffmpeg -v error -y -i $ROOT/fontes/flow-$n.mp4 $T/$n/in/f%04d.png
  python3 $TOOL quadros $M $T/$n/in $T/$n/out 1920 > /dev/null
  ffmpeg -v error -y -framerate $fps -i $T/$n/out/f%04d.jpg -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -movflags +faststart $ROOT/public/assets/$n-hd.mp4
  echo "pronto $n"
done
