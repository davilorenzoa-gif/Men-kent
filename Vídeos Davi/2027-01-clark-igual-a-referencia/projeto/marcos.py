# marcos.py : pontos do rosto (px da captura 1920x1080) e sua posicao na referencia ao longo do tempo
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import numpy as np,cv2,json,os
S='/tmp/claude-0/s/511899159780/scratchpad/'
LAB={'27971062':(1516,535,62),'27971063':(1406,509,68),'27971064':(1262,543,78),'27971065':(1190,540,98),'27971066':(1248,560,128),'27971067':(1300,560,120)}   # boca: centro e meia largura
OLH={'27971062':((1481,360),(1624,390)),'27971063':((1366,314),(1528,345)),'27971064':((1223,306),(1415,338)),'27971065':((1122,230),(1362,259)),'27971066':((1138,154),(1472,167)),'27971067':((1138,172),(1480,179))}
TROCA=[('27971062',574,700),('27971063',700,820),('27971064',820,940),('27971065',940,1062),('27971066',1062,1200),('27971067',1200,1340)]
def onde(f,p,N=544):
    """f (N,N,2) deslocamento captura-ref; p ponto da captura -> ponto da referencia 1080"""
    x=np.array([540.,540.])
    for _ in range(25): u=np.clip((x+.5)*N/1080-.5,0,N-1.001); i,j=int(u[1]),int(u[0]); d=f[i,j]; n=np.array(p)-d; x=np.clip(.5*x+.5*n,-400,1500)
    return n
if __name__=='__main__':
    K=json.load(open(S+'src/brain/K.json')); 
    for i,a,b in TROCA:
        o=[]
        for k,n,q in K:
            p=S+f'mov2/brain/{k:04d}_{i[-4:]}.npz'
            if not a<=q<b or not os.path.exists(p): continue
            f=np.load(p)['f'].astype(np.float32); e=cv2.resize(np.load(S+f'mov/brain/{k:04d}_{i[-4:]}.npz')['e'].astype(np.float32)/120,(1080,1080)); r=[]
            for pt in OLH[i]:
                x,y=onde(f,pt); h=int(LAB[i][2]*.55); x0,y0=int(x-h),int(y-h*.6); w=e[max(y0,0):max(y0,0)+int(1.2*h),max(x0,0):x0+2*h]; r.append(w.mean() if w.size else 0)
            o.append((q,round(float(max(r)),2)))
        print(i,[v for v in o if v[1]>.28],'mediana',np.median([v[1] for v in o]).round(2))
