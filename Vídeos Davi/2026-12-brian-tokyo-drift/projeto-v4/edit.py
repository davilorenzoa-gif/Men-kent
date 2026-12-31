"""python3 edit.py q0 q1 saida.mp4 | python3 edit.py pv pasta q,q  (quadros de saida, 60/s)"""
import cv2,numpy as np,sys,glob,subprocess,os,json
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from plano import *
cv2.setNumThreads(1); N=1080; W3=np.float32([.114,.587,.299])
F={k:sorted(glob.glob(f"cl/{k}/*.jpg")) for k in C}; SUB=dict(I1=(10,28),a5=(2,8),c4=(0,9)); F={k:v[SUB[k][0]:SUB[k][1]+1] if k in SUB else v for k,v in F.items()}; CUR={}
def semrep(L):   # tira quadro repetido (24 -> 30 q/s), que engasga a camera lenta
    g=[cv2.resize(cv2.imread(f,0),(320,256),interpolation=3).astype(float) for f in L]; d=[np.abs(a-b).mean() for a,b in zip(g,g[1:])]; m=np.median(d); return [L[0]]+[f for f,x in zip(L[1:],d) if x>.22*m]
N0={k:len(v) for k,v in F.items()}; F={k:semrep(v) for k,v in F.items()}
for n in range(4): CUR|={int(a):b for a,b in json.load(open(f"cur{n}.json")).items()}
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
YY,XX=np.mgrid[0:N,0:N].astype(np.float32); LIN=lambda x,X,Y:float(np.interp(x,X,Y))
TOM=np.interp(np.arange(0,256,.25),[0,8,16,32,49,68,89,108,127,148,165,190,255],[0,10,19,42,70,112,154,190,216,236,243,249,255]).astype(np.float32)
im=Image.new("L",(N,N)); d=ImageDraw.Draw(im); d.text((N/2,.83*N),"davi",255,font=ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",34),anchor="mm"); MARCA=(np.float32(im)/255)[...,None]
# ---- movimento medido na referencia: escala, giro, dx, dy por quadro, com as pontas completadas
def curva(c0,c1):
    c=CUR[c0]; m={int(k)-c0:v for k,v in c["m"].items()}; n=c1-c0; ks=[k for k in sorted(m) if m[k][4]>=14 and abs(m[k][1])<7 and .8<m[k][0]<1.26]; P=np.array([[m[k][0],m[k][1],m[k][2]/576,m[k][3]/576] for k in ks]); x=np.arange(-1,n+1); O=np.zeros((len(x),4))
    for j in range(4):
        y=np.interp(x,ks,P[:,j]); a,b=ks[0],ks[-1]; va=(P[1,j]-P[0,j])/(ks[1]-ks[0]); vb=(P[-1,j]-P[-2,j])/(ks[-1]-ks[-2]); L=[.05,3.,.05,.05][j]; va,vb=np.clip(va,-L,L),np.clip(vb,-L,L)
        for i,t in enumerate(x):
            if t<a: y[i]=P[0,j]+va*(t-a)*1.0
            if t>b: y[i]=P[-1,j]+vb*(t-b)*1.0
        O[:,j]=y
    O[:,1]*=.6; Y=np.array(c["luz"]); Y=np.r_[Y[0],Y[:n],Y[min(n,len(Y))-1]]; Y=np.where(Y>1.35,np.nan,Y); g=np.isnan(Y); Y[g]=np.interp(x[g],x[~g],Y[~g]); Y=np.clip(Y,.3,1.08); Y[-7:-1]=np.minimum(Y[-7:-1],[.93,.87,.79,.68,.55,.42]); Y[-1]=.36
    s=O[4:-3,0]; O[:,0]/=min(1,s.min())/1.02   # sem mostrar borda no miolo
    return x,O,Y
def junta(a,b,c):   # cena com clarao no meio: duas medidas
    x1,O1,Y1=curva(a,b); x2,O2,Y2=curva(b+1,c); return x1,O1,Y1,x2,O2,Y2
CENA=[]
for l in (0,1):
    for (a,b,e,s,m,t),k in zip(S,LADO[l]): CENA.append((a+240*l,602 if l and b==361 else b+240*l,k,e,'cv' if l and b==361 else s,m and m+240*l,t,junta(a,m,b) if m else curva(a,b)))
@lru_cache(6)
def cru(k,i): return cv2.imread(F[k][i])
@lru_cache(4)
def fluxo(k,i):
    g=lambda i:np.uint8(255*np.clip(cv2.resize(cru(k,i),None,fx=.5,fy=.5,interpolation=3)@W3/255*C[k][6],0,1)**.6); return cv2.DISOpticalFlow_create(2).calc(g(i),g(i+1),None)
@lru_cache(2)
def filme(k,x):
    n=len(F[k])-1; x=min(max(x,0),n-.001); i=int(x); t=x-i; A=cru(k,i); h,w=A.shape[:2]
    if t<.04: return A
    if t>.96: return cru(k,i+1)
    f=cv2.resize(fluxo(k,i),(w,h))*2; Y,X=np.mgrid[0:h,0:w].astype(np.float32); g=lambda im,s:cv2.remap(im,X+s*f[...,0],Y+s*f[...,1],1,borderMode=2).astype(np.float32); return np.uint8((1-t)*g(A,-t)+t*g(cru(k,i+1),1-t)+.5)
def cor(a,k,pb=0):
    a=a.astype(np.float32)*C[k][6]*(.86 if C[k][0]=='kai' else .95); l=np.clip(a@W3,1,255); c=(a-l[...,None])/l[...,None]
    l=np.clip(l+.30*(l-G(l,16))+.55*(l-G(l,2.2)),0,255); y=TOM[np.uint16(l*4)]
    b,g,r=c[...,0],c[...,1],c[...,2]; az=np.clip((b-r-.35)/.8,0,1); vm=np.clip((r-np.maximum(g,b)-.75)/.6,0,1); vd=np.clip((g-np.maximum(b,r))/.25,0,1)
    q=.36+.19*az*np.clip((70-l)/50,0,1)+.31*vm*np.clip((g-b)*-3+1.3,.45,1)-.22*vd; q*=np.clip(1.25-y/255*.75,0,1); q=G(q,1.5)
    o=y[...,None]*(1+c*q[...,None]); t=(np.clip(y/70,0,1)*np.clip((250-y)/110,0,1)*(1-az)*(1-.0*vm))[...,None]; o+=t*np.float32([-10,-2.5,8.5])
    v=G(vm,1.5)[...,None]*o[...,2:3]*.8; o+=v*np.float32([.20,.27,0]); v=az[...,None]*np.clip((o[...,:1]-60)/80,0,1)*np.clip((150-y[...,None])/50,0,1)*o[...,:1]; o+=v*np.float32([.05,.34,.30])
    if pb: o=(o@W3)[...,None]*np.float32([1.0,1,.98])
    return np.clip(o,0,255)
def afim(k,O,z=1):   # quadrado de saida <- clipe
    h,w=cru(k,0).shape[:2]; s=O[0]*z; M=cv2.getRotationMatrix2D((w/2,h/2),-O[1],s); M[:,2]+=[N/2-w/2+O[2]*N,N/2-h/2+O[3]*N]; return M
def pega(im,k,L):    # media de amostras = borrao de movimento
    o=0
    for O,z in L: o=o+cv2.warpAffine(im,afim(k,O,z),(N,N),flags=1,borderMode=2).astype(np.float32)
    return o/len(L)
@lru_cache(8)
def disco(r):
    n=int(r)+1; y,x=np.mgrid[-n:n+1,-n:n+1]; d=np.clip(r+.5-np.hypot(x,y),0,1); return np.float32(d/d.sum())
def lente(a,r):      # desfoque de lente: luz vira bolinha
    if r<.8: return a
    a=cv2.resize(a,(N//2,N//2),interpolation=3); p=np.exp(a/255*3.2); o=cv2.filter2D(p,-1,disco(round(r/2*4)/4),borderType=2); return cv2.resize(np.log(np.maximum(o,1))/3.2*255,(N,N),interpolation=1)
def risco(a,n,v):    # borrao direcional
    n=int(n)|1
    if n<3: return a
    K=(1,n) if v else (n,1); return cv2.blur(cv2.blur(a,K,borderType=2),K,borderType=2)
def moldura(a,ei,sg,ang,h,cor,al=1):   # quem gira e a moldura; a pessoa fica em pe
    t=np.radians(ang)*sg; nx,ny=(np.sin(t),np.cos(t)) if ei=="h" else (np.cos(t),np.sin(t)); D=np.abs((XX-N/2)*nx+(YY-N/2)*ny); m=(np.clip(D-h*N,0,1.5)/1.5*al)[...,None]; return a*(1-m)+cor*m
def vel(x,n,u):      # corre no corte, camera lenta no meio
    q=np.linspace(0,n,200); w=1+1.7*np.exp(-q/1.8)+1.2*np.exp(-(n-q)/1.8); c=np.cumsum(w); return u*float(np.interp(x,q,(c-c[0])/(c[-1]-c[0])))
def cena(t,c):       # t em quadros da referencia
    a,b,k,e,s,m,tj,cu=c; n=b-a; x=t-a; f=n-x; z=1; pb=0
    if m and t>=m: X,O,Y=cu[3:]; x0=t-m-1; z=1.32; pb=1
    else: X,O,Y=cu[:3]; x0=x
    P=lambda u:[LIN(u,X,O[:,j]) for j in range(4)]; im=filme(k,vel(x,n,len(F[k])-1)); L=[(P(x0+u),z) for u in np.linspace(-.3,.3,7)]
    if pb and x0<2: L+=[(L[3][0],1.0)]*(4 if x0<1 else 2)
    r=pega(im,k,L); r=cor(r,k,pb)
    if pb: r*=LIN(x0,[0,2,7],[.95,.8,.62])
    if not m or t<m: r=lente(r,LIN(x,[0,.5,1,2,3,4.2],[30,26,19,10,4,0]))
    if e=="ch": r=risco(np.roll(r,int(N*LIN(x,[0,1,2.5],[.5,.12,0])),1),LIN(x,[0,.5,1,2,3],[430,330,150,30,1]),0)
    if s=="cv": r=risco(np.roll(r,int(N*LIN(f,[.5,1,2],[-.12,-.05,0])),0) if 0 else r,LIN(f,[.5,1,1.5,2,3],[330,250,70,18,1]),1)
    if s=="ch": r=risco(r,LIN(f,[.5,1,1.5,2,3],[380,300,80,20,1]),0)
    if tj: h=int(N*(LIN(x,[0,3,8,12],[.02,.07,.13,.09]))); r[:h]=0; r[N-h:]=0
    r*=LIN(x0,X,Y)
    if isinstance(s,tuple):
        g=LIN(f,[.5,1,1.5,2,3,4,5],[74,62,46,30,12,5,0]); h=LIN(f,[.5,1,2,3],[.33,.37,.48,.5]); 
        if g>0: r=risco(moldura(risco(r,LIN(f,[.5,1,1.5,2,3,4],[300,200,90,40,14,1]),0),s[0],s[1],g,h,255*(s[2]>0)),LIN(f,[.5,1,2,3,4],[34,30,60,40,1]),0)
    if isinstance(e,tuple):
        g=LIN(x,[0,1,2,3,4,5],[42,21,10,5,2,0]); h=LIN(x,[0,1,2,3],[.375,.44,.475,.5])
        if e[2] is not None and g>0: r=moldura(r,e[0],e[1],g,h,255*(e[2]>0),LIN(x,[0,1,3,5],[1,.9,.55,0]))
    return r
def abre(t):
    if t<30: k="I1"; r=pega(filme(k,vel(t,30,len(F[k])-1)),k,[([1.0+.10*t/30,0,0,0],1)]); r=cor(r,k); r*=LIN(t,[0,4,30],[.75,.95,1])
    elif t<74.99:
        k="I3"; x=t-30; z=LIN(x,[0,10,20,30,44],[1.12,1.3,1.5,1.72,1.95])+(.12 if t>=70 else 0); cx=LIN(x,[2,10,20,30,38,44],[.85,.68,.47,.33,.27,.24]); l=(z-1)/2; r=pega(filme(k,x/45*(len(F[k])-1)),k,[([z,0,float(np.clip((.5-cx)*z,-l,l)),float(np.clip((.56-.67)*z,-l,l))],1)]); r=cor(r,k); r=lente(r,LIN(x,[0,1,3],[16,8,0])); r*=LIN(x,[0,1,3],[.45,.8,1])
    else:
        k="I2"; x=t-75; q=x/46*(len(F[k])-1); z=1.03+.30*np.clip(x/23,0,1)**1.3; im=filme(k,q)
        if t<106: L=[([z,0,0,.05*z-.05],1)]; Y=LIN(t,[75,77,95,98,100,102],[.7,1,1,.7,.7,1])
        else:
            X,O,Y0=I106; L=[([o[0]*1.5,o[1],o[2],o[3]+.10],1) for u in np.linspace(-.3,.3,5) for o in [[LIN(t-106+u,X,O[:,j]) for j in range(4)]]]; Y=LIN(t-106,X,Y0)
        r=cor(pega(im,k,L),k)*Y
    return r
I106=curva(106,121); I106[1][:,0]/=I106[1][8,0]
def quadro(q):
    t=q/2; T=int(t)
    if T in PRETO: return np.zeros((N,N,3),np.uint8)
    if T in BRANCO: return np.full((N,N,3),252,np.uint8)
    if t<121: r=abre(t)
    else: r=cena(t,next(c for c in CENA if c[0]<=T<c[1]))
    l=(G(r[860:930,440:640]@W3,8).mean()); r=r+MARCA*min(150,30+l*1.1)*(.9)
    return np.uint8(np.clip(r+.5,0,255))
if __name__=="__main__":
    if sys.argv[1]=="pv":
        os.makedirs(sys.argv[2],exist_ok=True)
        for q in map(int,sys.argv[3].split(",")): cv2.imwrite(f"{sys.argv[2]}/{q:04d}.jpg",quadro(q),[1,92])
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2]); P=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {N}x{N} -r 60 -i - -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 {sys.argv[3]}".split(),stdin=subprocess.PIPE)
        for q in range(a,b): P.stdin.write(quadro(q).tobytes())
        P.stdin.close(); P.wait()
