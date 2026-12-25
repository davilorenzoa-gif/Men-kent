"""junta cada quadro do clipe com os 4 vizinhos alinhados: tira bloco de compressão e iguala a nitidez. f/<c>/NNNN.jpg -> f/<c>n/NNNN.jpg. python3 limpa.py PARTE DE"""
import cv2,numpy as np,sys,os
cv2.setNumThreads(1);T=[('A',228,650),('B',370,416),('C',0,136),('C',140,331),('C',338,472),('C',618,714),('C',798,951),('E',318,402),('E',404,456)]
def trecho(d,a,b):
    """limites reais do plano (corte = salto grande de imagem)"""
    g=[cv2.resize(cv2.imread(f'f/{d}/{i:04d}.jpg',0),(90,160)).astype(int) for i in range(a,b+1)];s=[a]
    for k in range(1,len(g)):
        if np.abs(g[k]-g[k-1]).mean()>13:s.append(a+k)
    return s+[b+1]
if __name__=='__main__':
    p,n=int(sys.argv[1]),int(sys.argv[2]);dis=cv2.DISOpticalFlow_create(1);Y,X=np.mgrid[0:1920,0:1080].astype(np.float32);F=[]
    for d,a,b in T:
        s=trecho(d,a,min(b,len(os.listdir(f'f/{d}'))-1))
        if p==0:print(d,a,b,'cortes',s)
        for u,v in zip(s,s[1:]):F+=[(d,i,u,v-1) for i in range(u,v)]
    m=len(F);F=F[m*p//n:m*(p+1)//n];C={}
    def le(d,i):
        if (d,i) not in C:
            if len(C)>8:C.clear()
            q=cv2.imread(f'f/{d}/{i:04d}.jpg');C[d,i]=(q,cv2.cvtColor(cv2.resize(q,(540,960),interpolation=3),6))
        return C[d,i]
    for d,i,a,b in F:
        o=f'f/{d}n/{i:04d}.jpg';os.makedirs(f'f/{d}n',exist_ok=True)
        if os.path.exists(o):continue
        r,g=le(d,i);s=r.astype(np.float32);w=np.ones((1920,1080,1),np.float32)
        for k in(-2,-1,1,2):
            if a<=i+k<=b:
                q,h=le(d,i+k);f=cv2.resize(dis.calc(g,h,None),(1080,1920))*2;z=cv2.remap(q,X+f[...,0],Y+f[...,1],1,borderMode=1).astype(np.float32);e=np.exp(-(cv2.blur(np.abs(z-r).mean(2),(5,5))/9)**2)[...,None];s+=z*e;w+=e
        s/=w;s=s+.45*(s-cv2.GaussianBlur(s,(0,0),1.6));cv2.imwrite(o,np.clip(s,0,255).astype(np.uint8),[1,95])
