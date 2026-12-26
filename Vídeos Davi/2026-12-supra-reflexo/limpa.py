"""junta cada quadro do clipe com os 4 vizinhos alinhados: tira bloco de compressão e iguala a nitidez. f/<c>/NNNN.jpg -> f/<c>n/NNNN.jpg. python3 limpa.py PARTE DE"""
import cv2,numpy as np,sys,os
cv2.setNumThreads(1);T=[('O',1076,1112),('O',75,162),('O',196,302),('O',885,925),('O',1012,1062),('O',1117,1150),('O',1275,1331),('O',1396,1450),('O',1456,1511),('O',1517,1562),('P',80,118),('P',134,178),('P',192,216),('P',255,314),('P',324,400)]
def trecho(d,a,b):
    """limites reais do plano (corte = salto grande de imagem)"""
    g=[cv2.resize(cv2.imread(f'f/{d}/{i:04d}.jpg',0),(90,90)).astype(int) for i in range(a,b+1)];s=[a]
    for k in range(1,len(g)):
        if np.abs(g[k]-g[k-1]).mean()>13:s.append(a+k)
    return s+[b+1]
if __name__=='__main__':
    p,n=int(sys.argv[1]),int(sys.argv[2]);dis=cv2.DISOpticalFlow_create(1);F=[]
    for d,a,b in T:
        s=trecho(d,a,min(b,len(os.listdir(f'f/{d}'))-1))
        if p==0:print(d,a,b,'cortes',s)
        for u,v in zip(s,s[1:]):F+=[(d,i,u,v-1) for i in range(u,v)]
    m=len(F);F=F[m*p//n:m*(p+1)//n];C={}
    def le(d,i):
        if (d,i) not in C:
            if len(C)>8:C.clear()
            q=cv2.imread(f'f/{d}/{i:04d}.jpg');z=q.shape;C[d,i]=(q,cv2.cvtColor(cv2.resize(q,(z[1]//2,z[0]//2),interpolation=3),6))
        return C[d,i]
    for d,i,a,b in F:
        o=f'f/{d}n/{i:04d}.jpg';os.makedirs(f'f/{d}n',exist_ok=True)
        if os.path.exists(o):continue
        r,g=le(d,i);h0,w0=r.shape[:2];Y,X=np.mgrid[0:h0,0:w0].astype(np.float32);s=r.astype(np.float32);w=np.ones((h0,w0,1),np.float32)
        for k in(-2,-1,1,2):
            if a<=i+k<=b:
                q,h=le(d,i+k);f=cv2.resize(dis.calc(g,h,None),(w0,h0))*2;z=cv2.remap(q,X+f[...,0],Y+f[...,1],1,borderMode=1).astype(np.float32);e=np.exp(-(cv2.blur(np.abs(z-r).mean(2),(5,5))/9)**2)[...,None];s+=z*e;w+=e
        s/=w;s=s+.45*(s-cv2.GaussianBlur(s,(0,0),1.6));cv2.imwrite(o,np.clip(s,0,255).astype(np.uint8),[1,95])
