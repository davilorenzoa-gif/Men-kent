# folha3.sh saida f... : render rápido em t3 e folha ref x nosso (22 quadros)
o=$1;shift; printf '%s\n' "$@"|xargs -P3 -n8 sh -c 'L=""; for f in "$@"; do L="$L $((f*2))"; done; LISTA="$L" SAIDA=t3 SUB=4 OPENCV_LOG_LEVEL=ERROR python3 n/edit.py 2>&1|tail -1' _
python3 - $o "$@" <<'P'
import cv2,numpy as np,sys
F=[int(x) for x in sys.argv[2:]];n=(len(F)+1)//2;F+=[F[-1]]*(2*n-len(F))
g=lambda p,f:cv2.putText(cv2.resize(cv2.imread(p),(225,400),interpolation=3),str(f),(4,14),0,.5,(0,255,255),1)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack([g(q%(f*2+o),f) for f in F[i:i+n]]) for i in(0,n) for q,o in(('../r/%04d.jpg',1),('t3/%05d.png',0))]))
P
