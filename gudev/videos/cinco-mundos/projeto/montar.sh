#!/bin/bash
# montar.sh <quadros_png> <pasta_som> · gera as duas versões (com música: fora do git)
F=$1; M=$2; cd "$(dirname "$0")"; C="-c:v libx264 -preset medium -crf 21 -maxrate 9M -bufsize 14M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart -c:a aac -b:a 256k -shortest"
VF="scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int"
ffmpeg -v error -y -framerate 24 -i $F/%04d.png -i $M/mix.wav -vf "$VF" $C ../gudev-cinco-mundos-com-musica.mp4
ffmpeg -v error -y -i ../gudev-cinco-mundos-com-musica.mp4 -i $M/efeitos.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ../gudev-cinco-mundos.mp4
