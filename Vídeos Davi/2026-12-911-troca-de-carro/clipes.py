"""prepara os clipes no tempo do edit (60 q/s): quadro do meio por fluxo, ampliação, recorte, cor e rastro
python3 ed/clipes.py cortes | fonte nome | quadros nome i n | rastro nome   (rodar na pasta que tem v/ com os .mp4)"""
import cv2,numpy as np,os,sys
f32=np.float32
A,B_,J1,J2,Q,D,R3='7700308512135597345','7018541407954619654','7506181197362384174','7513960417094339882','7720596114709253409','7450555977369210145','7693873063808503073'
# nome:(vídeo, de, até (s), espelha, quadro do edit de, até, largura, recorte, amplia, cor)
CL=dict(
 far=('7593254025483635975',5.46,6.38,1,0,150,1728,1,1,'branco'),
 tras=(A,6.62,8.30,0,124,330,1620,1,0,'ceu'),
 rod=(B_,25.75,28.2,0,268,420,1728,1,1,'roda'),
 fre=(A,2.45,4.35,0,368,460,1296,1,0,'ceu'),
 fre2=(A,3.4,4.4,0,556,590,1296,1,0,'ceu'),
 tqa=(A,.05,1.0,1,446,524,1296,1,0,'ceu'),
 tqb=(A,1.0,1.8,0,508,572,1296,1,0,'ceu'),
 tqc=(A,.6,2.1,1,574,640,1296,1,0,'ceu'),
 jz=(J1,16.3,20.9,0,576,662,1296,1,0,'prata'),
 lado=(J2,23.55,24.95,0,636,734,1620,0,0,'prata'),
 frj=(J1,14.75,16.1,0,668,772,1296,1,0,'prata'),
 tl=(J2,20.65,21.5,1,704,870,1512,1,0,'prata'),
 fq=(Q,3.42,3.63,0,772,936,1728,0,2,'farol'),
 ct=(J2,2.45,3.6,0,848,904,1296,0,0,'prata'),
 fr=(J2,18.65,19.8,0,884,1066,1296,1,0,'prata'),
 dh=(D,10.98,11.42,0,956,1074,1728,0,2,'pedra'),
 tb=(J2,0,2.35,0,1048,1124,1296,0,0,'prata'),
 frb=(J1,20.4,21.3,0,1108,1140,1296,0,0,'prata'),
 pn=(Q,16.5,17.2,0,1126,1164,1296,0,0,'preto'),
 rv=(J2,17.65,18.6,1,1148,1180,1296,0,0,'prata'),
 ae=(R3,3.9,5.3,0,1164,1194,1296,0,2,'verde'),
 vl=(J2,14.7,15.75,0,1180,1206,1296,0,0,'preto'))
def ler(i,a,b):
    v=cv2.VideoCapture(f'v/{i}.mp4');f=v.get(5);n=int(a*f);v.set(1,n);o=[]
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
def amplia(x,W,leve=0):
    if leve:
        a=cv2.resize(x,(W,round(x.shape[0]*W/x.shape[1])),interpolation=4).astype(f32);return (a+(a-cv2.GaussianBlur(a,(0,0),1.8))*.8).clip(0,255).astype(np.uint8)
    s=ses('esr.onnx');h,w=x.shape[:2];n=256;p=12;o=np.zeros((h*4,w*4,3),np.uint8);X=cv2.copyMakeBorder(x,p,p,p,p,2)
    for y in range(0,h,n-2*p):
        for a in range(0,w,n-2*p):
            y0,a0=min(y,h+2*p-n),min(a,w+2*p-n);t=X[y0:y0+n,a0:a0+n][...,::-1].astype(f32)/255;r=(s.run(None,{s.get_inputs()[0].name:t.transpose(2,0,1)[None]})[0][0].transpose(1,2,0)[...,::-1]*255).clip(0,255)[p*4:-p*4,p*4:-p*4];hh,ww=min(r.shape[0],h*4-y0*4),min(r.shape[1],w*4-a0*4);o[y0*4:y0*4+hh,a0*4:a0*4+ww]=r[:hh,:ww]
    H=round(h*W/w);a=cv2.resize(o,(W,H),interpolation=3).astype(f32);b=cv2.resize(x,(W,H),interpolation=2).astype(f32);return (a*.7+b*.3).clip(0,255).astype(np.uint8)
def fonte(k):
    i,a,b,esp,c0,c1,W,rec,amp,_=CL[k];L,f=ler(i,a,b);p,q=corta(L);L=L[p:q]
    if len(L)>9:L=L[2:-2]
    n=c1-c0;st=max(1,int(len(L)/(n/2)));L=L[::st];os.makedirs(f's/{k}',exist_ok=True)
    for j,x in enumerate(L):
        if esp:x=x[:,::-1].copy()
        if rec:cv2.imwrite(f's/{k}/{j:03d}_m.png',recorte(x))
        cv2.imwrite(f's/{k}/{j:03d}.png',amplia(x,W,amp==2) if amp else x,[16,1])
    open(f's/{k}/n','w').write(str(len(L)));print(k,'cena',p,q,'->',len(L),'quadros',L[0].shape,flush=True)
def tempo(k,c,n):
    c0,c1=CL[k][4:6];u=min(max((c-c0)/(c1-c0),0),1)
    if k=='jz':u=.13*u/.45 if u<.45 else .13+.87*((u-.45)/.55)**1.5;u=.19+.81*u
    if k=='frj':u*=.40
    return u*(n-1)
def S01(x,a,b):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def cor(x,m,t):
    """fria, asfalto escuro e céu azul-marinho, como na referência"""
    y=x.astype(f32)/255;H,W=y.shape[:2];Y=(np.mgrid[0:H,0:W][0]/H).astype(f32)[...,None];l=(y@f32([.11,.59,.3]))[...,None];car=0 if m is None else cv2.GaussianBlur(m,(0,0),2).astype(f32)[...,None]/255
    if t=='ceu':
        mx=y.max(2,keepdims=True);sat=(mx-y.min(2,keepdims=True))/(mx+.01);ceu=S01(l,.42,.58)*(1-S01(sat,.12,.25))*(1-S01(Y,.40,.46));ceu=cv2.GaussianBlur(cv2.morphologyEx(ceu[...,0],3,np.ones((9,9))),(0,0),2)[...,None]*(1-car)
        g=np.clip(Y/.40,0,1);n=np.clip((cv2.GaussianBlur(l,(0,0),2)[...,None]-.62)*1.1,-.16,.16);azul=(f32([.33,.16,.085])*(1-g)+f32([.58,.46,.38])*g)*(1+n*2.2)
        z=l+(y-l)*.42;z=z*(.80+.10*S01(Y,.95,.5));c=l+(y-l)*.7;c=c*f32([.97,.97,1.])*.92;z=z*(1-car)+c*car;z=z*(1-ceu)+azul*ceu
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
        if m is not None:
            m2=cv2.imread(f's/{k}/{j:03d}_m.png',0);m2=m2 if m2.shape==(h,wd) else cv2.resize(m2,(wd,h),interpolation=1);m=mi(m,m2).astype(np.uint8)
    x=cor(x,m,CL[k][9]);H=round(h*W/wd);return (x if wd==W else cv2.resize(x,(W,H),interpolation=2)),(None if m is None else cv2.resize(m,(1080,round(h*1080/wd)),interpolation=3))
def rastro(k):
    """pose do carro em cada quadro em relação ao primeiro (px de 1080)"""
    c0,c1=CL[k][4:6];g=lambda c:cv2.createCLAHE(3,(8,8)).apply(cv2.resize(cv2.imread(f'c/{k}/{c}.jpg',0),(1080,1920),interpolation=3));T=[np.eye(3)];p0=g(c0)
    for c in range(c0+1,c1+1):
        n=g(c);m=cv2.imread(f'c/{k}/{c-1}_m.png',0);z=np.zeros((1920,1080),np.uint8);z[250:1650,60:1020]=255
        if m is not None:z=cv2.erode((cv2.resize(m,(1080,1920))>150).astype(np.uint8)*255,np.ones((15,15)))
        p=cv2.goodFeaturesToTrack(p0,500,.005,8,mask=z);o,s,_=cv2.calcOpticalFlowPyrLK(p0,n,p,None,winSize=(25,25));r,s2,_=cv2.calcOpticalFlowPyrLK(n,p0,o,None,winSize=(25,25));ok=(s[:,0]>0)&(s2[:,0]>0)&(np.hypot(*(p-r)[:,0].T)<.6);A_,_=cv2.estimateAffinePartial2D(p[ok],o[ok],ransacReprojThreshold=1.2,maxIters=3000);T.append(np.vstack([A_ if A_ is not None else np.eye(3)[:2],[0,0,1]])@T[-1]);p0=n
    from scipy.ndimage import gaussian_filter1d as G
    T=G(np.array(T),1.5,axis=0,mode='nearest');np.save(f'c/{k}.npy',T);print(k,'fim',np.round(T[-1][:2],2).tolist(),flush=True)
if __name__=='__main__':
    a=sys.argv[1]
    if a=='fonte':
        for k in sys.argv[2:]:fonte(k)
    elif a=='rastro':
        cv2.setNumThreads(1)
        for k in sys.argv[2:]:rastro(k)
    elif a=='quadros':
        cv2.setNumThreads(1);i,n=int(sys.argv[2]),int(sys.argv[3]);L=[(k,c) for k in (sys.argv[4:] or CL) for c in range(CL[k][4],CL[k][5]+1)]
        for k,c in L[i::n]:
            if os.path.exists(f'c/{k}/{c}.jpg') and not os.environ.get('REF'):continue
            os.makedirs(f'c/{k}',exist_ok=True);x,m=quadro(k,c)
            if m is not None:cv2.imwrite(f'c/{k}/{c}_m.png',m)
            cv2.imwrite(f'c/{k}/{c}.jpg',x,[1,95])
