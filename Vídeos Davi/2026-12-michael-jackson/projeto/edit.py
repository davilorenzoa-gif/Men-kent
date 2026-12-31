import cv2,numpy as np,sys,subprocess,os
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from plano import S,W,H,N
cv2.setNumThreads(1); P={s[0]:s for s in S}
BIC=cv2.INTER_CUBIC; REF=cv2.BORDER_REFLECT_101
L=lambda x,a,b:float(np.interp(x,a,b)); sm=lambda x:(lambda u:u*u*(3-2*u))(min(1,max(0,x)))
@lru_cache(None)
def arq(n): return np.load(f"cl/{n}.npy",mmap_mode="r"),np.load(f"cl/{n}_t.npy")
@lru_cache(None)
def alfas(n): return np.load(f"cl/{n}_a.npy",mmap_mode="r")
DIS=cv2.DISOpticalFlow_create(2)
@lru_cache(8)
def flx(n,i):
    F,_=arq(n); a,b=[cv2.cvtColor(cv2.resize(np.array(F[j]),(540,540),interpolation=3),6) for j in(i,i+1)]
    return [cv2.resize(cv2.GaussianBlur(DIS.calc(x,y,None),(0,0),2),(1080,1080))*2 for x,y in((a,b),(b,a))]
YY,XX=np.mgrid[0:1080,0:1080].astype(np.float32)
def cru(n,x,al=False):
    F,t=arq(n); i=int(np.clip(np.searchsorted(t,x,side="right")-1,0,len(t)-2)); u=float(np.clip((x-t[i])/(t[i+1]-t[i]),0,1))
    A,B=np.array(F[i]).astype(np.float32),np.array(F[i+1]).astype(np.float32)
    if al: aa=[cv2.resize(np.array(alfas(n)[j]).astype(np.float32),(1080,1080)) for j in(i,i+1)]; A,B=np.dstack([A,aa[0]]),np.dstack([B,aa[1]])
    if u<.03: return A
    if u>.97: return B
    f,g=flx(n,i); r=lambda I,v,k:cv2.remap(I,XX+v[...,0]*k,YY+v[...,1]*k,1,borderMode=REF)
    a=r(A,f,-u) if True else A; b=r(B,g,-(1-u))
    # onde as duas versoes discordam muito, fica com a mais proxima (evita fantasma)
    d=np.abs(a[...,:3]-b[...,:3]).mean(2); d=cv2.GaussianBlur(d,(0,0),4); k=np.clip((d-14)/22,0,1)[...,None]; m=u*(1-k)+k*float(u>.5)
    return a*(1-m)+b*m
@lru_cache(None)
def curva(n):     # leva cada cena pro tom medido na referencia
    F,_=arq(n); im=np.stack([cv2.resize(np.array(F[j]),(120,120),interpolation=3) for j in np.linspace(1,len(F)-2,7).astype(int)]).astype(np.float32)
    p=np.percentile(im@np.float32([.114,.587,.299]),[3,12,30,55,80,93,99]); alvo=np.array([6,17,36,68,122,190,250.]); 
    al=p*.42+alvo*.58; al[0]=5; al[-1]=250
    x=np.concatenate([[0],np.maximum.accumulate(p+np.arange(7)*.5),[256]]); return np.interp(np.arange(256),x,np.concatenate([[0],np.maximum.accumulate(al),[255]])).astype(np.float32)
def cor(a,n,pb=0,azul=None):
    c=P[n][9]; azul=c.get("azul",.1) if azul is None else azul; pb=max(pb,c.get("pb",0))
    l=a@np.float32([.114,.587,.299]); nl=np.interp(l,np.arange(256),curva(n)).astype(np.float32)
    # clareza local, como o acabamento da referencia
    k=np.clip(1-l/46,0,1); a=a*(1-k[...,None])+cv2.GaussianBlur(a,(0,0),4)*k[...,None]; l=a@np.float32([.114,.587,.299]); nl=np.interp(l,np.arange(256),curva(n)).astype(np.float32)   # preto sem quadradinho de compressao
    b=cv2.GaussianBlur(nl,(0,0),22); nl=nl+.2*(nl-b)*np.clip(1-abs(nl-120)/150,0,1); nl=np.clip(nl,0,255)
    g=np.clip((nl+2)/(l+2),0,2.6)[...,None]; o=a*g
    s=.86; o=nl[...,None]*(1-s)+o*s
    w=np.clip(1-nl/150,0,1)[...,None]; o+=w*np.float32([11,3,-5])*(1 if n!="lean" else .6)      # sombra fria
    if azul: o=o*(1-azul)+nl[...,None]*np.float32([1.28,1.02,.78])*azul
    if pb: o=o*(1-pb)+nl[...,None]*np.float32([1.02,1,.99])*pb
    return np.clip(o,0,255).astype(np.float32)
def M(n,z,r,q=0,dx=0,dy=0):
    s=P[n]; at=lambda c,i:L(q,[k[0] for k in s[9][c]],[k[1] for k in s[9][c]]) if c in s[9] else s[i]; cx,cy,zz=at("cx",5)*1080,at("cy",6)*1080,at("zz",7)*z*H/1080; R=cv2.getRotationMatrix2D((cx,cy),r,zz); R[0,2]+=W/2-cx+dx; R[1,2]+=H/2-cy+dy; return R
def nit(a): return np.clip(a+.55*(a-cv2.GaussianBlur(a,(0,0),1.5))+.3*(a-cv2.GaussianBlur(a,(0,0),4)),0,255)
def tempo(n,q): k=P[n][4]; return L(q,[x[0] for x in k],[x[1] for x in k])
def fecho(n): return [(k,a[1]) for k,a in enumerate(P[n][4])]
def gesto(n,q):   # zoom e inclinacao: empurra devagar e volta na batida
    s=P[n]; z=1+.05*(q-s[1])/(s[2]-s[1]); r=s[8]; 
    B={"diana":(239,259,280,296,317),"lean":(531,554,571,592,604,631),"motown":(395,415,436,450,474),"palco":(197,218,228,240)}.get(n)
    if B:
        k=[i for i in range(len(B)-1) if B[i]<=q][-1]; u=(q-B[k])/(B[k+1]-B[k]); e=u**2.2; sg=1 if k%2 else -1
        amp={"diana":(.13,5),"lean":(.12,4),"motown":(.07,2.5),"palco":(.05,0)}[n]
        z=1+amp[0]*e+.02*k; r=s[8]*(1 if n=="diana" else 0)+sg*amp[1]*e
        if k and q-B[k]<4: z*=1+.03*(1-(q-B[k])/4)
    if n=="ouro": z=1.0+.05*(q-316)/24 if q<341 else 1.02+.40*((q-341)/15)**2.4
    if n=="bow": z=1.0+.13*(q/158); r=-4+5*sm(q/158)
    if n=="thriller" and q>=391: z=1.16-.05*(q-391)
    if n=="sombra": z=1+.12*sm((q-473)/41)
    if n=="olhar": z=1+.14*sm((q-709)/31)
    return z,r
ENT={"costas":159,"grito":182,"diana":239,"ouro":316,"motown":395,"sombra":473,"rock":514,"lean":531,"chapeu":356,"thriller":375}
def fig(n,q,pb=0,al=False,sub=True):   # cena pronta em 1080x1350, com a chegada de zoom borrado
    q=max(P[n][1],min(P[n][2],q)); a=cru(n,tempo(n,q),al); c=np.dstack([cor(a[...,:3],n,pb),a[...,3]]) if al else cor(a,n,pb)
    e=q-ENT.get(n,-99); z,r=gesto(n,q); o=0
    if 0<=e<8:
        am=(.55 if n!="ouro" else .4)*np.exp(-e/1.9); K=9 if e<4 else 5
        for k in range(K): o=o+cv2.warpAffine(c,M(n,z*(1+am*(1-.45*k/K)),r+am*7*(1-.5*k/K),q),(W,H),flags=1,borderMode=REF)/K
        g=7*np.exp(-e/2.2); o=cv2.GaussianBlur(o,(0,0),g) if g>.5 else o
        if e>=3: o=nit(o)
        return np.clip(o,0,255)
    o=cv2.warpAffine(c,M(n,z,r,q),(W,H),flags=BIC,borderMode=REF); 
    if al: return np.dstack([nit(np.clip(o[...,:3],0,255)),np.clip(o[...,3],0,1)])
    return nit(np.clip(o,0,255))
def risco(a,ang,n):
    D=1900; s=.5; R=cv2.getRotationMatrix2D((W/2,H/2),ang,s); R[0,2]+=D/2*1-W/2; R[1,2]+=D/2-H/2
    b=cv2.warpAffine(a,R,(D,D),flags=1,borderMode=REF); b=cv2.blur(b,(max(1,int(n*s)),1)); b=cv2.blur(b,(max(1,int(n*s*.6)),1)); return cv2.warpAffine(b,cv2.invertAffineTransform(R),(W,H),flags=1)
YO,XO=np.mgrid[0:H,0:W].astype(np.float32)
def redemoinho(a,k,forca=1):   # virada liquida: gira riscada, ondula e assenta
    ang=[24,0,88,-8,-30,68,-60,60][k]; n=[1500,1300,760,300,120,60,30,14][k]*forca; w=[95,80,60,34,14,6,2,0][k]
    b=risco(a,ang,n) if n>3 else a
    c,s=np.float32(np.cos(np.radians(ang))),np.float32(np.sin(np.radians(ang))); u,v=XO*c-YO*s,XO*s+YO*c
    d=w*(np.sin(u/210+v/330+k*1.7)+.5*np.sin(u/95-v/160+k)); d=d.astype(np.float32); return cv2.remap(b,XO+d*s,YO+d*c,1,borderMode=REF) if w else b
def verm(a,k,puro=0):
    l=a@np.float32([.114,.587,.299]); p=np.dstack([l*.60+10,l*.50+2,np.minimum(255,l*1.05+16)]).astype(np.float32); o=a*(1-k)+p*k
    if puro: o=o*(1-puro)+np.dstack([l*.02,l*.02,np.clip(l*1.7-6,0,255)])*puro
    return np.clip(o,0,255)
@lru_cache(None)
def letra(t,tam,fonte="bebas-neue",esp=6,y=.5):
    f=ImageFont.truetype(f"fnt/{fonte}.ttf",tam); im=Image.new("L",(W,H)); d=ImageDraw.Draw(im); ws=[d.textlength(c,font=f) for c in t]; x=(W-sum(ws)-esp*(len(t)-1))/2; b=d.textbbox((0,0),t,font=f); yy=H*y-(b[1]+b[3])/2
    for c,w in zip(t,ws): d.text((x,yy),c,font=f,fill=255); x+=w+esp
    return (np.array(im)/255).astype(np.float32)[...,None]
NOME=lambda y=.5:letra("DAVI",430,"league-gothic",20,y)
def nomeia(a,b,k=1): m=NOME(.70)*k; s=cv2.GaussianBlur(m,(0,0),26)[...,None]; return a*(1-.6*s)*(1-m)+np.clip(b*1.2+125,0,255)*m
def rgbsep(a,d):    # vermelho pra um lado, ciano pro outro
    f=lambda c,s:cv2.warpAffine(c,np.float32([[1+s*d*2e-4,0,s*d],[0,1+s*d*2e-4,s*d*.35]]),(W,H),borderMode=REF); return np.dstack([f(a[...,0],1),f(a[...,1],1),f(a[...,2],-1)])
BR=np.repeat(np.linspace(1,.84,H,dtype=np.float32)[:,None,None],W,1)*np.float32([252,252,252])
# borda escura arredondada + sombra dos cantos + poeira
def _borda():
    m=Image.new("L",(W,H)); ImageDraw.Draw(m).rounded_rectangle((7,7,W-8,H-8),34,fill=255); b=cv2.GaussianBlur(np.array(m).astype(np.float32)/255,(0,0),6)
    r=np.hypot((XO-W/2)/(W*.62),(YO-H/2)/(H*.62)); return (b*b)[...,None],(1-.42*np.clip(r-.62,0,1)**1.4*1.6).astype(np.float32)[...,None]
BO,VI=_borda(); G=np.random.default_rng(7); PO=G.random((95,6))
def poeira(a,q,k=1):
    c=np.zeros((H//2,W//2),np.float32)
    for x,y,v,s,f,b in PO:
        px=(x*W+q*(v-.5)*2.2+14*np.sin(q/40+f*9))%W; py=(y*H-q*(.35+v*.9))%H; cv2.circle(c,(int(px*8),int(py*8)),int((.9+1.9*s**3)*8),float(60+170*b*(.6+.4*np.sin(q/11+f*20))),-1,16,4)
    c=cv2.GaussianBlur(c,(0,0),.8); return a+cv2.resize(c,(W,H))[...,None]*k*.62
PAL=[(259,"KING"),(280,"OF"),(296,"POP")]
def corpo(q):
    if q<159:
        a=fig("bow",q); 
        if q<8: a=redemoinho(a,q)
        k=L(q,[150,158],[0,.6]); return verm(a,k) if k else a
    if q<182:
        a=fig("costas",q); 
        if q==159: return verm(a,1,1)
        return verm(a,L(q,[160,171],[.6,0]))
    if q<197:
        if q==182: return nomeia(fig("costas",q),fig("grito",190))
        a=fig("grito",q)
        return nomeia(a,fig("costas",172)) if q==183 else a
    if q<239:
        if q in(217,227): return BR.copy()
        if q<200:
            a=fig("grito",q); b=risco(fig("palco",200,pb=1),90,[620,420,170][q-197]); w=int(W*[.13,.52,.86][q-197]); a=a.copy(); a[:,:w]=b[:,W-w:] if q<199 else b[:,:w]; return a
        pb=L(q,[202,212],[1,0]) if q<217 else (.8 if q<227 else 0); a=fig("palco",q,pb=pb)
        if q<204: a=cv2.GaussianBlur(risco(a,90,[60,34,18,8][q-200]),(0,0),1.2)
        if 217<q<227: a=cv2.GaussianBlur(a*.72,(0,0),L(q,[218,224],[6,.6]))
        return a
    if q<316:
        w=[p for p in PAL if q>=p[0]]
        if w:      # letra gigante ATRAS dele, uma palavra por batida
            f=fig("diana",q,al=True); a,al=f[...,:3],f[...,3:]; k=q-w[-1][0]; t=w[-1][1]; tam={"KING":800,"OF":1080,"POP":1000}[t]; m=letra(t,tam,"league-gothic",0,.45)
            z=1+.35*np.exp(-k/1.6)+.0016*k; m=cv2.warpAffine(m,cv2.getRotationMatrix2D((W/2,H*.45),0,z),(W,H),flags=1)[...,None]
            if k<3: m=cv2.GaussianBlur(m,(0,0),7-2*k)[...,None]
            fim=dict(zip((259,280,296),(279,295,315)))[w[-1][0]]; o=m*(1-al)*(L(q,[fim-3,fim+1],[.93,0]) if t=="POP" else .93); a=a*(1-o)+np.float32([248,238,228])*o; g=cv2.GaussianBlur(cv2.resize(o,(W//4,H//4)),(0,0),14); a=a+cv2.resize(g,(W,H))[...,None]*np.float32([60,36,20])*(1-.6*al)
        else: a=fig("diana",q)
        k=L(q,[308,315],[0,.6]); return verm(a,k) if k else a
    if q<356:
        if q==341: return BR.copy()
        a=fig("ouro",q,pb=L(q,[341,342],[0,.72]))
        if q==316: return verm(a,1,1)
        if q<324: a=verm(a,L(q,[317,324],[.7,0]))
        if q>341: a=rgbsep(cv2.GaussianBlur(a,(0,0),L(q,[348,355],[.3,5])),L(q,[343,350,355],[0,9,30]))
        return nomeia(a,fig("chapeu",364)) if q in(342,343) else a
    if q<374: a=fig("chapeu",q); return rgbsep(a,L(q,[356,359,362],[60,22,0])) if q<362 else a
    if q==374: return BR.copy()
    if q<395: return fig("thriller",q)
    if q<473:
        a=fig("motown",q); k=L(q,[466,472],[0,.6]); return verm(a,k) if k else a
    if q<514:
        a=fig("sombra",q); a=verm(a,L(q,[473,481],[.6,0])) if q<481 else a; k=L(q,[508,513],[0,.6]); return verm(a,k) if k else a
    if q<531:
        a=fig("rock",q)
        if q==514: return verm(a,1,1)
        return verm(a,max(L(q,[515,522],[.7,0]),L(q,[526,530],[0,.6])))
    if q<629:
        a=fig("lean",q)
        if q==531: return verm(a,1,1)
        if q<539: a=verm(a,L(q,[532,539],[.7,0]))
        if q in(539,540): return nomeia(a,fig("amarela",650))
        for b in(571,604):       # fantasma espelhado do Mustang (r0), curto
            k=q-b
            if 0<=k<7:
                u=np.exp(-k/2.2)*.55; g=cv2.warpAffine(a[:,::-1],cv2.getRotationMatrix2D((W/2,H/2),0,1.12+.05*k),(W,H),borderMode=REF); a=255-(255-a)*(255-g*u)/255
        k=L(q,[622,628],[0,.65]); return verm(a,k) if k else a
    if q<671:
        a=fig("amarela",q); return (verm(redemoinho(a,q-629),L(q,[629,633],[1,0]),L(q,[629,630,631],[.9,.35,0])) if q<637 else a)
    if q<709: a=fig("aba",q); return redemoinho(a,q-671) if q<679 else a
    if q<740: a=fig("olhar",q); return redemoinho(a,q-709) if q<717 else a
    m=NOME(); k=q-740; z=1+.0012*k; m=cv2.warpAffine(m,cv2.getRotationMatrix2D((W/2,H/2),0,z),(W,H),flags=1)[...,None]; return np.repeat(m,3,2)*250.*L(q,[775,782],[1,0])
def quadro(q):
    a=corpo(q).astype(np.float32); bco=q in(217,227,341,374)
    if not bco:
        if q<740: g=cv2.GaussianBlur(cv2.resize(np.clip(a-190,0,65),(W//4,H//4),interpolation=3),(0,0),9); a=a+cv2.resize(g,(W,H))*.55; a=a*VI
        a=poeira(a,q,1 if q<740 else 1.1*L(q,[775,782],[1,0]))
    a=a*BO; r=np.random.default_rng(q).normal(0,1.5,(H//2,W//2)).astype(np.float32); a=a+cv2.resize(r,(W,H))[...,None]; return np.clip(a,0,255).astype(np.uint8)
if __name__=="__main__":
    if sys.argv[1]=="pv":
        for q in map(int,sys.argv[3].split(",")): cv2.imwrite(f"{sys.argv[2]}/{q:04d}.png",quadro(q))
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2]); p=subprocess.Popen(f"ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 60 -i - -c:v libx264 -qp 8 -preset veryfast -threads 1 -pix_fmt yuv444p {sys.argv[3]}".split(),stdin=subprocess.PIPE)
        for q in range(a,b): p.stdin.write(quadro(q).tobytes())
        p.stdin.close(); p.wait(); print("ok",sys.argv[3])
