#!/bin/bash
# render_real.sh FILA(0|1)   540x960, só os quadros que entram no corte; retoma de onde parou. Rodar as duas filas ao mesmo tempo.
F=$1; S=/tmp/claude-0/s/231556041640/scratchpad; cd $S; export AM=10
for c in "2 0 93" "4 0 76" "1 0 81" "6 0 60" "5 13 65" "3 0 76"; do set -- $c; blender -b m/carro.blend -t 2 -P p3/corrida_real.py -- $S/gr/$1 $1 $(($2+$F)) $3 2 540 2>&1 | grep -E "Error|line [0-9]"; done; ls $S/gr/* | grep -c jpg
