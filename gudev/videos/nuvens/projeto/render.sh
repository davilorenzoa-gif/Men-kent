#!/bin/bash
# render.sh <pasta_exr> [W H] : todos os planos, 2 processos por vez; continua de onde parou. AM=amostras PLANOS=...
cd "$(dirname "$0")"
for k in ${PLANOS:-pingado fornalha faceira sola ancora varal prensa faceta respiga alva orbit tunel galaxia loja0 loja1 loja2 loja3 loja4 loja5 loja6 logo};do for q in 0 1;do blender -b -P mundos.py -- $k $1 ${2:-720} ${3:-1280} ${AM:-6} - 2/$q >$1.$k$q.log 2>&1 & done;wait;echo "$k ok $(date +%T)";done
