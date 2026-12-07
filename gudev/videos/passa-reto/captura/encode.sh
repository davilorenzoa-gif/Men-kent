#!/bin/bash
# quadros/<nome>/*.jpg → ../film/assets/sites/<nome>.mp4 (1080×1920, 30 q/s, sem áudio)
cd "$(dirname "$0")"
for d in quadros/*/; do n=$(basename $d)
  ffmpeg -v error -y -framerate 30 -i $d/%03d.jpg -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -movflags +faststart -an ../film/assets/sites/$n.mp4
done
