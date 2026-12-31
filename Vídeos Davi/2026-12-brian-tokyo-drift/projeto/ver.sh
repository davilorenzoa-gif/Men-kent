rm -rf pv; mkdir pv; echo $1 | tr , '\n' | xargs -n 5 | tr ' ' , | xargs -P ${N:-3} -I{} python3 edit.py 0 0 pv {}
python3 - $1 ${C:-6} <<'P'
import cv2,sys,numpy as np
q=sys.argv[1].split(","); n=int(sys.argv[2]); r=[cv2.putText(cv2.resize(cv2.imread(f"pv/{int(i):04d}.jpg"),(360,360),interpolation=3),i,(5,350),0,.6,(0,255,0),1) for i in q]
while len(r)%n: r.append(r[0]*0)
cv2.imwrite("folha.jpg",np.vstack([np.hstack(r[i:i+n]) for i in range(0,len(r),n)]))
P
