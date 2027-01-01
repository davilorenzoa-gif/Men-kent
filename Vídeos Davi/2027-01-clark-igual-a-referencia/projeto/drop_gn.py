# drop_gn.py nome [q0 q1] : refina os polinomios de movimento de cada camada por minimos quadrados direto na imagem (contraste local), do grosso pro fino; suaviza no tempo
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from drop import *
from multiprocessing import Pool
import time
cv2.setNumThreads(1)
CORT_Q=[1374,1379,1385,1391,1397,1403,1409,1415,1421,1430]; CORT_Y=[1076,1048,912,752,592,452,340,248,160,0]
def barras(q):
    """(topo, base) em fracao: onde as barras pretas comecam"""
    return float(np.interp(q,[1426,1427,1444,1454,1470,1487,1490,1500,1504,1508,1512,1530],[0,.10,.125,.145,.165,.17,.17,.13,.08,.05,.03,0])),float(np.interp(q,[1380,1388,1418,1430,1444,1466,1487,1490,1500,1504,1508,1512,1530],[1.,.97,.925,.90,.865,.84,.83,.83,.87,.91,.93,.96,1.]))
def area(n,q):
    m=np.ones((1080,1080),np.float32)
    if n=='pb' and 1487<=q<1531:
        import texto_pb as X; a=X.alfa_cru(q,1080); D=abs(plano('pb').D(q)); m[cv2.dilate((a>.05).astype(np.uint8),np.ones((int(15+min(D,40)),15),np.uint8))>0]=0
        from barra import bordas; u,v=bordas(q)
        for y in (u,v):
            if 0<y<1080: m[max(int(y-22),0):int(y+22)]=0
    if n=='sol': m[850:990,300:800]=0
    if n=='frente':
        if q>=1374: m[max(int(np.interp(q,CORT_Q,CORT_Y))-26,0):]=0
    if n=='peito1':
        if q<1431: m[:min(int(np.interp(q,CORT_Q,CORT_Y))+26,1080)]=0
        a,b=barras(q); m[:max(int(a*1080)+14,0) if a>0 else 0]=0; m[int(b*1080)-14:]=0
        if q>=1396: m[500:690,40:1040]=0
    if n in ('jaqueta','dois') and rasgo(q): a,b,c,d=rasgo(q); m[:max(int(a+abs(c)/2+18),0)]=0; m[int(b-abs(d)/2-18):]=0
    if n=='sobretudo' and q>=1792: m[520:560]=0
    return m
def nl(g,s):
    m=cv2.GaussianBlur(g,(0,0),s); d=np.sqrt(np.maximum(cv2.GaussianBlur((g-m)**2,(0,0),s),0)); return (g-m)/(d+3.),d
def base_(n,g):
    x=((np.arange(n)+.5)*1080/n-.5-539.5)/540; V=np.vander(x,ND,increasing=True); ij=[(i,j) for i,j in IJ if i+j<=g]; return [np.float32(np.outer(V[:,j],V[:,i])) for i,j in ij],ij
def um(a):
    """a=(nome,q,C0(2,2,ND,ND),niveis) -> C, nota, qualidade por camada"""
    nome,q,C0,niv,reg=a; p=plano(nome); k=q-p.q0; gb,gp=p.p['gb'],p.p['gp']; R=ref(q,True); ar=area(nome,q)
    D=C0.copy(); base=p.C.copy(); orig=p.C; nota=0; Hq=None
    for n,des,its in niv:
        r=cv2.resize(R,(n,n),interpolation=cv2.INTER_AREA); r,dr=nl(cv2.GaussianBlur(r,(0,0),des),n*.05); a0=(cv2.resize(ar,(n,n),interpolation=cv2.INTER_AREA)>.98).astype(np.float32); fb,ib=base_(n,gb); fp,ip=base_(n,gp); nb,npp=len(ib),len(ip)
        for it in range(its):
            # aplica a correcao atual a todos os quadros vizinhos (so desloca o conjunto)
            p.C=base+D[None]; o,m=p.quadro(q,n,passo=2.,maxn=16,k=1); o=cv2.cvtColor(np.clip(o,0,255).astype(np.float32),6); w,dw=nl(cv2.GaussianBlur(o,(0,0),des),n*.05); gx=cv2.Sobel(w,5,1,0,ksize=3)/8*n/1080; gy=cv2.Sobel(w,5,0,1,ksize=3)/8*n/1080
            W=a0*p.dentro(q,n)*np.minimum(dw,25)/25*np.minimum(dr,25)/25; W[:3]=W[-3:]=0; W[:,:3]=W[:,-3:]=0; e=r-w; s=np.sqrt((W*e*e).sum()/(W.sum()+1e-6))+1e-3; W2=W/(1+(e/(1.3*s))**2); mb=1-m
            J=[gx*mb*f for f in fb]+[gy*mb*f for f in fb]+[gx*m*f for f in fp]+[gy*m*f for f in fp]; J=np.stack([j.ravel() for j in J],1); w2=W2.ravel()[:,None]; H=(J*w2).T@J; b=(J*w2).T@e.ravel()
            sc=n*n*.02; pen=np.array([reg*(.0 if i+j==0 else .4 if i+j==1 else 1.5*(2.**(i+j))) for i,j in ib]*2+[reg*(.0 if i+j==0 else 1. if i+j==1 else 6.) for i,j in ip]*2)*sc*1e-4
            # pessoa quase sem pixel: puxa pro fundo (so translacao e termos iguais)
            H+=np.diag(pen+1e-6*sc); d=np.linalg.solve(H,b-np.zeros_like(b)).astype(np.float64); lim=60*135/n; d=np.clip(d,-lim,lim)
            for t,(i,j) in enumerate(ib): D[0,0,i,j]+=d[t]; D[0,1,i,j]+=d[nb+t]
            for t,(i,j) in enumerate(ip): D[1,0,i,j]+=d[2*nb+t]; D[1,1,i,j]+=d[2*nb+npp+t]
            nota=float((W*w*r).sum()/np.sqrt((W*w*w).sum()*(W*r*r).sum()+1e-9)); 
            if np.abs(d).max()<.05: break
    qb=float((W*mb*np.hypot(gx,gy)).sum()),float((W*m*np.hypot(gx,gy)).sum()); p.C=orig; return q,D,nota,qb
NIV=((135,1.5,4),(270,1.2,4),(540,1.2,2))
if __name__=='__main__':
    n=sys.argv[1]; p=plano(n); a,b=(int(sys.argv[2]),int(sys.argv[3])) if len(sys.argv)>3 else (p.q0,p.q1); sig=float(os.environ.get('SG','1.0')); voltas=int(os.environ.get('V','2')); t0=time.time()
    for v in range(voltas):
        niv=NIV if v==0 else NIV[1:]
        with Pool(int(os.environ.get('P','2'))) as po: res={r[0]:r for r in po.imap_unordered(um,[(n,q,np.zeros((2,2,ND,ND)),niv,1.) for q in range(a,b+1)])}
        D=np.zeros_like(p.C)
        for c in (0,1):
            for q in range(p.q0,p.q1+1):
                s=0;acc=0
                for d in range(-4,5):
                    r=res.get(q+d)
                    if r is None: continue
                    g_=np.exp(-.5*(d/sig)**2)*(max(r[2],.02)**2)*(r[3][c]+1e-3); acc=acc+g_*r[1][c]; s+=g_
                if s>0: D[q-p.q0,c]=acc/s
        p.C=p.C+D; np.savez(S+f'cam/r_{n}.npz',C=p.C); open(S+f'cam/r_{n}.npz.liq','w').close() if n=='pb' else None; print(n,'volta',v,round(time.time()-t0),flush=True)
        if v==voltas-1 or v==0:
            for q in range(a,b+1,2 if b-a>12 else 1): r=res[q]; print('  ',q,'nota',round(r[2],3),'F0',p.C[q-p.q0,0,:,0,0].round(1).tolist(),'P0',p.C[q-p.q0,1,:,0,0].round(1).tolist(),'corr',np.abs(r[1]).max().round(1))
