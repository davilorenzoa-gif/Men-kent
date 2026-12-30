#!/bin/bash
# Refaz o filme: ./render.sh [largura altura]   (padrao 1080 1920, ~5 min em 4 nucleos). Precisa de clang++ e ffmpeg.
# Previa de um quadro: ./render 540 960 60 | ffmpeg -f rawvideo -pix_fmt rgb24 -s 540x960 -i - p.png
set -e; cd "$(dirname "$0")"; W=${1:-1080}; H=${2:-1920}; export W H; mkdir -p q
clang++ -std=c++20 -O3 -fno-math-errno -ffp-contract=fast main.cpp -o render
seq 0 191 | xargs -P4 -I{} sh -c './render $W $H {} | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s ${W}x$H -i - q/$(printf %04d {}).png'
# Som: baixar os ids de sons/sons.json pra sons/, depois mixar.py mapa.json trilha.wav (skill real-world-sound-design)
ffmpeg -v error -y -framerate 24 -i q/%04d.png $([ -f trilha.wav ] && echo -i trilha.wav -c:a aac -b:a 192k -shortest) -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset slow -crf 17 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart liga.mp4
