import cv2,numpy as np,sys;sys.path.insert(0,'k')
import montagem;from corte import T0,R
v=sys.argv[1];c=cv2.VideoCapture(v);F=[];S=[];full={}
want=[int(x) for x in sys.argv[2:]]
i=0
while 1:
    ok,x=c.read()
    if not ok:break
    F.append(cv2.resize(x,(135,240),interpolation=3));
    if i in want:full[i]=x
    i+=1
F=np.array(F);d=np.abs(np.diff(F.astype('f4'),axis=0)).mean((1,2,3))
print(len(F),'parados',[int(j) for j in np.where(d<.10)[0] if F[j].mean()>4])
print('cortes',[(round(t,2),int(d[max(0,int(t*60)-4):int(t*60)+5].argmax()+max(0,int(t*60)-4)+1-round(t*60))) for t in T0[1:-1]])
# cortes: 4 quadros antes, 5 depois
rows=[]
for t in T0[1:-1]:
    f=int(np.ceil(t*60-1e-3));idx=[-5,-3,-2,-1,0,1,2,3,5,8,12];r=[]
    for q in idx:
        m=F[min(max(f+q,0),len(F)-1)].copy();cv2.putText(m,f'{t:.2f}{q:+d}',(2,11),0,.35,(0,255,255),1);r.append(m)
    rows.append(np.hstack(r))
while len(rows)%2:rows.append(rows[0]*0)
h=len(rows)//2;cv2.imwrite('r_cortes.jpg',np.hstack([np.vstack(rows[:h]),np.vstack(rows[h:])]),[1,85])
if full:cv2.imwrite('r_full.jpg',np.hstack([full[k] for k in want])[:, :],[1,88])
