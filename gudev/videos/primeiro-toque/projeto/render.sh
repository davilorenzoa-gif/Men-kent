#!/bin/bash
# render.sh <pasta> <largura> <altura> <amostras> planos...  (retoma de onde parou)
O=$1; W=$2; H=$3; N=$4; shift 4; cd "$(dirname "$0")"
for p in "$@"; do F=$(python3 -c "print(dict(A='0 47',B='60 167',C='168 223',D='224 351',E='352 415',F='416 479',G='480 543',H='544 607',I='608 643',J='644 719',K='720 912')['$p'])"); blender -b -P filme.py -- $p $O/$p $F 1 $W $H $N 2>&1 | grep -E "Error|Traceback" ; done
