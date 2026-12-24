#!/bin/bash
# montar.sh <quadros_png> <pasta_som> : gera a versão com música (fora do git) e a só com efeitos
F=$1;M=$2;cd "$(dirname "$0")";N=gudev-acorda-la-em-cima
ffmpeg -v error -y -framerate 24 -i $F/%04d.png -i $M/mix.wav -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int" -c:v libx264 -preset medium -crf 20 -maxrate 11M -bufsize 16M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart -af loudnorm=I=-14:TP=-1.2:LRA=9 -ar 48000 -c:a aac -b:a 256k -shortest ../$N-com-musica.mp4
ffmpeg -v error -y -i ../$N-com-musica.mp4 -i $M/efeitos.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../$N.mp4
