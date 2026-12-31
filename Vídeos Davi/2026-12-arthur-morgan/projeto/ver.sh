# ver q,q,... -> folha.jpg (4 processos)
rm -rf pv; python3 - "$1" <<'P' | xargs -P ${N:-4} -I{} sh -c 'python3 edit.py 0 0 pv {} 2>&1 | tail -3'
import sys
q=sys.argv[1].split(",")
for i in range(4):
    if q[i::4]: print(",".join(q[i::4]))
P
python3 - "$1" <<'P'
import cv2,numpy as np,sys
im=[]
for q in sys.argv[1].split(","):
    a=cv2.imread(f"pv/{int(q):04d}.jpg"); a=np.zeros((1080,1080,3),np.uint8) if a is None else a
    a=cv2.resize(a,(320,320),interpolation=3); cv2.putText(a,q,(5,312),0,.55,(0,255,0),1); im.append(a)
while len(im)%7: im.append(im[0]*0)
cv2.imwrite("folha.jpg",np.vstack([np.hstack(im[i:i+7]) for i in range(0,len(im),7)]))
P
