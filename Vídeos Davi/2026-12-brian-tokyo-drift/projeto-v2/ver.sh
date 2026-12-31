rm -rf pv; echo $1 | tr ',' '\n' | awk '{l[NR%4]=l[NR%4] (l[NR%4]?",":"") $1} END{for(i in l) print l[i]}' | xargs -P 4 -I{} python3 edit.py pv pv {}
python3 - <<'P'
import cv2,glob,numpy as np
R=[]
for f in sorted(glob.glob("pv/*.jpg")): R.append(cv2.putText(cv2.resize(cv2.imread(f),(480,270),interpolation=3),f[3:7],(6,24),0,.7,(0,255,0),2))
while len(R)%6: R.append(R[0]*0)
cv2.imwrite("folha.jpg",np.vstack([np.hstack(R[i:i+6]) for i in range(0,len(R),6)]))
P
