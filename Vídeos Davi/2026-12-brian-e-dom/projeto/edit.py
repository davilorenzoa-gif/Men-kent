"""python3 edit.py q0 q1 saida.mp4 | python3 edit.py pv pasta q,q  (quadros de saida, 60/s; tempos do plano em 30/s)"""
import cv2,numpy as np,sys,glob,subprocess,os
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from plano import *
cv2.setNumThreads(1); N=1080; W3=np.float32([.114,.587,.299])
F={k:sorted(glob.glob(f"cl/{k}/*.jpg")) for k in C}; F={k:(v[SUB[k][0]:SUB[k][1]+1] if k in SUB else v) for k,v in F.items()}; F={k:[f for i,f in enumerate(v) if i not in REP.get(k,[])] for k,v in F.items()}; G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
YY,XX=np.mgrid[0:N,0:N].astype(np.float32); LIN=lambda x,X,Y:float(np.interp(x,X,Y))
TOM=np.interp(np.arange(0,256,.25),[0,8,16,32,49,68,89,108,127,148,165,190,255],[0,10,19,42,70,112,154,190,216,236,243,249,255]).astype(np.float32)
im=Image.new("L",(N,N)); d=ImageDraw.Draw(im); d.text((N/2,.83*N),"davi",255,font=ImageFont.truetype("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",34),anchor="mm"); MARCA=(np.float32(im)/255)[...,None]
@lru_cache(8)
def cru(k,i):      # cor + recorte da pessoa no 4o canal
    f=F[k][i]; a=cv2.imread(f); m=cv2.imread(f[:-3]+"png",0) if os.path.exists(f[:-3]+"png") else None; return np.dstack([a,m if m is not None else np.zeros(a.shape[:2],np.uint8)])
@lru_cache(4)
def fluxo(k,i):
    g=lambda i:np.uint8(255*np.clip(cv2.resize(cru(k,i)[...,:3],None,fx=.5,fy=.5,interpolation=3)@W3/255*C[k][4],0,1)**.6); return cv2.DISOpticalFlow_create(2).calc(g(i),g(i+1),None)
@lru_cache(3)
def filme(k,x):
    n=len(F[k])-1; x=min(max(x,0),n-.001); i=int(x); t=x-i; A=cru(k,i); h,w=A.shape[:2]
    if t<.04: return A
    if t>.96: return cru(k,i+1)
    f=cv2.resize(fluxo(k,i),(w,h))*2; Y,X=np.mgrid[0:h,0:w].astype(np.float32); g=lambda im,s:cv2.remap(im,X+s*f[...,0],Y+s*f[...,1],1,borderMode=2).astype(np.float32); return np.uint8((1-t)*g(A,-t)+t*g(cru(k,i+1),1-t)+.5)
def cor(a,k,pb=0):
    a=a[...,:3].astype(np.float32); a=np.clip((a-NIV[k][0])*NIV[k][1],0,255) if k in NIV else a; a=a*C[k][4]; l=np.clip(a@W3,1,255); c=(a-l[...,None])/l[...,None]
    l=np.clip(l+.30*(l-G(l,16))+.55*(l-G(l,2.2)),0,255); y=TOM[np.uint16(l*4)]
    b,g,r=c[...,0],c[...,1],c[...,2]; az=np.clip((b-r-.35)/.8,0,1); vm=np.clip((r-np.maximum(g,b)-.75)/.6,0,1); vd=np.clip((g-np.maximum(b,r))/.25,0,1)
    q=.36+.19*az*np.clip((70-l)/50,0,1)+.31*vm*np.clip((g-b)*-3+1.3,.45,1)-.22*vd; q*=np.clip(1.25-y/255*.75,0,1); q=G(q,1.5)
    o=y[...,None]*(1+c*q[...,None]); t=(np.clip(y/70,0,1)*np.clip((250-y)/110,0,1)*(1-az)*(1-.0*vm))[...,None]; o+=t*np.float32([-10,-2.5,8.5])
    v=G(vm,1.5)[...,None]*o[...,2:3]*.8; o+=v*np.float32([.20,.27,0]); v=az[...,None]*np.clip((o[...,:1]-60)/80,0,1)*np.clip((150-y[...,None])/50,0,1)*o[...,:1]; o+=v*np.float32([.05,.34,.30])
    if k[0]=='j': o=o*np.float32([.93,.99,1.035])   # 3o ato: fim de tarde
    if pb: o=(o@W3)[...,None]*np.float32([1.0,1,.98])
    return np.clip(o,0,255)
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

def afim(k,O,z=1):
    h,w=cru(k,0).shape[:2]; s=max(O[0]*z,1.0+abs(O[1])*.012+abs(O[3])*2.2*(C[k][5]>1))/C[k][5]; M=cv2.getRotationMatrix2D((w/2,h/2),-O[1],s); M[:,2]+=[N/2-w/2+O[2]*N,N/2-h/2+O[3]*N]; return M
def moldura(a,al,ei,sg,ang,h,fundo,forca,frente):   # gira a moldura; a pessoa fica em pe e passa NA FRENTE dela
    t=np.radians(ang)*sg; nx,ny=(np.sin(t),np.cos(t)) if ei=="h" else (np.cos(t),np.sin(t)); D=np.abs((XX-N/2)*nx+(YY-N/2)*ny)
    m=np.clip(D-h*N,0,1.5)/1.5; s=np.clip(1-(h*N-D)/46,0,1)*(D<h*N)*.45   # sombra fina na beira
    if frente: m=m*(1-al*frente); s=s*(1-al*frente)
    if not np.isscalar(fundo): a=a*(1-s[...,None])
    m=(m*forca)[...,None]; return a*(1-m)+fundo*m
def brilho(r,f):     # risco anamorfico nos brancos
    if f<=.02: return r
    p=cv2.resize(r,(270,270),interpolation=3); l=np.clip((p@W3-225)/30,0,1); l=cv2.resize(l,(270,270)); b=cv2.blur(cv2.blur(l,(91,1)),(61,3))[...,None]*np.float32([1.0,.86,.78]); return r+cv2.resize(b,(N,N))*165*f
def vel(x,n,u):
    q=np.linspace(0,n,200); w=1+1.7*np.exp(-q/1.8)+1.2*np.exp(-(n-q)/1.8); c=np.cumsum(w); return u*float(np.interp(x,q,(c-c[0])/(c[-1]-c[0])))
def mov(j,x,n):      # entra de longe ou de perto, assenta, respira, foge no fim
    e=np.exp(-max(x,-.6)/2.1); f=max(n-x,0); g=np.exp(-f/2.0); s=1 if j%2 else -1; d=[(1,.3),(-.4,1),(-1,.2),(.3,-1),(.7,.7)][j%5]
    return [1.035+s*(.17 if s>0 else .15)*e-s*.0035*x-s*.09*g+(.05 if s<0 else 0)*0, 4.2*[1,-1,-.6,.8][j%4]*e+3*[-1,1][j%2]*g, .055*d[0]*e-.05*d[1]*g, .055*d[1]*e+.05*d[0]*g]
def luz(x,f): return LIN(x,[0,1,2,3.5],[.45,.8,.98,1.05])*LIN(f,[.5,1.5,2.5,3.5,5,7,9],[.36,.46,.6,.72,.85,.95,1])
def base(j,x):       # cena crua j no tempo x, ja com cor, sem gesto (serve de fundo na virada)
    a,b,k,e,s,m=S[j]; n=b-a; r=cor(pega(filme(k,vel(x,n,len(F[k])-1)),k,[(mov(j,x,n),1)]),k); return r
@lru_cache(2)
def fundo(j,x,q): return lente(base(j,x),q)
def cena(t):
    j=next(i for i,c in enumerate(S) if c[0]<=t<c[1]); a,b,k,e,s,m=S[j]; n=b-a; x=t-a; f=n-x; z=1; pb=0; x0=x; curto=n<9
    if m and t>=m: x0=t-m-1; z=1.32 if k!='i5' else 1.12; pb=1
    if t<122+0 or k in("j3","j7"): return longa(t,j)
    im=filme(k,vel(x,n,len(F[k])-1)); L=[(mov(j,x+u,n) if not pb else [mov(j,x+u,n)[0]-.02*x0]+mov(j,x+u,n)[1:],z) for u in np.linspace(-.3,.3,7)]
    if pb and x0<2: L+=[(L[3][0],1.0)]*(4 if x0<1 else 2)
    p=pega(im,k,L); al=p[...,3]/255; r=cor(p,k,pb)
    if pb: r*=LIN(x0,[0,2,7],[1.05,.95,.84])
    prox=isinstance(e,tuple) and e[2]=="a"
    if not m or t<m: r=lente(r,LIN(x,[0,.5,1,2,3,4.2],[30,26,19,10,4,0])*(.55 if curto else .35 if prox else 1))
    r=brilho(r,LIN(x0,[0,1,5],[1,.9,0]) if not pb else 0)
    if e=="ch": r=risco(np.roll(r,int(N*LIN(x,[0,1,2.5],[.5,.12,0])),1),LIN(x,[0,.5,1,2,3],[430,330,150,30,1]),0)
    if s=="cv": r=risco(r,LIN(f,[.5,1,1.5,2,3],[330,250,70,18,1]),1)
    if s=="ch": r=risco(r,LIN(f,[.5,1,1.5,2,3],[380,300,80,20,1]),0)
    Y=luz(x0 if not prox else x+2,f if not curto else f+2)
    if isinstance(s,tuple):
        if s[2]=="p": Y=max(Y,.72)
        r*=Y; g=LIN(f,[.5,1,1.5,2,3,4,5],[74,62,46,30,12,5,0]); h=LIN(f,[.5,1,2,3],[.33,.37,.48,.5]) if s[2]!="p" else LIN(f,[.5,1,2,3,4],[.05,.16,.34,.45,.5])
        if g>0:
            q=risco(np.dstack([r,al*255]),LIN(f,[.5,1,1.5,2,3,4],[300,200,90,40,14,1] if s[2]!="p" else [120,90,50,26,10,1]),0); fd=fundo(j+1,0.,14)*.62 if s[2]=="p" else float(s[2]); r=moldura(q[...,:3],q[...,3]/255,s[0],s[1],g,h,fd,1,LIN(f,[.5,1.5,2.2],[0,.6,1])); r=risco(r,LIN(f,[.5,1,2,3,4],[34,30,30,14,1]),0)
    else: r*=Y
    if isinstance(e,tuple) and not prox:
        g=LIN(x,[0,1,2,3,4,5],[42,21,10,5,2,0]); h=LIN(x,[0,1,2,3],[.375,.44,.475,.5])
        if g>0: r=moldura(r,al,e[0],e[1],g,h,float(e[2]),LIN(x,[0,1,3,5],[1,.9,.55,0]),1)
    return r
def tarja(r,k,f=1):
    if C[k][5]<=1: return r
    h=int(N*(1-1/C[k][5])/2*f)+1; r=r.copy(); r[:h]=0; r[N-h:]=0; return r
def longa(t,j):      # o sorriso e a estrada: dois tempos, sem corte
    a,b,k,e,s,m=S[j]; n=b-a; x=t-a; f=n-x; u=x/n*(len(F[k])-1)
    if k=="j3":
        z=mov(1,x,99); p=1+.055*np.exp(-max(x-15,0)/3.2)*(x>=15); O=[[(1.0+.10*x/n+.15*np.exp(-x/2.1))*p,z[1],z[2]*.6+.01,z[3]*.6]]; r=cor(pega(filme(k,u),k,[(o,1) for o in O]),k); r=lente(r,LIN(x,[0,1,2,4,14.9,15,16.5,18],[28,18,9,0,0,9,5,0])); r=brilho(r,LIN(x,[0,5,14.9,15,20],[1,0,0,.8,0])); r=risco(r,LIN(f,[.5,1,1.5,2,3],[330,250,70,18,1]),1); return r*luz(x,f)
    O=[1.02+.12*np.exp(-x/2.1)+.05*x/n,-3+6*x/n,0,0]; r=cor(pega(filme(k,u),k,[(O,1)]),k); r=lente(r,LIN(x,[0,1,2,4],[28,18,9,0])); r=r*LIN(x,[0,1,2,3.5],[.45,.8,.98,1.05]); return r
def abre(t):         # largada: vermelho, olhares, verde
    P=[(0,30,"o1"),(31,46,"o2"),(46,61,"o3"),(61,76,"o4"),(77,121,"o5")]; a,b,k=next(p for p in P if p[0]<=t<p[1]); n=b-a; x=t-a; f=n-x; u=x/n*(len(F[k])-1)
    if k=="o5": u=LIN(x,[0,27,44],[0,len(F[k])-9,len(F[k])-1])
    A={"o1":1.0+.10*x/n,"o2":1.02+.16*np.exp(-x/2.1)+.004*x,"o3":1.22-.17*np.exp(-x/2.1)-.004*x,"o4":1.05+.17*np.exp(-x/2.1)+.006*x,"o5":1.0+.10*x/27+(.13*np.exp(-(t-91)/2.6) if 91<=t<105 else 0)+(.07*(t>=91))+(.22 if t>=106 else 0)+(.035*(t-106) if t>=106 else 0)}[k]
    O=lambda q:[A+q*.004,0,.0,0]; r=cor(pega(filme(k,u),k,[(O(q),1) for q in(-1,0,1)]),k); r=lente(r,0 if k=="o1" else LIN(t,[91,91.5,93.5],[12,8,0]) if k=="o5" and 91<=t<105 else LIN(x,[0,1,2,4],[24,16,8,0])); r=brilho(r,LIN(x,[0,1,5],[.8,.8,0]) if k!="o5" or t<106 else 1)
    Y=LIN(t,[0,6],[.55,1])*LIN(f,[.5,3,6],[.45,.8,1]) if k=="o1" else luz(x,f) if k!="o5" else LIN(x,[0,1,3],[.5,.8,1])*(1 if t<106 else 1.12)
    if k in("o3","o4"): r=risco(r,LIN(f,[.5,1,1.5,2,3],[250,180,60,16,1]),0)
    return r*Y
def quadro(q):
    t=q/2; T=int(t)
    if q>=1212: return np.uint8(np.full((N,N,3),252.)*LIN(q,[1212,1222],[1,0]))
    if T>=602 or T in BRANCO: return np.full((N,N,3),252,np.uint8)
    if T in PRETO: return np.zeros((N,N,3),np.uint8)
    r=abre(t) if t<121 else cena(t); kk=next((p[2] for p in [(0,30,'o1')]+S if p[0]<=t<p[1]),'o2'); r=tarja(r,kk); w=LIN(t,[588,597,601.5],[0,.45,1])**1.3 if kk=='j7' else 0; r=r+(252-r)*w+r*w*.4; l=G(r[860:930,440:640].astype(np.float32)@W3,8).mean(); r=r+MARCA*min(150,30+l*1.1)*.9*LIN(q,[1185,1200],[1,0])
    return np.uint8(np.clip(r+.5,0,255))
if __name__=="__main__":
    if sys.argv[1]=="pv":
        os.makedirs(sys.argv[2],exist_ok=True)
        for q in map(int,sys.argv[3].split(",")): cv2.imwrite(f"{sys.argv[2]}/{q:04d}.jpg",quadro(q),[1,92])
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2]); P=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {N}x{N} -r 60 -i - -c:v libx264 -preset fast -crf 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -vf scale=out_color_matrix=bt709 {sys.argv[3]}".split(),stdin=subprocess.PIPE)
        for q in range(a,b): P.stdin.write(quadro(q).tobytes())
        P.stdin.close(); P.wait()
