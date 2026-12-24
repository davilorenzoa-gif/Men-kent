#!/bin/bash
# prova.sh <saida.jpg> "S1 2" "S4 16" ...  quadros soltos em baixa, já compostos
o=$1;shift;T=${T:-/tmp/prova_voa};rm -rf $T;mkdir -p $T/p;W=${W:-405};H=${H:-720}
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'set -- {}; blender -b -P cenas.py -- $1 '$T' '$W' '$H' 10 $2 2>&1 | grep -E "Error|line [0-9]+, in"'
for x in "$@";do set -- $x;python3 comp.py $T $T/p $2;done
python3 -c "
import cv2,glob,numpy as np
F=sorted(glob.glob('$T/p/*.png'));I=[cv2.resize(cv2.imread(f),(450,800),interpolation=cv2.INTER_AREA) for f in F];n=min(5,len(I));I+=[I[0]*0]*(-len(I)%n);cv2.imwrite('$o',np.vstack([np.hstack(I[i:i+n]) for i in range(0,len(I),n)]),[1,88])"
