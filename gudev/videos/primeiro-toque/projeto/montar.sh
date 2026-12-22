#!/bin/bash
# montar.sh <pasta_exr> <pasta_som> <temp>  -> 4K master + 1080p pra celular
S=$1; A=$2; T=$3; cd "$(dirname "$0")"; mkdir -p $T; rm -f $T/p*.mp4
i=0; for a in 0 244 488 732; do python3 pos.py $S $T/p$i.mp4 $a $((a+243)) & i=$((i+1)); done; wait
for i in 0 1 2 3; do echo "file 'p$i.mp4'"; done > $T/l.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -i $A/mix.wav -c:v libx265 -preset fast -crf 23 -tag:v hvc1 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart ../gudev-primeiro-toque-4k.mp4
ffmpeg -v error -y -f concat -safe 0 -i $T/l.txt -i $A/mix.wav -vf scale=1920:1080:flags=lanczos -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -shortest -movflags +faststart ../gudev-primeiro-toque-1080.mp4
for n in musica efeitos; do ffmpeg -v error -y -i $A/$n.wav -c:a aac -b:a 224k ../gudev-primeiro-toque-$n.m4a; done
