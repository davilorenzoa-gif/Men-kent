"""Entrada das palavras em perspectiva: a palavra anda num plano 3D paralelo a tela, entao cada ponto se move t*s(x,y)
(s linear = quao perto da camera). Acha s e t de cada quadro comparando com o original. Saida: entrada.json"""
import cv2,numpy as np,json
from multiprocessing import Pool
from scipy.optimize import minimize
cv2.setNumThreads(1)
P=json.load(open("caminhos.json"));COR={n:v['c'] for n,v in json.load(open("pl/placas.json")).items()}
FORA=("YES","YESIM","T1","T2","T3","SACK","BACKV","HANG","HANGING","ABOUT","NEVER","DIE","NOVE","LIVES","CATS","EYES")
def cor(o,c):
    o=o.astype(int);b,g,r=o[...,0],o[...,1],o[...,2]
    return ((o.min(2)>236) if c=='w' else (r>195)&(g<50)&(b<60) if c=='r' else o.max(2)<10).astype(np.float32)
def um(n):
    a,b,X,Y=P[n]; c=COR.get(n,'w'); kx=np.ptp(X)>np.ptp(Y); Q=list(range(a,min(a+26,b+1)))
    m=(np.load(f"pl3/{n}.npy")>128).astype(np.uint8); ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max(); cx,cy=(x0+x1)/2,(y0+y1)/2
    core=cv2.erode(m,np.ones((5,5))); d1=cv2.dilate(m,np.ones((5,5))); ring=cv2.dilate(m,np.ones((23,23)))-d1
    sh=np.zeros_like(m)
    for i in range(1,7): sh|=cv2.warpAffine(m,np.float32([[1,0,1.2*i],[0,1,i]]),(1920,1080))
    sh=cv2.erode(sh,np.ones((3,3)))&(1-d1)
    peso=core.astype(np.float32)/core.sum()-(ring.astype(np.float32)/ring.sum() if c!='k' else 0)
    ps=sh.astype(np.float32)/sh.sum()
    C={}
    for q in Q:
        o=cv2.imread(f"rp/{q:04d}.jpg"); C[q]=(cor(o,c),(o.min(2)>185).astype(np.float32) if c=='k' else None)
    # trabalha em meia resolucao sobre pontos amostrados (rapido e subpixel)
    rng=np.random.default_rng(0)
    def pts(M,k): y,x=np.where(M); i=rng.choice(len(x),min(k,len(x)),replace=False); return x[i].astype(np.float32),y[i].astype(np.float32)
    A=pts(core,5000);B=pts(ring,4000);S=pts(sh,3000)
    borda=pts(core-cv2.erode(core,np.ones((5,5))),3000)
    bl={q:tuple(cv2.GaussianBlur(z,(0,0),1.6) if z is not None else None for z in C[q]) for q in Q}
    def am(img,p,t,ax,ay,o):
        s=t*(1+ax*(p[0]-cx)/960+ay*(p[1]-cy)/540); x=p[0]+s*(1 if kx else o); y=p[1]+s*(o if kx else 1)
        v=(x>=0)&(x<1919)&(y>=0)&(y<1079); return (cv2.remap(img,x[None].astype(np.float32),y[None].astype(np.float32),cv2.INTER_LINEAR)[0][v].sum()/max(v.sum(),1),v.mean()) if v.any() else (0,0)
    def sc(q,t,ax,ay,o):
        f,w=bl[q]; i,vi=am(f,A,t,ax,ay,o); e,_=am(f,borda,t,ax,ay,o); i=(i+e)/2
        r=am(f,B,t,ax,ay,o)[0] if c!='k' else -1.5*am(w,S,t,ax,ay,o)[0]
        return (i-r)*min(1,vi*4)
    def melhor(q,t0,pr,span,passo):
        ts=np.arange(t0-span,t0+span+.01,passo,dtype=np.float32); v=[sc(q,t,*pr) for t in ts]; i=int(np.argmax(v)); return float(ts[i]),float(v[i])
    # chute de s pela altura da palavra em cada ponta
    col=lambda x:(lambda yy:(yy.max()-yy.min()) if len(yy) else 1)(np.where(m[:,max(int(x),0):int(x)+int((x1-x0)*.16)+1].any(1))[0])
    hl,hr=col(x0),col(x1-(x1-x0)*.16); ax0=float(np.clip((hr-hl)/((hr+hl)/2)/((x1-x0)*.84/960),-3,3)) if x1-x0>150 else 0.
    t0=np.array(X if kx else Y); 
    pr=[ax0,0.,0.]; T={}
    for q in Q: T[q]=melhor(q,t0[q-a],pr,330 if q-a<8 else 60,3)[0] if q-a<14 else t0[q-a]
    fit=[q for q in Q if 25<abs(T[q])<420][:9]
    def custo(v):
        s=0
        for q in fit: s+=max(sc(q,T[q]+d,*v) for d in(-6,-3,-1,0,1,3,6))
        return -s/len(fit)+.02*(v[1]**2)+.01*(v[0]-ax0)**2
    if len(fit)>=3:
        for _ in range(2):
            r=minimize(custo,pr,method="Nelder-Mead",options=dict(maxfev=70,initial_simplex=[pr,[pr[0]+.4,pr[1],pr[2]],[pr[0],pr[1]+.3,pr[2]],[pr[0],pr[1],pr[2]+.06]])); pr=[float(z) for z in r.x]
            for q in Q: T[q]=melhor(q,T[q],pr,14,1)[0]
    out=[]
    for q in Q:
        t,v=melhor(q,T[q],pr,1.5,.25); out.append([q,round(t,2),round(v,3),round(float(t0[q-a]),1)])
    return n,bool(kx),cx,cy,ax0,pr,out
if __name__=="__main__":
    W=[n for n in P if n not in FORA]
    with Pool(4) as p: r=p.map(um,W,chunksize=1)
    json.dump({n:[k,float(cx),float(cy),pr,o] for n,k,cx,cy,_,pr,o in r},open("entrada.json","w"))
    for n,kx,_,_,a0,pr,o in r: print(n,'x' if kx else 'y',f"ax0 {a0:.2f}",np.round(pr,2),' '.join(f"{t[1]:.0f}({t[2]:.2f}|{t[3]:.0f})" for t in o[:9]))
