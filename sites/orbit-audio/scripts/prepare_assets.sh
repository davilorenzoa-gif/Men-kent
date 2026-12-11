#!/usr/bin/env bash
# Refaz public/assets a partir de fontes/ (vídeos originais do Google Flow).
# Uso (de dentro de sites/orbit-audio): bash scripts/prepare_assets.sh
set -e
A=public/assets; mkdir -p $A
for n in hero-rotunda logo-reveal macro ambient; do
  src=fontes/flow-$n.mp4
  ffmpeg -v error -y -i $src -an -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart $A/$n.mp4
  ffmpeg -v error -y -i $src -an -vf scale=640:-2 -c:v libx264 -preset slow -crf 31 -pix_fmt yuv420p -movflags +faststart $A/$n-m.mp4
  ffmpeg -v error -y -ss 0.2 -i $src -frames:v 1 -c:v libwebp -quality 72 $A/$n-poster.webp
done
# Stills do vídeo macro (materiais)
i=0; for t in 0.6 2.4 4.6 6.6 9.2; do i=$((i+1)); ffmpeg -v error -y -ss $t -i fontes/flow-macro.mp4 -frames:v 1 -c:v libwebp -quality 74 $A/detail-$i.webp; done
# Stills do logo-reveal (close do logo)
ffmpeg -v error -y -ss 0.5 -i fontes/flow-logo-reveal.mp4 -frames:v 1 -c:v libwebp -quality 74 $A/logo-close.webp
ls -la $A
