"""prepara os clipes no tempo do edit (60 q/s): quadro do meio por fluxo, ampliação, recorte, cor e rastro
python3 n/clipes.py cortes | fonte nome | quadros nome i n | rastro nome   (rodar na pasta que tem v/ com os .mp4)"""
import cv2,numpy as np,os,sys
f32=np.float32
V,CH,J1,J2,Q,R3='7501692898946190614','7355908691092114720','7506181197362384174','7513960417094339882','7720596114709253409','7693873063808503073'
# nome:(vídeo, de, até em s (de > até = de trás pra frente), espelha, quadro do edit de, até, largura, recorte, nitidez, cor, rastro)
CL=dict(
 far=('7520880971323854085',4.02,6.44,0,0,150,1440,2,0,'rua','lente'),
 tras=('7472480413085093162',2.36,3.22,0,124,330,1296,1,0,'dusk','caixa'),
 rod=(V,97.6,101.2,0,268,420,1440,0,0,'sol','lente'),
 orb=(V,71.0,68.35,0,372,518,1296,1,0,'sol','caixa'),
 tqb=(V,63.2,66.4,0,508,572,1296,1,0,'sol','caixa'),
 orc=(V,70.6,69.0,0,556,640,1296,1,0,'sol','caixa'),
 jz=(J1,16.0,20.4,0,576,662,1296,1,0,'prata','caixa'),
 lado=(J1,24.6,30.8,0,636,734,1296,1,0,'prata','caixa'),
 frj=(J1,14.75,16.9,0,668,772,1296,1,0,'prata','pontos'),
 tl=(J1,4.3,8.0,0,704,870,1296,1,0,'prata','pontos'),
 fq=(J2,2.03,3.48,0,772,936,1512,0,0,'prata','lente'),
 ct=(J1,15.25,16.25,0,848,904,1296,0,0,'prata','pontos'),
 fr=(J1,19.4,22.8,0,884,1066,1296,1,0,'prata','caixa'),
 dh=(J1,9.2,12.0,0,956,1074,1512,0,0,'prata','lente'),
 tb=(J2,0,1.93,0,1048,1124,1296,0,0,'prata','pontos'),
 frb=(J1,20.4,22.1,0,1108,1140,1296,0,0,'prata','pontos'),
 pn=(Q,16.5,17.2,0,1126,1164,1296,0,0,'preto','pontos'),
 rv=(J1,12.9,14.1,0,1148,1180,1296,0,0,'prata','pontos'),
 ae=(R3,3.9,5.3,0,1164,1194,1296,0,0,'verde','pontos'),
 vl=(J2,14.8,15.65,0,1180,1206,1296,0,0,'preto','pontos'))
def ler(i,a,b):
    v=cv2.VideoCapture(next(f'{d}/{i}.mp4' for d in('v2','v') if os.path.exists(f'{d}/{i}.mp4')));f=v.get(5);n=int(a*f);v.set(1,n);o=[]
    while n<=b*f:
        ok,x=v.read()
        if not ok:break
        o.append(x);n+=1
    return o,f
def corta(L):
    """fica só com a cena mais longa do trecho"""
    g=[cv2.resize(x,(54,96),interpolation=3).astype(f32) for x in L];d=[0]+[np.abs(p-q).mean() for p,q in zip(g,g[1:])];m=np.median(d[1:]);c=[0]+[i for i,x in enumerate(d) if x>max(14,m*5)]+[len(L)];i=int(np.argmax(np.diff(c)));return c[i],c[i+1]
_S={}
def ses(f):
    import onnxruntime as o
    if f not in _S:s=o.SessionOptions();s.intra_op_num_threads=int(os.environ.get('TH',4));_S[f]=o.InferenceSession(f,s)
    return _S[f]
def recorte(x):
    y=cv2.resize(x,(1024,1024),interpolation=3)[...,::-1].astype(f32)/255-.5;m=ses('bgr/medium.onnx').run(None,{ses('bgr/medium.onnx').get_inputs()[0].name:y.transpose(2,0,1)[None]})[0].squeeze();m=(m-m.min())/(np.ptp(m)+1e-6);return (cv2.resize(m,(x.shape[1],x.shape[0]),interpolation=1)*255).astype(np.uint8)
def fonte(k):
    i,a,b,esp=CL[k][:4];n=CL[k][5]-CL[k][4];rec=CL[k][7];L,f=ler(i,min(a,b),max(a,b));p,q=corta(L);L=L[p+1:q-1];L=L[::-1] if a>b else L
    L=L[::max(1,int(len(L)/n))];os.makedirs(f's/{k}',exist_ok=True)
    for j,x in enumerate(L):
        if esp:x=x[:,::-1].copy()
        if (rec==1 or rec and j==0) and not os.path.exists(f's/{k}/{j:03d}_m.png'):cv2.imwrite(f's/{k}/{j:03d}_m.png',recorte(x))
        cv2.imwrite(f's/{k}/{j:03d}.png',x,[16,1])
    open(f's/{k}/n','w').write(str(len(L)));print(k,'cena',p,q,'->',len(L),'quadros',L[0].shape,flush=True)
BATE=[(4,.6),(27.4,.7),(50.2,1),(65,1),(80.4,.6),(86,.9),(93.7,.7),(102.4,.8),(112,1),(127,1),(137.7,.8),(154.7,.7),(172.7,.7),(180.4,.7),(188,1),(208.4,1),(215.7,.7),(225,1),(240.4,.8),(248,.8),(257,1),(270,.6),(281,1),(289.5,1),(313,.7)]+[(321.7+8.67*i,1 if i%2==0 else .62) for i in range(33)]
_U={}
def tempo(k,c,n):
    """velocidade do clipe: anda sempre e acelera em onda larga na batida, sem tranco"""
    c0,c1=CL[k][4:6]
    if k=='tras':
        f=c/2;x=min(max((f-62)/63,0),1);return float((n-1)*np.interp(f,[62,90,132,165],[0,.38,.86,1]))
    if k in('lado','frj'):return float((c-c0)/(c1-c0)*(n-1))   # cena com dois carros: velocidade constante, sem pulsar
    if k not in _U:
        f=(c0+np.arange((c1-c0)*4+1)/4)/2;v=np.full(len(f),1.)
        for h,g in BATE:v+=max(g-.55,0)*2.2*np.exp(-((f-h-1)/3.2)**2)
        u=np.r_[0,np.cumsum((v[1:]+v[:-1])/2)];_U[k]=u/u[-1]
    return float(np.interp((c-c0)*4,np.arange(len(_U[k])),_U[k]))*(n-1)
def S01(x,a,b):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def cor(x,m,t):
    """fria, asfalto escuro e céu azul-marinho, como na referência"""
    y=x.astype(f32)/255;H,W=y.shape[:2];Y=(np.mgrid[0:H,0:W][0]/H).astype(f32)[...,None];l=(y@f32([.11,.59,.3]))[...,None];car=0 if m is None else cv2.GaussianBlur(m,(0,0),2).astype(f32)[...,None]/255
    if t=='ceu':
        mx=y.max(2,keepdims=True);sat=(mx-y.min(2,keepdims=True))/(mx+.01);ceu=S01(l,.42,.58)*(1-S01(sat,.12,.25))*(1-S01(Y,.40,.46));ceu=cv2.GaussianBlur(cv2.morphologyEx(ceu[...,0],3,np.ones((9,9))),(0,0),2)[...,None]*(1-car)
        g=np.clip(Y/.40,0,1);n=np.clip((cv2.GaussianBlur(l,(0,0),2)[...,None]-.62)*1.1,-.16,.16);azul=(f32([.33,.16,.085])*(1-g)+f32([.58,.46,.38])*g)*(1+n*2.2)
        z=l+(y-l)*.42;z=z*(.80+.10*S01(Y,.95,.5));c=l+(y-l)*.7;c=c*f32([.97,.97,1.])*.92;z=z*(1-car)+c*car;z=z*(1-ceu)+azul*ceu
    elif t=='rua':z=((y-.03)/.95).clip(0,1.05);lz=(z@f32([.11,.59,.3]))[...,None];z=(lz+(z-lz)*.50)*f32([1.05,1.0,.955])*.97;z=np.power(z.clip(0,1.1),1.12)
    elif t in('sol','nublado'):
        b_=(y[...,:1]-y[...,2:]);alto=1-S01(Y,.38,.52)
        if t=='sol':
            q=cv2.resize(y,(W//3,H//3),interpolation=3);g=cv2.cvtColor(q,6);liso=1-S01(np.sqrt(np.maximum(cv2.blur(g*g,(13,13))-cv2.blur(g,(13,13))**2,0)),.010,.030);liso=cv2.resize(cv2.GaussianBlur(liso,(0,0),4),(W,H),interpolation=1)[...,None]*(1-S01(Y,.40,.50))*(1-car);y=y*(1-liso)+cv2.resize(cv2.GaussianBlur(q,(0,0),9),(W,H),interpolation=1)*liso
            z=((y-.13)/.80).clip(0,1.05);lz=(z@f32([.11,.59,.3]))[...,None];z=lz+(z-lz)*(1.0*alto+.62*(1-alto));z=np.power(z.clip(0,1.1),1.28)*(1-car*0);z=z*(1-(1-car)*(.10+.34*(1-S01(Y,0,.46))))*(1+.06*car)*f32([.975,1,1.02])
        else:
            z=((y-.02)/.95).clip(0,1.05);lz=(z@f32([.11,.59,.3]))[...,None];ceu=alto*S01(lz,.42,.62)*(1-car);z=lz+(z-lz)*.60;z=np.power(z.clip(0,1.1),1+.75*ceu)*(1-.20*ceu)*f32([1.04,1,.965]);z=z*(1-.14*car)*f32([.965,1,1.03])
    elif t=='dusk':z=(l+(y-l)*(.62*(1-car)+.35*car))*(f32([1.16,1.0,.90])*(1-car)+f32([1.03,1.,.97])*1.16*car);z=np.power(z.clip(0,1.1),.90)
    elif t=='roda':
        b=cv2.GaussianBlur(cv2.resize(y,(W//4,H//4),interpolation=3),(0,0),7);b=cv2.resize(b,(W,H),interpolation=1);w=1-S01(Y,.60,.68);f=y*(1-w)+b*w;lf=(f@f32([.11,.59,.3]))[...,None];f=(lf+(f-lf)*.55)*f32([1.06,1,.93])*(.42+.33*w);c=l+(y-l)*.30;z=f*(1-car)+c*car*.92
    elif t=='branco':z=np.power(((l+(y-l)*.35)*f32([.955,.97,1.])).clip(0,1),.78);z=z*(1-car)*.66+z*car*.97
    elif t=='farol':z=(l+(y-l)*.45)*f32([1.10,1.0,.93]);z=z*1.08
    elif t=='pedra':z=(l+(y-l)*.70)*f32([1.0,.97,.97])*.86
    elif t=='verde':z=(l+(y-l)*.55)*f32([1.12,.98,.93])*1.12
    elif t=='preto':z=(l+(y-l)*.55)*f32([1.05,1,.95])
    else:z=(l+(y-l)*.52)*f32([1.0,.98,.965]);z=np.power(z.clip(0,1),.84)*1.02;z=z*(1-.10*S01(Y,.42,.7)*(1-car))
    z=np.clip(z,0,1.15);z=np.where(z<.5,.5*np.power(np.maximum(2*z,0),1.14),1-.5*np.power(np.clip(2-2*z,0,1),1.14));return (z*255).clip(0,255).astype(np.uint8)
def quadro(k,c):
    n=int(open(f's/{k}/n').read());f=tempo(k,c,n);i=min(int(f),n-1);j=min(i+1,n-1);w=f-i;W=CL[k][6];x=cv2.imread(f's/{k}/{i:03d}.png');m=cv2.imread(f's/{k}/{i:03d}_m.png',0);h,wd=x.shape[:2]
    if m is not None and m.shape!=(h,wd):m=cv2.resize(m,(wd,h),interpolation=1)
    if w>.02 and j>i:
        y=cv2.imread(f's/{k}/{j:03d}.png');e=540/wd;a,b=[cv2.cvtColor(cv2.resize(v,None,fx=e,fy=e,interpolation=3),6) for v in(x,y)];O=cv2.DISOpticalFlow_create(1);F,R=[cv2.resize(cv2.GaussianBlur(v,(0,0),2),(wd,h),interpolation=1)/e for v in(O.calc(a,b,None),O.calc(b,a,None))];Y,X=np.mgrid[0:h,0:wd].astype(f32);P=(X-F[...,0]*w,Y-F[...,1]*w);N=(X-R[...,0]*(1-w),Y-R[...,1]*(1-w));mi=lambda p,q:cv2.remap(p,*P,1,borderMode=1).astype(f32)*(1-w)+cv2.remap(q,*N,1,borderMode=1).astype(f32)*w
        x=mi(x,y).clip(0,255).astype(np.uint8)
        if m is not None and os.path.exists(f's/{k}/{j:03d}_m.png'):
            m2=cv2.imread(f's/{k}/{j:03d}_m.png',0);m2=m2 if m2.shape==(h,wd) else cv2.resize(m2,(wd,h),interpolation=1);m=mi(m,m2).astype(np.uint8)
    x=cor(x,m,CL[k][9]);H=round(h*W/wd);return (x if wd==W else cv2.resize(x,(W,H),interpolation=2)),(None if m is None else cv2.resize(m,(1080,round(h*1080/wd)),interpolation=3))
ELI=dict(far=((480,967),162,212,-5),rod=((561,956),115,129,0),fq=((282,629),105,168,14),dh=((436,1114),150,156,0))
def rastro(k):
    """pose da peça em cada quadro da FONTE em relação ao 1º (px de 1080), depois passada pro tempo do edit"""
    from scipy.ndimage import gaussian_filter1d as G
    n=int(open(f's/{k}/n').read());md=CL[k][10];im=[cv2.imread(f's/{k}/{j:03d}.png',0) for j in range(n)];q=1080/im[0].shape[1];g=[cv2.createCLAHE(3,(8,8)).apply(cv2.resize(x,(1080,1920),interpolation=2)) for x in im];ms=[cv2.imread(f's/{k}/{j:03d}_m.png',0) for j in range(n)] if CL[k][7]==1 else [None]*n
    if md=='caixa':
        L=[]
        for m in ms:
            m=(cv2.resize(m,(1080,1920),interpolation=3)>128).astype(np.uint8);_,l,s,_=cv2.connectedComponentsWithStats(m);m=l==1+np.argmax(s[1:,4]);r=np.flatnonzero(m.sum(1)>25);c=np.flatnonzero(m.sum(0)>25);L.append((c[0],c[-1],r[0],r[-1]))
        L=G(np.array(L,float),2.5,axis=0,mode='nearest');np.save(f'c/{k}_cx.npy',L);cx=(L[:,0]+L[:,1])/2;cy=(L[:,2]+L[:,3])/2;s=(L[:,3]-L[:,2]);s=s/s[0];T=[np.array([[a,0,x-a*cx[0]],[0,a,y-a*cy[0]],[0,0,1.]]) for a,x,y in zip(s,cx,cy)]
    else:
        T=[np.eye(3)]
        for j in range(1,n):
            z=np.zeros((1920,1080),np.uint8)
            if md=='lente':
                (x,y),rx,ry,an=ELI[k];t=np.linspace(0,2*np.pi,60);P=np.c_[x+rx*1.35*np.cos(t),y+ry*1.35*np.sin(t),np.ones(60)];cv2.fillPoly(z,[np.int32((T[-1]@P.T)[:2].T)],255)
            else:
                z[250:1650,60:1020]=255
                if ms[j-1] is not None:z=cv2.erode((cv2.resize(ms[j-1],(1080,1920))>150).astype(np.uint8)*255,np.ones((15,15)))
            p=cv2.goodFeaturesToTrack(g[j-1],400,.004,7,mask=z);o,a,_=cv2.calcOpticalFlowPyrLK(g[j-1],g[j],p,None,winSize=(31,31),maxLevel=4);r,b,_=cv2.calcOpticalFlowPyrLK(g[j],g[j-1],o,None,winSize=(31,31),maxLevel=4);ok=(a[:,0]>0)&(b[:,0]>0)&(np.hypot(*(p-r)[:,0].T)<1);f=cv2.estimateAffine2D if md=='lente' else cv2.estimateAffinePartial2D;A_,_=f(p[ok],o[ok],ransacReprojThreshold=2.,maxIters=3000);T.append(np.vstack([A_ if A_ is not None else np.eye(3)[:2],[0,0,1]])@T[-1])
        T=G(np.array(T),1.2,axis=0,mode='nearest')
    np.save(f'c/{k}_f.npy',np.array(T));ajusta(k);print(k,n,np.round(T[-1][:2],2).tolist(),flush=True)
CH_=dict(fq={0:((282,629),105,168,14),43:((279,633),105,168,14),85:((274,637),105,169,14)},
 far={0:((480,967),162,212,-5),57:((507,968),164,212,-6),143:((527,969),161,212,-7)},
 rod={0:((561,956),115,129,0),63:((565,943),166,152,0),106:((564,946),172,165,0)},
 dh={0:((436,1114),150,156,0),16:((533,1097),158,155,0),32:((631,1050),152,157,0),49:((676,1021),142,159,0),65:((671,1015),130,160,0),82:((714,1004),117,165,0)})
def mapa(E):
    (x,y),a,b,g=E;r=np.radians(g);return np.array([[a*np.cos(r),-b*np.sin(r),x],[a*np.sin(r),b*np.cos(r),y],[0,0,1.]])
def ajusta(k):
    """passa a pose da fonte pro tempo do edit; CH_ = elipses conferidas a olho, corrigem a deriva"""
    T=np.load(f'c/{k}_f.npy');n=len(T);c0,c1=CL[k][4:6]
    if os.path.exists(f'c/{k}_e.npy'):T=np.load(f'c/{k}_e.npy')
    elif k in CH_:
        K=sorted(CH_[k]);E0=np.linalg.inv(mapa(ELI[k]));D=[mapa(CH_[k][j])@E0@np.linalg.inv(T[min(j,n-1)]) for j in K];T=np.array([np.array([[np.interp(j,K,[d[a,b] for d in D]) for b in range(3)] for a in range(3)])@T[j] for j in range(n)])
    o=[]
    for c in range(c0,c1+1):f=tempo(k,c,n);i=min(int(f),n-1);j=min(i+1,n-1);o.append(T[i]*(1-f+i)+T[j]*(f-i))
    np.save(f'c/{k}.npy',np.array(o))
if __name__=='__main__':
    a=sys.argv[1]
    if a=='fonte':
        for k in sys.argv[2:]:fonte(k)
    elif a=='rastro':
        cv2.setNumThreads(1)
        for k in sys.argv[2:]:rastro(k)
    elif a=='ajusta':
        for k in sys.argv[2:]:ajusta(k)
    elif a=='quadros':
        cv2.setNumThreads(1);i,n=int(sys.argv[2]),int(sys.argv[3]);L=[(k,c) for k in (sys.argv[4:] or CL) for c in range(CL[k][4],CL[k][5]+1)]
        for k,c in L[i::n]:
            if os.path.exists(f'c/{k}/{c}.jpg') and not os.environ.get('REF'):continue
            os.makedirs(f'c/{k}',exist_ok=True);x,m=quadro(k,c)
            if m is not None:cv2.imwrite(f'c/{k}/{c}_m.png',m)
            cv2.imwrite(f'c/{k}/{c}.jpg',x,[1,95])
