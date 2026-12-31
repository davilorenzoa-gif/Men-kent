"""Brian no sistema do Homem de Ferro "Back in Black": python3 edit.py q0 q1 saida.mp4  |  python3 edit.py pv pasta q,q,..."""
import cv2,numpy as np,sys,glob,subprocess,os,json,math
from functools import lru_cache
import glifos as GL
from plano import *
cv2.setNumThreads(1); W,H=1920,1080
F={k:sorted(glob.glob(f"cl/{k}/*.jpg")) for k in C}
lut=np.interp(np.arange(256),[0,4,20,45,90,150,210,255],[6,8.5,18,37,79.5,141,204,255]).astype(np.float32)
vid=np.interp(np.arange(256),[0,10,20,40,60,100,140,180,255],[8,26,43,79,120,193,243,253,254]).astype(np.float32)
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
CORTE=[(k,0 if a==0 else Q(a)-2,FIM if b==61 else Q(b)-2) for k,a,b in T]
JAN=[(k,Q(a)-2,Q(b)-2,r) for k,a,b,r in J]
ENT={k:a for k,a,_ in CORTE}; SAI={k:b for k,_,b in CORTE}
for k,a,b,_ in JAN: ENT[k]=min(a,ENT.get(k,a)); SAI[k]=max(b,SAI.get(k,b))
for k,o in FUS.items(): ENT[k]-=o//2; p=[c for c in CORTE if c[2]==[x for x in CORTE if x[0]==k][0][1]][0][0]; SAI[p]+=o//2
@lru_cache(8)
def cru(k,i): return cv2.imread(F[k][i])
def gx(k,i):
    a=cv2.resize(cru(k,i),(960,540),interpolation=3).astype(np.float32)@np.float32([.114,.587,.299]); return np.uint8(255*np.clip(a/255*C[k][4],0,1)**.6)
@lru_cache(4)
def fluxo(k,i):
    I,Z=gx(k,i),gx(k,i+1); f=cv2.DISOpticalFlow_create(2).calc(I,Z,None)
    if k in("r34","salto","faisca","volante"):   # carro anda como bloco (luz que pisca rasgaria)
        if k!="volante":
            y,x=np.mgrid[110:400:8,60:900:8]; P0=np.stack([x.ravel(),y.ravel()],1).astype(np.float32); P1=P0+f[y.ravel(),x.ravel()]; g=I[y.ravel(),x.ravel()]>40
            if g.sum()>40: P0,P1=P0[g],P1[g]
            M,_=cv2.estimateAffinePartial2D(P0,P1,method=cv2.RANSAC,ransacReprojThreshold=3,maxIters=4000)
            if M is None or not .88<math.hypot(M[0,0],M[1,0])<1.14: d=np.median(P1-P0,0); M=np.float32([[1,0,d[0]],[0,1,d[1]]])
            Y,X=np.mgrid[0:540,0:960].astype(np.float32); f=np.stack([M[0,0]*X+M[0,1]*Y+M[0,2]-X,M[1,0]*X+M[1,1]*Y+M[1,2]-Y],-1).astype(np.float32)
    return f
YY,XX=np.mgrid[0:H,0:W].astype(np.float32)
IRIS=json.load(open('iris.json'))
PUQ=[(Q(b)-2,f) for b,f in PU]
@lru_cache(64)
def rampa(k):
    """velocity: corre no corte, camera lenta no meio, um empurrao na batida; normalizado no trecho escolhido"""
    a,b=ENT[k],SAI[k]; n=b-a; q=np.arange(n+1,dtype=float); s=k in FUS or k=="ceu"; A=0 if s else 2.
    w=1+A*np.exp(-q/7)+A*np.exp(-(n-q)/7)
    for p,f in PUQ:
        if a+20<p<b-14: w+=1.1*f*np.exp(-((q-(p-a))/6)**2)*(0 if s else 1)
    c=np.concatenate([[0],np.cumsum((w[1:]+w[:-1])/2)]); u0,u1=U[k]; u1=min(u1,len(F[k])-1); return u0+(u1-u0)*c/c[-1]
@lru_cache(3)
def filme(k,q):
    x=float(np.interp(q-ENT[k],np.arange(len(rampa(k))),rampa(k))); n=len(F[k])-1; x=min(max(x,0),n-.001); i=int(x); t=x-i
    if t<.03: a=cru(k,i).astype(np.float32)
    elif t>.97: a=cru(k,i+1).astype(np.float32)
    else:
        f=cv2.resize(fluxo(k,i),(W,H))*2; g=lambda im,s:cv2.remap(im,XX+s*f[...,0],YY+s*f[...,1],1,borderMode=1).astype(np.float32)
        a=(1-t)*g(cru(k,i),-t)+t*g(cru(k,i+1),1-t)
    g=C[k][4]
    if g!=1: a=a*g; a=np.where(a>190,190+65*(1-np.exp(-(a-190)/65)),a)
    a=np.clip(a,0,255); a=cv2.LUT(a.astype(np.uint8),lut)
    a=np.clip(a+.35*(a-G(a,2.0))+.18*(a-G(a,1.0)),0,255)
    if k in("olho","veloc"):      # 1o tempo: preto e prata, so o azul vive
        y=(a@np.float32([.114,.587,.299]))[...,None]; b,gg,r=[G(a[...,c],3) for c in range(3)]; m=np.clip((b-r*1.03-2)/14,0,1)[...,None]
        if k=="olho":            # so a iris acende, cortada pela palpebra
            d=r-b; mm=np.clip((np.median(d)*.6-d)/8,0,1); D=0
            for o in IRIS: cx,cy=[np.interp(x,range(len(o)),[p[c] for p in o]) for c in(0,1)]; D=np.maximum(D,np.clip((112-np.hypot(XX-cx,YY-cy-5))/10,0,1)*np.clip((YY-cy+60)/14,0,1))
            m=G(mm*D,2.)[...,None]; o=IRIS[1]; cx,cy=[np.interp(x,range(len(o)),[p[c] for p in o]) for c in(0,1)]; EST=np.float32([[1,0,1520-cx],[0,1,490-cy]]); return cv2.warpAffine(np.clip(y*(1-m)+y*np.float32([1.75,1.2,.62])*1.2*m,0,255),EST,(W,H),flags=1,borderMode=2)
        a=y*np.float32([1.04,1.,.97])*(1-m)+np.clip(y+(a-y)*1.5,0,255)*m
    if k in FUS: a=np.clip(a*np.float32([.94,1.,1.04]),0,255)   # 3o tempo: dourado
    return a
# ---------- camera
ORD=[c[0] for c in CORTE]
def pulso(q):
    """batida: entra em 3 quadros, solta devagar; sem tremida"""
    v=0
    for p,f in PUQ:
        d=q-p
        if d>=-3: v+=f*(sm((d+3)/4) if d<1 else math.exp(-(d-1)/11))
    return v
def cobre(ro,ax,ay):
    r=math.radians(math.sqrt(ro*ro+1.)); c,s=math.cos(r),math.sin(r); z=1
    for X,Y in((0,0),(W,0),(0,H),(W,H)):
        for sg in(1,-1):
            x,y=X-ax,Y-ay; ox=c*x+sg*s*y; oy=-sg*s*x+c*y; z=max(z,ox/(W-ax) if ox>0 else -ox/ax,oy/(H-ay) if oy>0 else -oy/ay)
    return z
def cam(k,q):
    a,b=ENT[k],SAI[k]; n=b-a; u=(q-a)/n; i=ORD.index(k); sg=1 if i%2 else -1; e=u*u*(3-2*u); em=k in FUS
    ro=sg*(e-.5)*(2.2 if em else 3.2); lz=.02+(.07*u if (i%3 or em) else .07*(1-u)); dx=dy=0.
    p=pulso(q); lz+=.045*p; ro+=sg*1.1*p*(0 if em else 1)
    if k in GE:
        (gx_,gy_,gr,gz),_,NI=GE[k]; t=1-min(max((q-a)/NI,-.05),1); v=t**3; dx-=1.7*gx_*v; dy-=1.7*gy_*v; ro-=1.7*gr*v; lz+=gz*.55*v
    j=ORD[i+1] if i+1<len(ORD) else None
    if j in GE and k not in FUS:
        (gx_,gy_,gr,gz),NO,_=GE[j]; t=min(max((q-(b-NO))/NO,0),1.05); v=t**3; dx+=gx_*v; dy+=gy_*v; ro+=gr*v; lz+=gz*v
    ax,ay=AN[k][0]*W,AN[k][1]*H; z=cobre(ro,ax,ay)*math.exp(lz); c,s=math.cos(math.radians(ro))*z,math.sin(math.radians(ro))*z
    return np.float32([[c,-s,ax+dx*W-c*ax+s*ay],[s,c,ay+dy*H-s*ax-c*ay]])
CAN=np.float32([[0,0,1],[W,0,1],[0,H,1],[W,H,1]]).T
def anda(im,k,q):
    A,B=cam(k,q-.5),cam(k,q+.5); d=np.abs((A-B)@CAN).max(); m=int(np.clip(d/3.5,1,26))
    if m<=2: return cv2.warpAffine(im,cam(k,q),(W,H),flags=1,borderMode=2).astype(np.float32)
    im=np.uint8(np.clip(im,0,255)); r=np.zeros((H,W,3),np.float32)
    for u in np.linspace(-.6,.6,m): cv2.accumulate(cv2.warpAffine(im,cam(k,q+u),(W,H),flags=1,borderMode=2),r)
    return r/m
def cena(k,q): return anda(filme(k,q),k,q)
def pedaco(k,q,w,h):
    a=filme(k,q); s=max(w/W,h/H); a=cv2.resize(a,(int(round(W*s)),int(round(H*s))),interpolation=3); y,x=(a.shape[0]-h)//2,(a.shape[1]-w)//2; return a[y:y+h,x:x+w]
# ---------- letra
sm=lambda x:(lambda t:t*t*(3-2*t))(min(max(x,0),1))
P3=json.load(open("../caminhos3d.json")); ESQ=np.array(P3["LOOKIN"][8]); ESQ=ESQ/ESQ[0]; BX=np.array(P3["THE4"][8]); BX=BX/BX[0]
def curva(tp,d):
    c=ESQ if tp in("esq","dir") else BX; v=np.interp(d,np.arange(len(c)),c); return max(v,0)*(1 if d<len(c) else math.exp(-(d-len(c))/12))
def extr(m,dx,dy,n):
    o=np.zeros_like(m)
    for i in range(1,n+1): o=np.maximum(o,cv2.warpAffine(m,np.float32([[1,0,dx*i/n],[0,1,dy*i/n]]),(m.shape[1],m.shape[0])))
    return o
@lru_cache(12)
def placa(t,cx,vidro):
    x0,x1,y0,y1=cx; m=np.pad(GL.palavra(GL.natural(t,x0,x1),y0,y1,r=1.3 if vidro else .5).astype(np.float32),60)
    return (m,extr(m,7,5,5)*.93,None) if vidro else (m,extr(m,7.5,6,6)*.95,np.minimum(G(m,13)*.32,.2))
def desenha(A,l,q):
    t,q0,_,tp,cx,de=l; q0-=2; x0,x1,y0,y1=cx; vidro=tp in("vidro","vidroc","vermelho"); m,s,g=placa(t,cx,vidro); d=q-q0
    if de=="nada": M=np.float32([[1,0,-60],[0,1,-60]])
    else:
        a=dict(esq=-(x1+20),dir=W-x0+20,cima=-(y1+20),baixo=H-y0+20)[de]*(1 if not vidro else .8); T=a*curva(de,d); kx=de in("esq","dir"); mx,my=(x0+x1)/2,(y0+y1)/2
        ax=(-.42 if mx<W/2 else .42) if not vidro else 0.; ay=.05; ux,uy=(1,.03) if kx else (.03,1); k=T*(1-ax*mx/960-ay*my/540); X,Y=T*ax/960,T*ay/540
        M=np.float32([[1+ux*X,ux*Y,ux*k],[uy*X,1+uy*Y,uy*k]]); M[:,2]-=M[:,:2]@np.float32([60,60])
    f=lambda z:cv2.warpAffine(z,M,(W,H),flags=1)[...,None]; m,s=f(m),f(s)
    if vidro:
        D=vid[A.astype(np.uint8)]+(np.float32([78,70,66])*np.exp(-A/40) if tp=="vidroc" else 0)
        if tp=="vermelho": Y=vid[A.max(2).astype(np.uint8)]; D=np.dstack([Y*.02,Y*0,Y]); h=np.clip((A.min(2)-175)/80,0,1)[...,None]; D=D*(1-h*.55)+D.max(2,keepdims=True)*h*.55
        return A*(1-s)*(1-m)+D*m
    g=f(g); c=np.float32((253,253,253) if tp=="w" else (4,0,232)); A=A*(1-s); A=A*(1-g)+c*g; return A*(1-m)+c*m
@lru_cache(1)
def davi():
    m=GL.palavra(GL.natural("DAVI",902,1022,gap=20),970,1019,r=.4).astype(np.float32); return m[940:1050,860:1070,None],(extr(m,3.5,3,4)*.85)[940:1050,860:1070,None]
@lru_cache(1)
def paul(): 
    from PIL import Image,ImageDraw,ImageFont
    im=Image.new("L",(W,H),0); dr=ImageDraw.Draw(im); ft=ImageFont.truetype("../e5/a.ttf",52); s="FOR PAUL"; e=20; w=sum(ft.getlength(c)+e for c in s)-e; x=W/2-w/2
    for c in s: dr.text((x,508),c,font=ft,fill=255); x+=ft.getlength(c)+e
    return (np.asarray(im,np.float32)/255)[...,None]
def desliza(o,k,a,q):
    """as duas cenas numa faixa so; DESL[k]=lado; de -14 a +22 quadros em volta do corte"""
    P=lambda q:sm((q-a+14)/36)**1.0; g=DESL[k]; A=cena(o,q); B=cena(k,q); c=np.hstack([B,A] if g>0 else [A,B]); r=0
    v=abs(P(q+.5)-P(q-.5))*W; m=int(np.clip(v/4,1,24))
    for u in np.linspace(-.6,.6,m) if m>1 else [0]:
        p=min(max(P(q+u),0),1)*W; x=W-p if g>0 else p; r=r+cv2.warpAffine(c,np.float32([[1,0,-x],[0,1,0]]),(W,H),flags=1,borderMode=1)
    return r/m
def quadro(q):
    i=next(i for i,c in enumerate(CORTE) if c[1]<=q<c[2]); k,a,b=CORTE[i]
    A=cena(k,q)
    if k in FUS and q<a+FUS[k]//2: o=FUS[k]; v=sm((q-a+o//2+.5)/o); A=A*v+cena(CORTE[i-1][0],q)*(1-v)
    elif i+1<len(CORTE) and CORTE[i+1][0] in FUS and q>=b-FUS[CORTE[i+1][0]]//2: n=CORTE[i+1][0]; o=FUS[n]; v=sm((q-b+o//2+.5)/o); A=A*(1-v)+cena(n,q)*v
    if k in DESL and q<a+22: A=desliza(CORTE[i-1][0],k,a,q)
    elif i+1<len(CORTE) and CORTE[i+1][0] in DESL and q>=b-14: A=desliza(k,CORTE[i+1][0],b,q)
    p=pulso(q)
    if p>.03: A=A*(1+.10*p); s=3.*p; X=lambda c,d:cv2.warpAffine(c,np.float32([[1,0,d],[0,1,0]]),(W,H),flags=1,borderMode=1); A=np.dstack([X(A[...,0],-s),A[...,1],X(A[...,2],s)])
    A=np.clip(A,0,255)
    c=CLA.get(k,0)*math.exp(-(q-a)/2.6)
    if c>.01: A=A+(255-A)*c
    A=np.clip(A,0,255)
    for l in L:
        if l[1]-2<=q<l[2]: A=desenha(A,l,q)
    for n,e,s,(x0,y0,x1,y1) in JAN:
        if e<=q<s:
            if q==e: A[y0:y1,x0:x1]=255
            else: A[y0:y1,x0:x1]=pedaco(n,q,x1-x0,y1-y0)
    if k!="ceu":
        m,s=davi(); R=A[940:1050,860:1070]; A[940:1050,860:1070]=R*(1-s)*(1-m)+vid[np.uint8(np.clip(R,0,255))]*m
    else:
        d=q-a; v=sm((d-6)/34); A=A*(1-v)+v*np.float32([251,252,254]); t=sm((d-24)/16)*paul(); A=A*(1-t)+t*24; A=A*(1-sm((q-(FIM-14))/13))
    if q<10: A=A*sm((q+2)/10)
    return np.uint8(np.clip(A,0,255)+.5)
if __name__=="__main__":
    if sys.argv[1]=="pv":
        os.makedirs(sys.argv[2],exist_ok=True)
        for q in map(int,sys.argv[3].split(",")): cv2.imwrite(f"{sys.argv[2]}/{q:04d}.jpg",cv2.resize(quadro(q),(640,360),interpolation=3))
        sys.exit()
    a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
    p=subprocess.Popen(f"ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 60 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 15 -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 {o}".split(),stdin=subprocess.PIPE)
    for q in range(a,b+1): p.stdin.write(quadro(q).tobytes())
    p.stdin.close(); p.wait()
