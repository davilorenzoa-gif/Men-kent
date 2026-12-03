#!/usr/bin/env bash
# Junta os quadros (60 q/s → 30 q/s misturando de 2 em 2 = desfoque de movimento) + grão leve + a faixa original
# (só cortada em 41,98 s, antes da vinheta do TikTok; depois 0,82 s de silêncio com o CTA parado na tela).
# Uso: bash juntar.sh ../gudev-mae-solteira-2.mp4            (final "Chama no WhatsApp")
#      bash juntar.sh ../gudev-mae-solteira-2-bio.mp4 bio     (final dos quadros em fr_bio/, a partir de 39 s)
set -euo pipefail
cd "$(dirname "$0")"
OUT=$1; VAR=${2:-}; FIM=42.8; MUS=41.98; SRC=fr1080x1920
if [ -n "$VAR" ]; then
  SRC=$(mktemp -d); for f in fr1080x1920/*.jpg; do ln -s "$PWD/$f" "$SRC/"; done
  for f in fr_$VAR/*.jpg; do ln -sf "$PWD/$f" "$SRC/"; done
fi
ffmpeg -y -v error -stats -framerate 60 -i $SRC/%05d.jpg -i assets/musica-referencia.m4a -filter_complex \
 "[0:v]tmix=frames=2:weights='1 1',fps=30,noise=alls=3:allf=t,format=yuv420p[v];[1:a]atrim=0:$MUS,afade=t=out:st=$(echo "$MUS-0.02"|bc):d=0.02,apad=whole_dur=$FIM[a]" \
 -map "[v]" -map "[a]" -t $FIM -c:v libx264 -preset slow -crf 19 -maxrate 12M -bufsize 24M -profile:v high -level 4.2 \
 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart "$OUT"
