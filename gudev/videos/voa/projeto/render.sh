#!/bin/bash
# render.sh <pasta_exr> : todos os planos em 720x1280, 2 processos; continua de onde parou
cd "$(dirname "$0")"
for k in ${PLANOS:-S4 S5 S7 S9 S6 S1 S2 S3 S8};do for q in 0 1;do blender -b -P cenas.py -- $k $1 720 1280 ${AM:-10} - 2/$q >/tmp/voa_$k$q.log 2>&1 & done;wait;echo "$k ok $(date +%T)";done
