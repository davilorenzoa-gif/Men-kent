# boca_cl.py : recortes do rosto do Clark (video lolo2) ampliados, na grade da captura HD 2x; src/clark/B/<n>.png  (captura px [X0..X1]x[Y0..Y1])
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import os; os.environ.setdefault('T','2')
from esr2 import *
import json
P=np.float64([[0,0],[1080,0],[1080,640],[0,640]])[None]; B=np.load(S+'src/clark/HLfit.npy')
def HL(n): x=(n-1316)/115.; c=(np.array([1,x,x*x])@B).reshape(4,2); return cv2.getPerspectiveTransform(P[0].astype(np.float32),c.astype(np.float32))
X0,Y0,X1,Y1=400,200,840,640   # janela do rosto na captura (1920x1080)
if __name__=='__main__':
    g=[cv2.resize(cv2.imread(S+f'src/clark/L/{n:05d}.jpg',0)[40:600,100:700],(300,280),interpolation=3).astype(np.float32) for n in range(1199,1434)]; d=np.array([9]+[float(np.abs(g[i]-g[i-1]).mean()) for i in range(1,len(g))]); print(np.round(d[:60],2).tolist())
    D=[1199+i for i in range(len(g)) if d[i]>.45*np.median(d[max(0,i-3):i+4])]; print(len(D),D[:24]); json.dump(D,open(S+'src/clark/distL.json','w')); os.makedirs(S+'src/clark/B',exist_ok=True); t=time.time()
    for n in D:
        o=S+f'src/clark/B/{n:05d}.png'
        if os.path.exists(o): continue
        v=cv2.imread(S+f'src/clark/L/{n:05d}.jpg'); A=np.linalg.inv(HL(n)); q=cv2.perspectiveTransform(np.float64([[[X0,Y0],[X1,Y0],[X1,Y1],[X0,Y1]]]),A)[0]; bx0,by0=np.maximum(np.floor(q.min(0)).astype(int)-14,0); bx1,by1=np.ceil(q.max(0)).astype(int)+14; c=v[by0:by1,bx0:bx1]; u=sr(c)*.85+cv2.resize(c,None,fx=2,fy=2,interpolation=4).astype(np.float32)*.15
        T=np.array([[.5,0,X0-.25],[0,.5,Y0-.25],[0,0,1]]); A2=np.array([[2,0,-2*bx0+.5],[0,2,-2*by0+.5],[0,0,1]])@A@T; r=cv2.warpPerspective(u.astype(np.float32),A2,((X1-X0)*2,(Y1-Y0)*2),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP); cv2.imwrite(o,np.clip(r,0,255).astype(np.uint8))
    print('fim',len(D),round(time.time()-t))
