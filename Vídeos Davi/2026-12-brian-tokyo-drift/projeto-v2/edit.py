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
FUS={"estrada":18,"ceu":26}           # fusao na entrada (Sentry)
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
@lru_cache(3)
def filme(k,q):
    """clipe em velocidade constante, sem camera acrescentada; cor medida na referencia"""
    n=len(F[k])-1; x=(q-ENT[k])/max(SAI[k]-ENT[k]-1,1)*n; x=min(max(x,0),n-.001); i=int(x); t=round((x-i)*8)/8
    if t==0: a=cru(k,i).astype(np.float32)
    elif t==1: a=cru(k,i+1).astype(np.float32)
    else:
        f=cv2.resize(fluxo(k,i),(W,H))*2; g=lambda im,s:cv2.remap(im,XX+s*f[...,0],YY+s*f[...,1],1,borderMode=1).astype(np.float32)
        a=(1-t)*g(cru(k,i),-t)+t*g(cru(k,i+1),1-t)
    g=C[k][4]
    if g!=1: a=a*g; a=np.where(a>190,190+65*(1-np.exp(-(a-190)/65)),a)
    a=np.clip(a,0,255); a=cv2.LUT(a.astype(np.uint8),lut)
    return np.clip(a+.35*(a-G(a,2.0))+.18*(a-G(a,1.0)),0,255)
def pedaco(k,q,w,h):
    a=filme(k,q); s=max(w/W,h/H); a=cv2.resize(a,(int(round(W*s)),int(round(H*s))),interpolation=3); y,x=(a.shape[0]-h)//2,(a.shape[1]-w)//2; return a[y:y+h,x:x+w]
# ---------- letra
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
sm=lambda x:(lambda t:t*t*(3-2*t))(min(max(x,0),1))
def quadro(q):
    i=next(i for i,c in enumerate(CORTE) if c[1]<=q<c[2]); k,a,b=CORTE[i]; fus=k in FUS
    if q==a and i and not fus: return np.full((H,W,3),255,np.uint8)          # 1 quadro branco
    A=filme(k,q)
    if fus and q<a+FUS[k]//2: o=FUS[k]; v=(q-a+o//2+.5)/o; A=A*v+filme(CORTE[i-1][0],q)*(1-v)
    elif i+1<len(CORTE) and CORTE[i+1][0] in FUS and q>=b-FUS[CORTE[i+1][0]]//2: n=CORTE[i+1][0]; o=FUS[n]; v=(q-b+o//2+.5)/o; A=A*(1-v)+filme(n,q)*v
    for l in L:
        if l[1]-2<=q<l[2]: A=desenha(A,l,q)
    if k=="r34" and q<a+7: A=A+(255-A)*[1,.55,.34,.2,.11,.05,.02][q-a]            # clarao do grave (Aranha)
    B=[]
    for n,e,s,(x0,y0,x1,y1) in JAN:
        if e<=q<s:
            if q==e: A[y0:y1,x0:x1]=255; B.append((x0,y0,x1,y1))
            else: A[y0:y1,x0:x1]=pedaco(n,q,x1-x0,y1-y0)
    if k!="ceu" :
        m,s=davi(); R=A[940:1050,860:1070]; A[940:1050,860:1070]=R*(1-s)*(1-m)+vid[R.astype(np.uint8)]*m
        for x0,y0,x1,y1 in B: A[y0:y1,x0:x1]=255
    if k=="ceu":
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
