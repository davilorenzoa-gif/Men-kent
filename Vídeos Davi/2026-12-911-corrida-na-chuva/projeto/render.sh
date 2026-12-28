#!/bin/bash
# renderiza os 5 planos (96 quadros cada, 540x960) em 2 filas; retoma de onde parou
S=/tmp/claude-0/s/231556041640/scratchpad; cd $S; O=$S/gq
f(){ for p in $2; do blender -b m/carro.blend -t 2 -P p3/corrida.py -- $O/$p $p 0 96 $1 540 2>&1 | grep -E "Error|line " ; done; }
(f 4 "1 3 5"; f 1 "1 3 5") & (f 4 "2 4"; f 1 "4 2 5") & wait; ls $O/* | grep -c jpg
