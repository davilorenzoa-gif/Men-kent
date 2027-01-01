import cv2,numpy as np,sys,subprocess,pickle,glob
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from plano import S
cv2.setNumThreads(1);W=1440;E=W/1080;REF=cv2.BORDER_REFLECT_101;N=2651
CAM=pickle.load(open("cam.pkl","rb"));P={s[0]:s for s in S};INI={s[0]:s[1] for s in S};INI["mo"]=463;INI["g2b"]=1988;INI["g2"]=1988
REFQ=np.load("../orig270.npy",mmap_mode="r");LU=np.float32([.114,.587,.299])
L=lambda x,a,b:float(np.interp(x,a,b));gb=lambda a,s:cv2.GaussianBlur(a,(0,0),s*E) if s>.25 else a
@lru_cache(None)
def meta(n): return sorted([dict(pickle.load(open(f,"rb")),n=n) for f in glob.glob(f"cl/{n}_*.pkl")],key=lambda d:d["t"][0])
@lru_cache(12)
def im(n,i,p=None):
    import os
    g=f"cl/{n}_{i:05d}_{p}.jpg";f=cv2.imread(g if p is not None and os.path.exists(g) else f"cl/{n}_{i:05d}.jpg");d=meta(n)[0];x0,y0,x1,y1=lim(n)
    if n=="g4": f=limpa(f,d)
    if n!="mo": f=f[y0:y1,x0:x1]
    return f.astype(np.float32)
PK={s[0]:s[3] for s in S};PK["g2b"]="emvr"
LIM={"shin":(0,352,576,672),"tonyb":(0,424,1080,1496),"fr1":(0,284,720,996),"fr4":(0,284,720,996),"emvr":(54,235,1026,1204),"yy8":(0,146,576,716)}   # area limpa de cada fonte (sem barra nem texto)
def lim(n):
    d=meta(n)[0];L_=LIM.get(PK.get(n),(0,0,9999,9999));return [max(0,int((L_[0]-d["x0"])*d["k"])),max(0,int((L_[1]-d["y0"])*d["k"])),max(1,int((L_[2]-d["x0"])*d["k"])),max(1,int((L_[3]-d["y0"])*d["k"]))]
def limpa(f,d):      # apaga a legenda queimada da fonte do sorriso
    a,b=[int((y-d["y0"])*d["k"]) for y in(462,553)];r=f[a:b];l=r.min(2);sat=r.max(2).astype(int)-l;m=((l>120)|((r.max(2)>150)&(sat>90))).astype(np.uint8)*255;m=cv2.dilate(m,np.ones((29,29),np.uint8))
    s=.4;R=cv2.inpaint(cv2.resize(r,None,fx=s,fy=s,interpolation=3),cv2.resize(m,None,fx=s,fy=s,interpolation=0),9,cv2.INPAINT_NS);R=cv2.GaussianBlur(R,(0,0),3);R=cv2.resize(R,(r.shape[1],r.shape[0]));w=cv2.GaussianBlur(m.astype(np.float32)/255,(0,0),3)[...,None];w=np.clip(w*1.7,0,1);f=f.copy();f[a:b]=np.uint8(np.clip(r*(1-w)+R*w,0,255));return f
DIS=cv2.DISOpticalFlow_create(2)
@lru_cache(6)
def flx(n,i,j,p):
    A,B=im(n,i,p),im(n,j,p);h,w=A.shape[:2];k=520/max(h,w);a,b=[cv2.cvtColor(cv2.resize(np.uint8(x),None,fx=k,fy=k,interpolation=3),6) for x in(A,B)]
    return [cv2.resize(cv2.GaussianBlur(DIS.calc(x,y,None),(0,0),1.5),(w,h))/k for x,y in((a,b),(b,a))]
def cru(n,x):       # quadro da fonte num instante quebrado, com fluxo optico; devolve imagem e o recorte
    D=[d for d in meta(n)];d=min(D,key=lambda d:0 if d["t"][0]<=x<=d["t"][-1] else min(abs(d["t"][0]-x),abs(d["t"][-1]-x)));t=d["t"];pt=t[0]
    if len(t)==1: return im(n,t[0],pt),d
    i=int(np.clip(np.searchsorted(t,x,side="right")-1,0,len(t)-2));a,b=t[i],t[i+1];u=float(np.clip((x-a)/(b-a),0,1));A=im(n,a,pt)
    if u<.05: return A,d
    B=im(n,b,pt)
    if B.shape!=A.shape: return A,d
    if u>.95: return B,d
    if np.abs(cv2.resize(A,(48,48),interpolation=3)-cv2.resize(B,(48,48),interpolation=3)).mean()>(9 if n=="mo" else 30): return (A*(1-u)+B*u if n=="mo" else (A if u<.5 else B)),d     # corte do filme: fusao, como na referencia
    f,h=flx(n,a,b,pt);hh,ww=A.shape[:2];YY,XX=np.mgrid[0:hh,0:ww].astype(np.float32)
    p=cv2.remap(A,XX-f[...,0]*u,YY-f[...,1]*u,1,borderMode=REF);q=cv2.remap(B,XX-h[...,0]*(1-u),YY-h[...,1]*(1-u),1,borderMode=REF)
    e=cv2.GaussianBlur(np.abs(p-q).mean(2),(0,0),5);k=np.clip((e-9)/14,0,1)[...,None];m=u*(1-k)+k*float(u>.5);return p*(1-m)+q*m,d
import os
def _corr():
    if not os.path.exists("fecha.pkl") or os.environ.get("CRU"): return {}
    R=pickle.load(open("fecha.pkl","rb"));o={}
    for n,O in R.items():
        if len(O)<5 or n=="c2": continue
        O=np.array(O);c=CAM[n].copy();a=INI[n];x=np.arange(len(c))+a
        for j,i in((1,1),(2,2),(3,3),(4,4)):
            b=np.interp(O[:,0],x,c[:,j]);d=O[:,i]-b
            c[:,j]+=np.interp(x,O[:,0],d)
        c=np.concatenate([c,np.interp(x,O[:,0],O[:,5])[:,None]],1);o[n]=c
    return o
CR=_corr()
def par(n,q):
    if n in CR:
        c=CR[n];x=np.clip(q-INI[n],0,len(c)-1);i=int(min(x,len(c)-2));u=x-i;a,b=c[i][:5],c[i+1][:5];return a*(1-u)+b*u if abs(a[3]-b[3])<.35 and abs(a[1]-b[1])<120 else (a if u<.5 else b)
    return par0(n,q)
def par0(n,q):
    c=CAM[n];x=np.clip(q-INI[n],0,len(c)-1);i=int(min(x,len(c)-2)) if len(c)>1 else 0;u=x-i;a,b=c[i],c[min(i+1,len(c)-1)]
    if abs(a[1]-b[1])>60 or abs(a[3]-b[3])>.25: return a if u<.5 else b      # corte dentro da cena
    return a*(1-u)+b*u
def dentro(p,d,l):     # segura o enquadramento dentro da area limpa da fonte
    p=np.array(p,float);t=np.radians(abs(p[4]));k=d["k"];w,h=(l[2]-l[0])/k,(l[3]-l[1])/k;f=1080*(np.cos(t)+np.sin(t));z=np.exp(p[3]);z=min(z*1.13,max(z,f/min(w,h)*(.87 if d.get("n") in CR else 1)));p[3]=np.log(z);e=f/2/z
    X0,Y0=d["x0"]+l[0]/k,d["y0"]+l[1]/k

    if d.get("n")=="f2": X0-=22;w+=22;Y0-=12;h+=24
    if d.get("n") in CR: g=e*{"f2":.02,"a4":.02}.get(d["n"],.08);X0-=g;w+=2*g;Y0-=g;h+=2*g
    for i,o,s in((1,X0,w),(2,Y0,h)): p[i]=o+s/2 if 2*e>=s else min(max(p[i],o+e),o+s-e)
    return p
def mat(p,d,lado=W,dx=0,dy=0,dz=1,dr=0):
    n=d.get("n");k=d["k"];l=lim(n) if n!="mo" else (0,0)
    if n!="mo": h,w=im(n,d["t"][0]).shape[:2];p=dentro(p,d,(l[0],l[1],l[0]+w,l[1]+h))
    d=dict(d,x0=d["x0"]+l[0]/k,y0=d["y0"]+l[1]/k);z=np.exp(p[3])*lado/1080/k*dz;M=cv2.getRotationMatrix2D(((p[1]-d["x0"])*k,(p[2]-d["y0"])*k),-(p[4]+dr),z);M[0,2]+=lado/2-(p[1]-d["x0"])*k+dx*lado;M[1,2]+=lado/2-(p[2]-d["y0"])*k+dy*lado;return M
# entrada de cada cena do refrao e de cada Peter: tranco que assenta (medido quadro a quadro)
CH={n:s[1] for n,s in P.items() if n[0] in "fgh" and n not in("f8","g1","g2")};CH.update(a1=0,b1=153,c1=307,g2=2027)
def tranco(n,q):
    k=q-CH[n] if n in CH and n not in CR else 99
    if k>=7 or k<0: return 0,0,1,0
    d=np.exp(-max(0,k-1.5)/1.25);return .085*d,.045*d,1+.05*d,(1.2 if (P[n][1]//39)%2 else -1.2)*d
def fig(n,q,lado=W,nitido=1):
    p=par(n,q);A,d=cru(n,p[0]);M0=[mat(par(n,x),d,lado,*tranco(n,x)) for x in(q-.45,q+.45)];h,w=A.shape[:2]
    pts=np.float32([[0,0,1],[lado,0,1],[0,lado,1],[lado,lado,1],[lado/2,lado/2,1]]).T;src=cv2.invertAffineTransform(M0[0])@pts;mv=np.abs((M0[1]@np.vstack([src,np.ones(5)]))-pts[:2]).max()*1440/lado
    K=1 if mv<1.6 else int(min(22,4+mv/6));o=0
    for j in range(K):
        x=q if K==1 else q+(.9 if q-CH.get(n,-99)<7 or n=="mo" else .5)*(j/(K-1)-.5);o=o+cv2.warpAffine(A,mat(par(n,x),d,lado,*tranco(n,x)),(lado,lado),flags=cv2.INTER_LANCZOS4 if K==1 else 1,borderMode=REF)/K
    return o
def risco(a,ang,n):
    n*=E;lado=a.shape[0];D=int(lado*1.5);s=.5;R=cv2.getRotationMatrix2D((lado/2,lado/2),ang,s);R[:,2]+=D/2-lado/2
    b=cv2.warpAffine(a,R,(D,D),flags=1,borderMode=REF);k1,k2=max(1,int(n*s)),max(1,int(n*s*.45));b=cv2.blur(cv2.blur(b,(k1,1)),(k2,1));return cv2.warpAffine(b,cv2.invertAffineTransform(R),(lado,lado),flags=1)
RV=[(47,620),(-18,380),(-4,140),(-6,85),(-8,40)]     # estouro descendo, risco subindo, tremida
def nit(a,f=1): return a+f*(.42*(a-cv2.GaussianBlur(a,(0,0),1.5))+.30*(a-cv2.GaussianBlur(a,(0,0),4.5)))
def nitd(a):     # dialogo: a fonte e macia, entao mais contraste local em raio medio, com teto
    d=1.25*(a-cv2.GaussianBlur(a,(0,0),2.2))+1.2*(a-cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//2,W//2),interpolation=3),(0,0),3),(W,W)))+.45*(a-cv2.resize(cv2.GaussianBlur(cv2.resize(a,(W//4,W//4),interpolation=3),(0,0),4.5),(W,W)));return a+30*np.tanh(d/30)
PC=np.array([.5,2,5,10,18,28,38,48,58,68,78,86,92,96,98.5,99.6])
def curva(a,q,m=None,forca=1,r=None,de=None):      # luz e cor do quadro equivalente da referencia, canal por canal
    s=cv2.resize(a if de is None else de,(270,270),interpolation=3);r=np.array(REFQ[int(q)]).astype(np.float32) if r is None else r;o=np.empty_like(a);v=np.arange(-40,300,dtype=np.float32)
    for c in range(3):
        x,y=[np.percentile(z[...,c][m] if m is not None else z[...,c],PC) for z in(s,r)];x=np.maximum.accumulate(x+np.arange(len(PC))*.12)
        g=np.interp(v,np.concatenate([[x[0]-20],x,[max(x[-1]+20,270)]]),np.concatenate([[max(0,y[0]-14)],y,[min(258,y[-1]+(18 if y[-1]>60 else 40))]]));i=np.clip(g,0,258)
        w=np.exp(-.5*(np.arange(-9,10)/3.5)**2);i=np.convolve(np.pad(i,9,"edge"),w/w.sum(),"valid");o[...,c]=np.interp(a[...,c],v,i)
    return a*(1-forca)+o*forca
TX=np.ones((270,270),bool);TX[138:176,55:215]=0;TX2=np.ones((270,270),bool);TX2[150:180,40:230]=0;TX3=np.ones((270,270),bool);TX3[198:250,60:210]=0
def masc(q):
    if q<740: return TX
    if q<976: return TX2
    if 1052<=q<1222: return TX3
FN=dict(g8=.8,g4=2,a3=.8,g2=2,g5=1.8,h2=1.2,c1=1,h7=1,a1=1.9,a4=1.5,f2=1.5,f4=1.5,f5=1.5)
RUIM={"g7","h9"}
@lru_cache(None)
def refmedia(n): a,b=P[n][1]+7,P[n][2]-2;return np.concatenate([np.array(REFQ[q]) for q in range(a,b,6)][:5],0)[::2,::2].astype(np.float32)
MC={};SEG=[463,571,761,821,955,1330,1713]
def chave(n,q): return n if n!="mo" else f"mo{max(s for s in SEG if s<=q)}"
def mkl(X,Y):
    mx,my=X.mean(0),Y.mean(0);I=np.eye(3)*6;A,B=np.cov(X.T)+I,np.cov(Y.T)+I      # transporte otimo de cor: iguala media e covariancia, nao depende de alinhamento
    def rz(M,p): w,v=np.linalg.eigh(M);return (v*np.maximum(w,1e-6)**p)@v.T
    a5,a_5=rz(A,.5),rz(A,-.5);K=a_5@rz(a5@B@a5,.5)@a_5;T=np.zeros((4,3));T[:3]=K;T[3]=(my-mx@K)/20;return T
def matriz(n,q):      # ajuste fino de cor: 3x4 por minimos quadrados contra a referencia, mesma geometria
    import os
    c=chave(n,q)
    if c in MC: return MC[c]
    p=f"mc/{c}.npy"
    if os.path.exists(p): MC[c]=np.load(p);return MC[c]
    a,b=(P[n][1],P[n][2]) if n!="mo" else (int(c[2:]),SEG[SEG.index(int(c[2:]))+1]);X=[];Y=[]
    if n=="mo" and a==955: a=1224
    if n=="mo" and a==463: a=486
    for x in np.linspace(a+(b-a)*.3,b-(b-a)*.2,5).astype(int):
        s=curva(nit(fig(n,x)) if n!="mo" else nitd(fig(n,x)),x,masc(x) if n=="mo" else None);s=cv2.GaussianBlur(cv2.resize(s,(270,270),interpolation=3),(0,0),3);r=cv2.GaussianBlur(np.array(REFQ[x]).astype(np.float32),(0,0),3)
        m=masc(x) if n=="mo" else None;m=np.ones((270,270),bool) if m is None else m;m=m&(r.max(2)<250)&(s.max(2)<250);m[:8]=m[-8:]=0;X.append(s[m][::5]);Y.append(r[m][::5])
    X,Y=np.concatenate(X).astype(float),np.concatenate(Y).astype(float);T=mkl(X,Y)
    MC[c]=T;os.makedirs("mc",exist_ok=True);np.save(p,T);return T
def ajusta(a,n,q,f=1):
    T=matriz(n,q).astype(np.float32);b=a.reshape(-1,3)@T[:3]+20*T[3];b=b.reshape(a.shape);w=np.clip((250-a.max(2,keepdims=True))/20,0,1)*f;b=a*(1-w)+b*w;s=SAT.get(n,1)
    if n=="a1": v=np.clip((b[...,2]-b[...,1]-25)/45,0,1);b[...,0]-=v*.75*np.maximum(b[...,0]-b[...,1]*.9,0);b[...,:2]*=(1-.22*v)[...,None]
    g=(b@LU)[...,None];return b if s==1 else g+(b-g)*s
SAT=dict(f4=.9,f5=.9,c2=1.35)
def cena(n,q,f=1):
    a=fig(n,q);k=q-CH[n] if n in CH else 99
    if 0<=k<5: a=risco(a,*RV[k])
    if n=="mo": return ajusta(curva(nitd(a),q,masc(q)),n,q)
    if n in RUIM and k>=2:
        w=min(1,(k-1)/8);z=nit(a,f*min(1,k/5));return curva(z,q,r=refmedia(n),forca=.35 if n=="g7" else .6)*w+curva(z,q)*(1-w)
    if n in('f4','f5') and k>=2: w=min(1,(k-1)/8);z=nit(a,f*1.4*min(1,k/5));return ajusta(curva(z,1735,de=nit(fig('f1',1735),1.4)),'f1',1735)*w+curva(z,q)*(1-w)
    a=nit(a,f*FN.get(n,1.25) if k>=5 else 0)
    if n in CX:
        r=np.array(REFQ[CX[n]])[93:216,73:197].astype(np.float32);a=curva(a,q,r=r);X=cv2.resize(a,(124,123),interpolation=3).reshape(-1,3).astype(float);Y=r.reshape(-1,3).astype(float);T=mkl(X,Y).astype(np.float32);return a@T[:3]+20*T[3]
    return ajusta(curva(a,q),n,q,min(1,.4+.12*k))
CX=dict(f8=1966,g1=1983,g2b=2005)
# --- TV desligando
YO,XO=np.mgrid[0:W,0:W].astype(np.float32)
def tv(k,y0=.5735):      # k=0 linha com clarao; depois a linha encolhe ate um ponto
    d=np.abs(YO-W*y0)/E
    if k<=0: l=np.exp(-(d/11)**2)*230+np.exp(-d/45)*60+np.exp(-d/420)*96;return np.repeat(np.clip(l,0,255)[...,None],3,2)
    if k>=17: return np.zeros((W,W,3),np.float32)
    h=np.interp(k,[1,3,5,7,8,9,10,11,12,13,14,15,16],[760,760,760,740,680,520,360,230,150,95,64,42,26]);g=np.interp(k,[1,4,8,10,12,14,16],[13,12.5,10.5,10,9.5,8,5]);u=np.abs(XO-W/2)/E
    perf=np.clip(1-(u/h)**2,0,1)**(.55 if k<7 else 2.2);l=255*np.clip((g*np.maximum(perf,0)-d)/1.6+.5,0,1)*(perf>0)+np.exp(-(d/9)**2)*70*np.clip(1-u/(h*1.02),0,1)
    return np.repeat(np.clip(l*(1 if k<15 else .7),0,255)[...,None],3,2)
# --- letras
F=lambda t,s:ImageFont.truetype(t,int(round(s*E)))
AR="/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf";AN="/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf";BA="../fnt/bruno-ace.ttf"
def escreve(t,x,y,tam,esp,fonte=AR,ital=0,larg=1,peso=0):     # mascara 0..1; x,y em 1080, y = centro das maiusculas
    f=F(fonte,tam);I=Image.new("L",(W,W));d=ImageDraw.Draw(I);px=W*.08;b=d.textbbox((0,0),"H",font=f)
    pos=[]
    for c in t: d.text((px,W/2-(b[1]+b[3])/2),c,font=f,fill=255,stroke_width=int(round(peso*E)),stroke_fill=255);pos.append(px);px+=d.textlength(c,font=f)+esp*E
    wd=px-esp*E-W*.08;a=np.array(I).astype(np.float32)/255;M=np.float32([[larg,-ital,x*E-larg*W*.08+ital*W/2],[0,1,y*E-W/2]]);return cv2.warpAffine(a,M,(W,W),flags=1),wd*larg/E,[x+(p-W*.08)*larg/E for p in pos]
# legenda: texto, y, nascimento de cada palavra, varredura de saida, espacamento inicial
LG=[("NOW YOU",618,(462,473),(499,531),-1.7),("GOT IT",645,(483,497),(514,541),-1.4),("PETER 1, PETER 2,",619,(527,540,556,571),(672,735),-1.1),("PETER 3",662,(645,677),(693,727),-1.2),("WAIT WAIT WAIT WAIT WAIT",662,(733,740,749,758,766),(783,820),-1.1),("I LOVE YOU GUYS",662,(880,886,895,906),(968,995),-1.2)]
sm=lambda x:(lambda u:u*u*(3-2*u))(min(1,max(0,x)))
def brilho(a,m,f=1,op=1):
    g=cv2.GaussianBlur(m,(0,0),5*E)*.55;p=cv2.resize(cv2.GaussianBlur(cv2.resize(m,(W//8,W//8),interpolation=3),(0,0),4.2*E),(W,W));p2=cv2.resize(cv2.GaussianBlur(cv2.resize(m,(W//16,W//16),interpolation=3),(0,0),4.6*E),(W,W))
    a=a+(np.float32([246,244,244])-a)*np.clip((g+p*1.15+p2*1.5)*f,0,.62)[...,None];return a*(1-m[...,None]*op)+np.float32([252,252,252])*m[...,None]*op
def legendas(a,q):
    T=np.zeros((W,W),np.float32)
    for t,y,nas,(s0,s1),e0 in LG:
        if not nas[0]<=q<s1+8: continue
        f=F(AR,36);esp=e0+.073*(q-nas[0]);cw=[f.getlength(c)/E for c in t];wd=sum(cw)+esp*(len(t)-1);x=540-wd/2;I=Image.new("L",(W*2,int(80*E)*2));d=ImageDraw.Draw(I);f2=F(AR,72);w=0;b=d.textbbox((0,0),"H",font=f2)
        for i,c in enumerate(t):
            if c==" ": w+=1
            else:
                nasce=sm((q-nas[w]-1)/8);sai=1-sm((q-(s0+(s1-s0)*(x-(540-wd/2))/wd)+16)/36);al=nasce*sai
                if al>.01: d.text((x*E*2,int(40*E)*2-(b[1]+b[3])/2),c,font=f2,fill=int(255*al))
            x+=cw[i]+esp
        m=cv2.resize(np.array(I),(W,int(80*E)),interpolation=3).astype(np.float32)/255;y0=int((y-40)*E);T[y0:y0+m.shape[0]]=np.maximum(T[y0:y0+m.shape[0]],m)
    return brilho(a,T) if T.max()>0 else a
@lru_cache(None)
def letreiro():
    def linha(t,x0,x1,y,tam,fonte,ital,peso,cont=0):
        m,w,_=escreve(t,0,y,tam,0,fonte,0,1,peso);u=(x1-x0)/w
        def f(p): z,_,_=escreve(t,x0,y,tam,0,fonte,ital,u,p);return z
        if cont: g=f(peso+2.0);return np.clip(g-f(peso-.2),0,1)
        return f(peso)
    return linha("PARKER",400,692,877,35,BA,.22,.45),np.maximum(linha("THE THREE",503,577,849,19,AN,0,.2),linha("SPIDER-MEN",362,728,878,36,BA,.22,1.0,1))
def titulo(a,q):
    if not 1054<=q<1217: return a
    y=L(q,[1054,1064,1078,1084,1090,1096,1104,1116,1124,1130,1138,1150,1158,1164,1176,1188,1217],[924,913,905,896,864,839,828,829,842,869,904,915,913,904,848,826,826]);h=198*(sm((q-1053)/16) if q<1100 else 1-sm((q-1190)/26))
    if h<2: return a
    l=(np.clip((3.6-np.abs(YO/E-y))/.8+.5,0,1)*np.clip((h-np.abs(XO/E-543))/.8+.5,0,1)).astype(np.float32);A,B=letreiro();T=l.copy()
    if 1084<=q<1133: T=np.maximum(T,A*np.clip((YO/E-y)/1.5,0,1).astype(np.float32))
    if 1125<=q<1180: T=np.maximum(T,B*np.clip((y-YO/E)/1.5,0,1).astype(np.float32))
    return brilho(a,T,1.25)
# --- molduras sobre o ceu estrelado
_r=np.random.default_rng(3);EST=_r.random((210,4))
@lru_cache(None)
def ceu():
    c=np.zeros((W,W),np.float32)
    for x,y,b,s in EST: cv2.circle(c,(int(x*W*8),int(y*W*8)),int((1.5+2.3*s**5)*E*8),float(130+125*b**1.2),-1,16,3)
    return np.repeat((cv2.GaussianBlur(c,(0,0),.6))[...,None],3,2)
@lru_cache(4)
def miolo(n,q): return cena(n,q,.8)
def caixa(fundo,n,q,x0,y0,lado,borr=0,bra=0):
    m=miolo(n,q) if n!="g1" else miolo(n,1985);l=max(4,int(round(lado*E)));b=max(2,int(round(6*E)));t=cv2.resize(m,(l,l),interpolation=3);t[:b]=t[-b:]=252;t[:,:b]=t[:,-b:]=252
    c=np.zeros((W+2*W,W*3,3),np.float32) if 0 else None;Ma=np.float32([[1,0,x0*E],[0,1,y0*E]]);al=cv2.warpAffine(np.ones((l,l),np.float32),Ma,(W,W),flags=1);im_=cv2.warpAffine(t,Ma,(W,W),flags=1)
    if borr>1: k=(int(borr*E),1);al,im_=cv2.blur(al,k),cv2.blur(im_,k);al2=np.clip(al*12,0,1);im_=im_+252*(al2-al)[...,None];al=al2
    im_=im_*(1-bra)+252*bra*al[...,None]
    fundo=fundo+255*np.clip(cv2.GaussianBlur(cv2.resize(al,(W//4,W//4)),(0,0),3*E).repeat(4,0).repeat(4,1)-al,0,1)[...,None]*.13
    return fundo*(1-al[...,None])+im_
DZ=([-4,-3,-2,-1,0,1,2,3,4,5,6,8,10,13,17,20],[1209,1209,1209,1160,1085,828,700,616,552,500,460,404,364,324,296,284])
DZ2=([-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,15,18,20],[1209,1060,815,636,552,492,448,413,386,364,347,332,321,312,304,294,286,284])
def molduras(q):
    c=ceu().copy()
    if q<1967:
        s=L(q,[1948,1949,1950,1951,1953,1956,1960,1964,1967],[1150,1071,967,895,783,667,567,519,511]);return caixa(c,"f8",q,539.5-s/2,L(q,[1948,1949,1967],[620,620,617.5])-s/2,s)
    if q>=2009: s=L(q,[2008,2014,2018,2022,2025,2026,2027],[512,535,583,687,880,1024,1160]);return caixa(c,"g2b",2000,539.5-s/2,L(q,[2008,2025],[617.5,620])-s/2,s)
    q0,va,vb,qa=(1967,"f8","g1",1966) if q<1988 else (1988,"g1","g2b",1985);k=q-q0;D=DZ if q0==1967 else DZ2;x=L(k,*D);v=abs(L(k+.5,*D)-L(k-.5,*D))*.42
    if k==0:      # 1o quadro: a caixa parada, meio transparente, sobre o rastro branco
        c=caixa(c,va,qa,283.5-(80 if q0==1967 else 75),361.5,512,170,1);p=caixa(c,va,qa,283.5,361.5,512);return c*.42+p*.58
    if k<9: c=caixa(c,va,qa,x-925,361.5,512,v,[.45,.2,.08][k] if k<3 else 0)
    return caixa(c,vb,2000 if vb=="g2b" else 1985,x,361.5,512,v)
def corpo(q):
    if q>=1948 and q<2027: return cena("f8",1948) if q==1948 else molduras(q)
    for n,a,b,_,_ in S:
        if a<=q<b and n not in("f8","g1") and not(n=="g2" and q<2027): return cena(n,q)
    if 463<=q<1713:
        if 950<=q<956:      # meia tela branca: a cor vem do quadro vizinho inteiro, e a letra fica branca com halo escuro
            a=cena("mo",949 if q<953 else 956).copy();B=np.zeros((W,W,1),np.float32)
            if q<953: B[:,:W//2]=1
            else: B[:,W//2:]=1
            t=legendas(np.zeros_like(a),q);T=np.clip((t.min(2,keepdims=True)-150)/95,0,1);h=cv2.resize(cv2.GaussianBlur(cv2.resize(T[...,0],(W//16,W//16),interpolation=3),(0,0),5.5*E),(W,W))[...,None];h=np.clip(h*5,0,.72)+np.clip(cv2.GaussianBlur(T[...,0],(0,0),5*E)[...,None]*.9,0,.28)
            return legendas(a,q)*(1-B)+(253*(1-h)*(1-T)+253*T)*B
        a=cena("mo",q)
        return titulo(legendas(a,q),q)
    for z in(117,273,425):
        if z<=q<z+17: return tv(q-z)
    return np.zeros((W,W,3),np.float32)
def quadro(q):
    a=corpo(q);a=a+cv2.resize(np.random.default_rng(q).normal(0,.8,(W//2,W//2)).astype(np.float32),(W,W))[...,None];return np.clip(a,0,255).astype(np.uint8)
if __name__=="__main__":
    if sys.argv[1]=="pv":
        for q in map(int,sys.argv[3].split(",")): cv2.imwrite(f"{sys.argv[2]}/{q:04d}.jpg",quadro(q),[1,95])
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2]);p=subprocess.Popen(f"ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s {W}x{W} -r 60 -i - -c:v libx264 -qp 9 -preset veryfast -threads 1 -pix_fmt yuv444p {sys.argv[3]}".split(),stdin=subprocess.PIPE)
        for q in range(a,b): p.stdin.write(quadro(q).tobytes())
        p.stdin.close();p.wait();print("ok",sys.argv[3],flush=True)
