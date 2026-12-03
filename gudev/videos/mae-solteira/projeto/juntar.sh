#!/usr/bin/env bash
# Junta os quadros (60 q/s → 30 q/s misturando de 2 em 2 = desfoque de movimento) + grão leve + a faixa original (só cortada no fim, antes da vinheta do TikTok).
# Uso: bash juntar.sh ../gudev-mae-solteira.mp4
set -euo pipefail
cd "$(dirname "$0")"
OUT=$1; DUR=41.98
ffmpeg -y -v error -stats -framerate 60 -i fr1080x1920/%05d.jpg -i assets/musica-referencia.m4a -filter_complex \
 "[0:v]tmix=frames=2:weights='1 1',fps=30,noise=alls=3:allf=t,format=yuv420p[v];[1:a]atrim=0:$DUR,afade=t=out:st=$(echo "$DUR-0.02"|bc):d=0.02[a]" \
 -map "[v]" -map "[a]" -t $DUR -c:v libx264 -preset slow -crf 18 -maxrate 12M -bufsize 24M -profile:v high -level 4.2 \
 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart "$OUT"
