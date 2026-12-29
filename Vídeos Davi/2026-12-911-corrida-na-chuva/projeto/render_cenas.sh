#!/bin/bash
# render_cenas.sh FILA(0|1) PASTA "cena ini fim" ...   refaz só algumas cenas; as duas filas juntas; retoma de onde parou
F=$1; O=$2; shift 2; cd /tmp/claude-0/s/231556041640/scratchpad; export AM=${AM:-10}
for c in "$@"; do set -- $c; blender -b m/carro.blend -t 2 -P p3/corrida_real.py -- $PWD/$O/$1 $1 $(($2+$F)) $3 2 540 2>&1 | grep -E "Error|line [0-9]"; done; ls $O/* | grep -c jpg
