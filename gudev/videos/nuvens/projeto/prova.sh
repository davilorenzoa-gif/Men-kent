#!/bin/bash
# prova.sh <saida.jpg> "plano batida" ... : quadros compostos lado a lado (T = pasta temporária)
o=$1;shift;export D=${T:-/tmp/pv} AM=${AM:-8};mkdir -p $D/e $D/p
printf '%s\n' "$@" | xargs -P2 -L1 bash -c 'timeout 170 blender -b -P mundos.py -- $0 $D/e 360 640 $AM $1 2>&1 | grep -E "Error|line [0-9]+, in" | head -6;python3 comp.py $D/e $D/p $1'
python3 -c "
import cv2,glob,numpy as np
F=sorted(glob.glob('$D/p/*.png'));cv2.imwrite('$o',np.hstack([cv2.resize(cv2.imread(f),(360,640),interpolation=cv2.INTER_AREA) for f in F]));print([f[-8:-4] for f in F])"
