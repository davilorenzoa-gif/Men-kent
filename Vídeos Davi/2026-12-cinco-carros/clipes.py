"""versão com vídeo: rastreia cada clipe, interpola pro tempo do edit (60 q/s), trata a cor e grava v/<clipe>/<quadro>.jpg + _m + trilha .npy
python3 clipes.py rastro clipe...   |   python3 clipes.py quadros clipe i de n"""
import cv2,numpy as np,os,sys
cv2.setNumThreads(1);f32=np.float32
B0,DB=.006,.39632;b=lambda k:B0+DB*k;P=lambda *p:np.array(p,float).reshape(-1,2)
E_=lambda x,y,rx,ry,a=0,n=72:np.array([[x+rx*np.cos(t)*np.cos(a)-ry*np.sin(t)*np.sin(a),y+rx*np.cos(t)*np.sin(a)+ry*np.sin(t)*np.cos(a)] for t in np.linspace(0,2*np.pi,n,endpoint=False)])
# clipe: (ref, 1º, último quadro, passo, inicio no edit, fim, quadro no inicio, quadros por segundo de edit, largura final)
CL=dict(preto=(504,462,622,1,0,1.66,500,60,1620),pretof=(504,462,501,1,10.80,12.6884,462.5,17,1620),roxo=(276,250,302,1,1.34,2.42,250,48,1440),branco=(310,282,344,1,.76,2.82,282,29,1620),azul=(330,300,410,1,.96,3.22,300,48,1620),laranja=(27,0,54,1,1.15,4.80,0,14.79,1620),
 roda=(1090,1072,1114,1,3.55,6.45,1072,14.4,2160),azulp=(330,305,356,1,5.15,8.35,305,15.9,1620),farol=(232,199,298,3,6.70,9.75,199,34.6,2160),branco2=(430,414,508,1,8.40,11.6,414,29,1620),branco3=(190,146,224,1,9.95,12.69,146,28,1620))
def tempo(k,t):
    """quadro do clipe neste instante; a montagem da SVJ vem lenta e acelera até a velocidade real na volta"""
    _,_,_,_,t0,_,f0,v,_=CL[k];return f0+(t-t0)*v+(60*max(0,t-12.388)**2 if k=='pretof' else 0)
q=lambda P_,x,y,s:P_*s+[x,y]
FURO=dict(roda=E_(546,1172,137,252,-.045),farol=q(P(60,478,105,395,170,290,235,195,400,155,560,118,780,90,915,97,962,135,955,190,900,265,790,345,600,400,400,442,200,480,110,492),60,760,.6364),sroda=E_(709,1059,65,101,-.05))
def macio(p,n=3):
    for _ in range(n):r=np.roll(p,-1,0);p=np.stack([p*.75+r*.25,p*.25+r*.75],1).reshape(-1,2)   # quina arredondada
    return p
FURO['farol']=macio(FURO['farol'])
FUNDO=dict(preto=(1.05,.85),roxo=(.50,.30),branco=(.46,.35),branco2=(.46,.35),branco3=(.46,.35),azul=(.80,.70),laranja=(1.0,1.0),azulp=(.42,.25),roda=(1,1),farol=(1.1,.9))
FUNDO['pretof']=FUNDO['preto']
CARRO=dict(roxo=(1.12,1.35),branco=(.93,1),branco2=(.93,1),branco3=(.93,1),azul=(1.05,1.18),laranja=(1.05,1.05),azulp=(.88,1.12))
def src(k,i,u=True):
    f=f'u/{k}/{i:05d}.png'
    k=k.replace('pretof','preto');f=f.replace('pretof','preto')
    for e in(f,f[:-3]+'jpg'):
        if u and os.path.exists(e):return cv2.imread(e)
    return cv2.imread(f's/{k}/{i:05d}.png')
def mat(k,i):
    f=f'm/{k}/{i:05d}.png';m=cv2.imread(f,0)
    return m
def rastro(k):
    ref,a,z,st,*_=CL[k];W=1080;L=lambda i:(lambda x:cv2.createCLAHE(3,(8,8)).apply(cv2.cvtColor(x if x.shape[1]==W else cv2.resize(x,(W,1920),interpolation=2),6)))(src(k,i,False))
    if k in FURO:
        z0=np.zeros((1920,W),np.uint8);cv2.fillPoly(z0,[np.int32(FURO[k])],255);z0=cv2.dilate(z0,np.ones((41,41)))
    else:z0=cv2.erode((mat(k,ref)>150).astype(np.uint8)*255,np.ones((9,9)))
    if k=='preto':z0[:]=0;cv2.fillPoly(z0,[np.int32([(300,1230),(650,1215),(840,1340),(840,1480),(420,1440),(300,1370)])],255)
    T={ref:np.eye(3)}
    for d in(1,-1):
        g=L(ref);H=np.eye(3);i=ref
        while a<=i+d<=z:
            n=L(i+d);zz=cv2.warpPerspective(z0,H,(W,1920)) if k in FURO or k=='preto' else cv2.erode((mat(k,i)>150).astype(np.uint8)*255,np.ones((9,9)));p=cv2.goodFeaturesToTrack(g,700,.004,6,mask=zz)
            o,s,_=cv2.calcOpticalFlowPyrLK(g,n,p,None,winSize=(31,31),maxLevel=4);r,s2,_=cv2.calcOpticalFlowPyrLK(n,g,o,None,winSize=(31,31),maxLevel=4);ok=(s[:,0]>0)&(s2[:,0]>0)&(np.hypot(*(p-r)[:,0].T)<.7);A,inl=(cv2.estimateAffine2D if k in FURO else cv2.estimateAffinePartial2D)(p[ok],o[ok],ransacReprojThreshold=1.5,maxIters=4000,confidence=.999)
            H=np.vstack([A,[0,0,1]])@H;T[i+d]=H.copy();g=n;i+=d
    I=sorted(T);X=np.array([T[i] for i in I]);from scipy.ndimage import gaussian_filter1d as G
    Y=G(X,.7,axis=0,mode='nearest');os.makedirs('v',exist_ok=True);np.savez(f'v/{k}_t.npz',i=np.array(I),T=Y);print(k,len(I),'pontos ok',int(ok.sum()),'fim',np.round(Y[-1][:2],2).tolist(),'tremor',round(float(np.abs(X-Y)[:,:2,2].max()),2),flush=True)
def cor(k,x,m):
    y=x.astype(f32)/255;l=(y@f32([.11,.59,.3]))[...,None];qb,sb=FUNDO[k];f=(l+(y-l)*sb)*qb
    if qb<.7:f=np.where(f>.30,.30+.34*(1-np.exp(-(f-.30)/.34)),f);f=f*f32([1.05,1,.97])
    if m is not None and k in CARRO:qc,sc=CARRO[k];c=np.clip(l+(y-l)*sc,0,1.4)*qc;w=cv2.GaussianBlur(m,(0,0),1.6).astype(f32)[...,None]/255;y=f*(1-w)+c*w
    else:y=f
    y=np.clip(y,0,1.2);y=np.where(y<.5,.5*np.power(np.maximum(2*y,0),1.16),1-.5*np.power(np.clip(2-2*y,0,1),1.16));return (y*255).clip(0,255).astype(np.uint8)
def quadro(k,f):
    ref,a,z,st,*_=CL[k];Wf=CL[k][8];f=min(max(f,a),a+(z-a)//st*st);i=int((f-a)//st)*st+a;w=(f-i)/st;j=min(i+st,a+(z-a)//st*st);x=src(k,i);mm=k in CARRO;gm=lambda i:cv2.resize(mat(k,i),(x.shape[1],x.shape[0]),interpolation=1);m=gm(i) if mm else None   # o preto só usa o recorte do 1º quadro
    if w>.02 and j>i:
        y=src(k,j);e=.5 if x.shape[1]<1500 else .25;g0,g1=[cv2.cvtColor(cv2.resize(v,None,fx=e,fy=e,interpolation=3),6) for v in(x,y)];D=cv2.DISOpticalFlow_create(1);F=D.calc(g0,g1,None);R=D.calc(g1,g0,None);H,W=x.shape[:2];F,R=[cv2.resize(cv2.GaussianBlur(v,(0,0),2),(W,H),interpolation=1)/e for v in(F,R)];Y,X=np.mgrid[0:H,0:W].astype(f32)
        A=(X-F[...,0]*w,Y-F[...,1]*w);B=(X-R[...,0]*(1-w),Y-R[...,1]*(1-w));mix=lambda p,o:(cv2.remap(p,*A,1,borderMode=1).astype(f32)*(1-w)+cv2.remap(o,*B,1,borderMode=1).astype(f32)*w)
        x=mix(x,y);m=mix(m,gm(j)).astype(np.uint8) if mm else None
    x=np.asarray(x).clip(0,255).astype(np.uint8)
    if k=='laranja':x=marca(x,x.shape[1]/1080)
    if k=='azulp':h=cv2.cvtColor(x,40);m=np.maximum(m,cv2.GaussianBlur(((abs(h[...,0].astype(int)-101)<12)&(h[...,1]>95)&(h[...,2]>45)).astype(np.uint8)*255,(0,0),2))
    x=cor(k,x,m);h=int(round(x.shape[0]*Wf/x.shape[1]));return (x if x.shape[1]==Wf else cv2.resize(x,(Wf,h),interpolation=2)),m
def marca(x,q=1):
    """tira o nome do autor do clipe que atrapalha a poça (crédito vai no README)"""
    n=lambda v:int(v*q);y0,y1,x0,x1=n(1462),n(1522),n(370),n(710);d=n(60);r=x[y0:y1,x0:x1].astype(f32);bl=cv2.GaussianBlur(x[y0-d:y1+d,x0-d:x1+d].astype(f32),(0,0),sigmaX=5*q,sigmaY=26*q)[d:-d,d:-d];h,w_=r.shape[:2];Y,X=np.mgrid[0:h,0:w_];w=np.clip(np.minimum(np.minimum(X,w_-1-X)/(20*q),np.minimum(Y,h-1-Y)/(14*q)),0,1)[...,None];x=x.copy();x[y0:y1,x0:x1]=(r*(1-w)+bl[:h,:w_]*w).astype(np.uint8);return x
_TP=[None]
def so_carro(m,fi):
    """recorte da SVJ só na área do carro, que acompanha o rastro"""
    if _TP[0] is None:z=np.load('v/preto_t.npz');_TP[0]=(z['i'],z['T'])
    I,T=_TP[0];A=T[int(np.clip(round(fi)-I[0],0,len(I)-1))];p=np.c_[P(215,1105,930,1105,930,1540,480,1540,215,1420),np.ones(5)];z=np.zeros(m.shape,np.uint8);cv2.fillPoly(z,[np.int32((A@p.T)[:2].T)],255);return m*(cv2.GaussianBlur(z,(0,0),5)/255.)
def sem_carro(x,m):
    """apaga o carro da pista: preenche em baixa e borra no sentido da corrida, com a sombra do chão mantida"""
    h,w=x.shape[:2];e=270/w;a=cv2.resize(x,(270,480),interpolation=3);z=cv2.dilate((cv2.resize(m,(270,480),interpolation=3)>25).astype(np.uint8),np.ones((9,9)));f=cv2.inpaint(a,z,5,cv2.INPAINT_TELEA);f=cv2.GaussianBlur(f,(0,0),sigmaX=9,sigmaY=3)
    f=cv2.resize(f,(w,h),interpolation=2).astype(f32);g=np.random.default_rng(3).normal(0,2.2,(h,w,1));k=cv2.resize(cv2.GaussianBlur(cv2.dilate(z,np.ones((3,3))).astype(f32),(0,0),2),(w,h),interpolation=1)[...,None];return (x*(1-k)+(f+g)*k).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1]=='rastro':
        for k in sys.argv[2:]:rastro(k)
    else:
        k,i,n=sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);_,_,_,_,t0,t1,f0,v,_=CL[k];os.makedirs(f'v/{k}',exist_ok=True);R=range(int(t0*60),min(761,int(t1*60)+1))
        for c in R[i::n]:
            if os.path.exists(f'v/{k}/{c}.jpg'):continue
            x,m=quadro(k,tempo(k,c/60))
            if k=='pretof':fi=min(504,tempo(k,c/60));i=int(fi);w=fi-i;m=so_carro(mat('preto',i)*(1-w)+mat('preto',min(504,i+1))*w,fi).clip(0,255).astype(np.uint8);cv2.imwrite(f'v/{k}/{c}_f.jpg',sem_carro(x,m),[1,95])
            if m is not None:cv2.imwrite(f'v/{k}/{c}_m.png',m)
            cv2.imwrite(f'v/{k}/{c}.jpg',x,[1,95])
