#!/usr/bin/env bash
# ./renderizar.sh  -> fr/ em 60 q/s (4 processos) e os 2 MP4 a 60 q/s (sem misturar quadros: 2 amostras davam imagem dupla). "junta" = só remonta
set -e; cd "$(dirname "$0")"; [ "$1" = junta ] || rm -rf fr; N=2652
[ "$1" = junta ] || for k in 0 1 2 3; do OUT=fr node render.js seq $((k*N/4)) $(((k+1)*N/4)) 60 & done; wait
ls fr | wc -l
ffmpeg -v error -y -framerate 60 -i fr/%05d.jpg -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -preset medium -crf 18 -color_range tv -color_primaries bt709 -color_trc bt709 -colorspace bt709 saida/mudo.mp4
som(){ ffmpeg -v error -y -i saida/mudo.mp4 -i saida/$1.wav -map 0:v -map 1:a -c:v copy -af "$3" -ar 48000 -c:a aac -b:a 256k -shortest -movflags +faststart "$2"; }
som mix ../gudev-cinco-motivos-com-musica.mp4 "volume=-2.6dB"
som efeitos ../gudev-cinco-motivos.mp4 "volume=0dB"
