import cv2,numpy as np,glob,sys,subprocess,math,os
from functools import lru_cache
from plano import P
from ajuste import AJ
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); W=1080
F={k:sorted(glob.glob(f"up/{k}/*.jpg")) or sorted(glob.glob(f"cl/{k}/*.jpg")) for k in P}
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
cinza=lambda a:a@np.array([.114,.587,.299],np.float32)
def grade(a,k):
    """preto e prata da referencia; so o vermelho do traje antigo guarda cor"""
    j=AJ[k]; y=cinza(np.clip(a*j.get("g",1),0,2)); p=j.get("p",.045)
    y=np.clip(y+(y-G(y,18))*.40+(y-G(y,1.6))*.35,0,None); y=np.clip((y-p)/(1-p),0,None)
    y=1-np.exp(-1.9*y**1.35); t=np.clip(y,0,1)[...,None]
    r=y[...,None]*((1-t)*np.array([1.05,1.,.98],np.float32)+t*np.array([1.01,1.,1.],np.float32))
    v=j.get("v",0)
    if v:
        b,g,rr=a[...,0],a[...,1],a[...,2]; m=np.clip((rr-1.75*np.maximum(b,g))/.12,0,1)*v
        if k=="C2": m=m*np.clip((np.arange(m.shape[0])/m.shape[0]-.335)/.03,0,1)[:,None]     # rosto fica prata
        m=G(m.astype(np.float32),1.2)[...,None]
        r=r*(1-m)+m*np.clip(y[...,None]*np.array([.16,.13,1.55],np.float32)+a*np.array([.05,.05,.25],np.float32),0,1.2)
    return np.clip(r,0,1.2).astype(np.float32)
@lru_cache(10)
def cru(k,i):
    a=cv2.imread(F[k][i]).astype(np.float32)/255; h,w=a.shape[:2]
    if h!=W: a=cv2.resize(a,(int(w*W/h),W),interpolation=4 if h<W else 3)
    if k[0]=="A" and k not in("A1","A6") or k in("B8","B16"): a=a[24:-24]; a=cv2.resize(a,(int(a.shape[1]*W/a.shape[0]),W))
    m=f"mt/{k}/{i:03d}.png"; al=None
    if os.path.exists(m): al=cv2.resize(cv2.imread(m,0).astype(np.float32)/255,(a.shape[1],W),interpolation=2); al=np.clip((al-.35)/.62,0,1)
    return np.clip(a,0,1),al
@lru_cache(6)
def fluxo(k,i):
    A,B=[np.uint8(255*cinza(cru(k,j)[0])**.6) for j in(i,i+1)]; h,w=A.shape; q=cv2.DISOpticalFlow_create(2)
    return cv2.resize(q.calc(cv2.resize(A,(w//2,h//2)),cv2.resize(B,(w//2,h//2)),None),(w,h))*2
@lru_cache(6)
def clip(k,x):
    n=len(F[k])-1; x=min(max(x,0),n-.001); i=int(x); t=x-i
    if t<.13: a,al=cru(k,i)
    elif t>.87: a,al=cru(k,i+1)
    else:
        f=fluxo(k,i); h,w=f.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); g=lambda im,s:cv2.remap(im,X+s*f[...,0],Y+s*f[...,1],1,borderMode=1)
        (a0,l0),(a1,l1)=cru(k,i),cru(k,i+1); a=(1-t)*g(a0,-t)+t*g(a1,1-t); al=None if l0 is None else (1-t)*g(l0,-t)+t*g(l1,1-t)
    r=grade(a,k)
    if al is None: al=np.ones(r.shape[:2],np.float32)
    return r,al
# ---------- lentes que acendem
LE=[(.333,.295),(.37,.345),(.42,.385),(.470,.420),(.418,.485),(.37,.452),(.342,.39)]; LD=[(.585,.420),(.625,.392),(.660,.352),(.680,.305),(.676,.40),(.660,.455),(.634,.484)]
L14=np.array([(.418,.50),(.49,.555),(.572,.575),(.638,.42),(.652,.13),(.600,.13),(.49,.36)]); L27=np.array([(.345,.445),(.395,.485),(.460,.495),(.503,.36),(.514,.13),(.468,.09),(.405,.29)])
def l16(x):
    t=np.clip((x-14)/13,0,1); L=L14*(1-t)+L27*t; L[:,1]=(L[:,1]*1080-24)/1032; return L
def poli(sh,L):
    h,w=sh; m=np.zeros((h,w),np.float32)
    for l in L: cv2.fillPoly(m,[np.int32(np.array(l)*[w*16,h*16])],1.,16,4)
    return m
def acende(r,m,f,al=1):
    if f<=0: return r
    s=G(m,1.6); y=cinza(r); n=s*(.50+1.5*y); g=G(m,14)*.45+G(m,46)*.55
    return r+f*(n+g*(1-s)*.75*al)[...,None]*np.array([1.03,1.,.99],np.float32)
# ---------- camera
S=[(P[k][0],P[k][1],k) for k in P if k[0]!="C"]; ORD=[s[2] for s in S]
NI,NO=7,3
def mat(k,q,n,w):
    j=AJ[k]; dx=dy=ro=lz=0.
    i=ORD.index(k)
    if k[0]=="B":
        if "d" in j and k!="B16":
            o=8 if k=="B1" else NO; v=np.clip((q-(n-o))/o,0,1.15)**2.4; a=j["d"]; dx+=a[0]*v; dy+=a[1]*v; ro+=a[2]*v; lz+=a[3]*v
        if k!="B1":
            a=AJ[ORD[i-1]]["d"]; u=(1-np.clip(q/NI,-.1,1))**2.7; dx-=a[0]*u; dy-=a[1]*u; ro-=a[2]*u; lz-=a[3]*u*.55
        s=np.clip(q/n,0,1); lz+=.055*math.sin(math.pi*s)*(1 if i%2 else -1)+(.0 if i%2 else .055); ro+=(1.6*(s-.5))*(1 if i%2 else -1)
    else: lz+=.035*np.clip(q/n,0,1)
    if k=="B16": v=np.clip((q-(n-9))/9,0,1.1)**2.2; lz+=1.75*v; ro+=8*v
    z=j["z"]*math.exp(lz); tx,ty=j.get("t",(540,540)); x0,y0=j["c"][0]*w,j["c"][1]*W
    zz=j["z"]; my=min(540/zz+12,W/2); mx=min(540/zz+12,w/2); y0=min(max(y0,my),W-my); x0=min(max(x0,mx),w-mx)
    if k=="B16": f=np.clip((q-(n-13))/11,0,1); f=f*f*(3-2*f); x0+=f*(.445-j["c"][0])*w; y0+=f*(.37-j["c"][1])*W
    ca,sa=math.cos(math.radians(ro))*z,math.sin(math.radians(ro))*z
    return np.array([[ca,-sa,tx+dx*W-ca*x0+sa*y0],[sa,ca,ty+dy*W-sa*x0-ca*y0]],np.float32)
def warp(im,k,q,n,bm=4):
    h,w=im.shape[:2]; A,B=mat(k,q-.5,n,w),mat(k,q+.5,n,w); inv=[cv2.invertAffineTransform(M) for M in(A,B)]
    c=np.array([[0,0,1],[W,0,1],[0,W,1],[W,W,1]]).T; d=np.abs(np.vstack([A,[0,0,1]])@np.vstack([inv[1],[0,0,1]])@c-c).max(); m=int(np.clip(d/3,1,56))
    if m<=2: return cv2.warpAffine(im,mat(k,q,n,w),(W,W),flags=1,borderMode=bm)
    r=0
    for u in np.linspace(-.75,.75,m): r=r+cv2.warpAffine(im,mat(k,q+u,n,w),(W,W),flags=1,borderMode=bm)
    return r/m
def tempo(k,q,n):
    m=len(F[k])-1; u=q/max(n-1,1)
    if k[0]=="A": return m*u
    return m*(u+.075*math.sin(2*math.pi*u))         # corre, assenta e corre de novo, sem parar
def base(k,q,n):
    r,al=clip(k,round(tempo(k,q,n)*8)/8)
    if k=="B1":
        f=np.interp(q,[13,19,27,n],[0,1.,.75,.85]); x=tempo(k,q,n); s=np.interp(x,[0,14,27],[0,-.004,-.010]); L=[[(a+s,b) for a,b in LE],[(a+.004*min(x/14,1),b) for a,b in LD]]
        r=r*al[...,None]*.92; r=acende(r,poli(r.shape[:2],L),f)
    if k=="B16":
        f=np.interp(q,[n-9,n-5,n-3],[0,1.,2.2]); r=acende(r,poli(r.shape[:2],[l16(tempo(k,q,n))]),f)
    return r,al
def caixa(z=1.):
    m=np.zeros((W,W),np.float32); a,b=int(540-462*z),int(540+462*z); cv2.rectangle(m,(a,a),(b,b),1,-1); return G(m,.8)
def linha(al,cor,f=1.):
    b=np.clip((G(al,4)-.5)/.12+.5,0,1); d=G(cv2.dilate(b,cv2.getStructuringElement(2,(9,9))),1.2); l=np.clip(d-al,0,1)
    return ((l*1.1+(G(l,14)*(1-al)*1.5+G(l,9)*al*.4))*f)[...,None]*np.array(cor,np.float32)
def limpa(al):
    b=np.uint8(G(al,2)>.5); c=cv2.findContours(b,0,2)[0]
    if not c: return al
    m=np.zeros_like(b); cv2.drawContours(m,[max(c,key=cv2.contourArea)],-1,1,-1); K=np.ones((9,9)); return np.maximum(al,G(cv2.erode(m,K).astype(np.float32),2))*G(cv2.dilate(m,K).astype(np.float32),2)
def atras(k,x,tx,ty,s):
    r,al=clip(k,x); al=limpa(al); j=AJ[k]; h,w=r.shape[:2]; z=j["z"]*s; M=np.array([[z,0,tx-z*j["c"][0]*w],[0,z,ty-z*j["c"][1]*h]],np.float32)
    return cv2.warpAffine(r,M,(W,W)),cv2.warpAffine(al,M,(W,W))
def limpa7(al):
    n,l,st,_=cv2.connectedComponentsWithStats(np.uint8(al>.4)); ok=[i for i in range(1,n) if st[i,4]>2500 and st[i,1]+st[i,3]>70]
    return al*G(cv2.dilate(np.isin(l,ok).astype(np.uint8),np.ones((7,7))).astype(np.float32),1.5)
def mb7(x):
    i=int(x); t=x-i; g=lambda j:limpa7(np.clip((cv2.imread(f"mb/B7/{min(j,32):03d}.png",0).astype(np.float32)/255-.3)/.6,0,1))
    if t<.13: return g(i)
    if t>.87: return g(i+1)
    f=fluxo("B7",i); X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(W,dtype=np.float32)); h=lambda m,s:cv2.remap(m,X+s*f[...,0],Y+s*f[...,1],1,borderMode=1)
    return (1-t)*h(g(i),-t)+t*h(g(i+1),1-t)
def b7(q,n):
    """tela cheia: ele em prata, a cidade de verdade atras acende em vermelho na batida"""
    u=q/max(n-1,1); x=round((6+25.9*(u+.06*math.sin(2*math.pi*u)))*8)/8
    r,_=clip("B7",x); al=mb7(x); T1,T2=9,28
    on=np.clip((q-T1+2)/3,0,1); pul=lambda t:math.exp(-t/6) if t>=0 else 0; k=on*(1+.9*pul(q-T1)+.7*pul(q-T2))
    y=cinza(r); lum=G(y,2.2)*.9+G(y,16)*1.1+G(y,60)*.9+.018                 # cidade desfocada, vira luz
    lum=lum*np.clip((np.arange(W)/W-.045)/.12,0,1)[:,None]
    bg=r*(1-on)+lum[...,None]*np.float32([.09,.06,1.0])*k
    if x<20: z=np.zeros_like(y); z[90:250,890:1005]=1; v=G(cv2.dilate(np.clip((G(y,2)-.55)/.15,0,1)*z,np.ones((11,11))),3); al=al*(1-v)   # luz da cidade entre os dedos
    m=G(al,.8)[...,None]; fr=r*1.12
    dentro=np.clip(G(1-al,13)-.05,0,1)*al                                     # a luz vermelha pega na borda dele
    fr=fr+(dentro*(.25+1.6*y)*.55*k)[...,None]*np.float32([.10,.07,1.])
    return warp(bg*(1-m)+fr*m,"B7",q,n)
def texto():
    ft=ImageFont.truetype("t.ttf",150); s="SYMBIOTE"; im=Image.new("L",(1080,300),0); d=ImageDraw.Draw(im); e=10; w=sum(ft.getlength(c)+e for c in s)-e; x=540-w/2
    for c in s: d.text((x,60),c,font=ft,fill=255); x+=ft.getlength(c)+e
    m=np.asarray(im,np.float32)/255; ys=np.where(m.max(1)>.3)[0]; M=np.float32([[1,-.12,.12*(ys[0]+ys[-1])/2],[0,1,540-(ys[0]+ys[-1])/2]]); return cv2.warpAffine(m,M,(W,W))
TX=texto()
def final(q):
    t=q-626; z=.62+.02*t/45; M=np.float32([[z,0,540-z*540],[0,z,540-z*540]]); m=cv2.warpAffine(TX,M,(W,W))
    if q in(626,627,630,631): return np.ones((W,W,3),np.float32)*(1-m[...,None])
    a=np.interp(q,[628,634,655,671],[1.15,1,1,.0]); g=G(m,6)*.5+G(m,26)*.8
    return (m[...,None]*np.float32([1,1,1])+g[...,None]*np.float32([.62,.60,.60]))*a
def quadro(q):
    if q>=626: im=final(q)
    else:
        s=[s for s in S if s[0]<=q<s[1]]
        if not s: return np.zeros((W,W,3),np.uint8)
        a,b,k=s[0]; d,n=q-a,b-a
        if k=="A3" and 4<=d<8: return np.zeros((W,W,3),np.uint8)          # pulso duplo da referencia
        im=b7(d,n) if k=="B7" else warp(base(k,d,n)[0],k,d,n)
        if k=="A1": im=im*np.interp(d,[0,4],[.35,1])
        if k in("A2","A3","A4","A5"): im=im*np.interp(d%8 if k=="A3" else d,[0,1],[1.25,1])
        if k=="A6" and q in(146,147,152,153,156,157,160): return np.full((W,W,3),255,np.uint8)
        if k=="B1": im=im*np.interp(d,[0,8,18],[0,.25,1]); im=im+np.interp(q,[161,162,164,166,168,170,172,174,176],[1,.92,.79,.64,.46,.29,.15,.05,0])
        if k=="B16":
            if q in(613,614,618,619): im=1-np.clip(im*1.15,0,1); im=im**1.1
            im=im+np.interp(d,[n-4,n-1],[0,.75])
    im=im.astype(np.float32); l=np.clip(im-.70,0,1); im=im+G(l,10)*.35+G(l,38)*.30
    return np.uint8(np.clip(im,0,1)*255+.5)
if __name__=="__main__":
    a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
    if o.endswith(".mp4"):
        p=subprocess.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1080x1080 -r 60 -i - -c:v libx264 -preset medium -threads 1 -crf 15 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 {o}".split(),stdin=subprocess.PIPE)
        for q in range(a,b+1): p.stdin.write(quadro(q).tobytes())
        p.stdin.close(); p.wait()
    else:
        os.makedirs(o,exist_ok=True)
        for q in map(int,sys.argv[4].split(",")): cv2.imwrite(f"{o}/{q:04d}.jpg",quadro(q))
