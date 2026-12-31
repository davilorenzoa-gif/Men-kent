import cv2,numpy as np,sys,subprocess
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
from plano import S,W,H,N,SS
cv2.setNumThreads(1); P={s[0]:s for s in S}; E=W/1080
REF=cv2.BORDER_REFLECT_101; LU=np.float32([.114,.587,.299])
L=lambda x,a,b:float(np.interp(x,a,b)); sm=lambda x:(lambda u:u*u*(3-2*u))(min(1,max(0,x)))
gb=lambda a,s:cv2.GaussianBlur(a,(0,0),s*E) if s>.25 else a
@lru_cache(None)
def arq(n): return np.load(f"cl/{n}.npy",mmap_mode="r"),np.load(f"cl/{n}_t.npy")
DIS=cv2.DISOpticalFlow_create(2)
@lru_cache(4)
def flx(n,i):
    F,_=arq(n); a,b=[cv2.cvtColor(cv2.resize(np.array(F[j]),(720,720),interpolation=3),6) for j in(i,i+1)]
    return [cv2.resize(cv2.GaussianBlur(DIS.calc(x,y,None),(0,0),2),(SS,SS))*(SS/720) for x,y in((a,b),(b,a))]
YY,XX=np.mgrid[0:SS,0:SS].astype(np.float32)
def cru(n,x):
    F,t=arq(n); i=int(np.clip(np.searchsorted(t,x,side="right")-1,0,len(t)-2)); g=t[i+1]-t[i]; u=float(np.clip((x-t[i])/g,0,1))
    if g>4: u=round(u)
    A=np.array(F[i]).astype(np.float32)
    if u<.04: return A
    B=np.array(F[i+1]).astype(np.float32)
    if u>.96: return B
    f,h=flx(n,i); a=cv2.remap(A,XX-f[...,0]*u,YY-f[...,1]*u,cv2.INTER_CUBIC,borderMode=REF); b=cv2.remap(B,XX-h[...,0]*(1-u),YY-h[...,1]*(1-u),cv2.INTER_CUBIC,borderMode=REF)
    d=cv2.GaussianBlur(np.abs(a-b).mean(2),(0,0),5); k=np.clip((d-9)/14,0,1)[...,None]; m=u*(1-k)+k*float(u>.5); return a*(1-m)+b*m
@lru_cache(None)
def curva(n):
    F,_=arq(n); im=np.stack([cv2.resize(np.array(F[j]),(120,120),interpolation=3) for j in np.linspace(1,len(F)-2,7).astype(int)]).astype(np.float32)
    p=np.percentile(im@LU,[3,12,30,55,80,93,99]); alvo=np.array([5,15,33,62,116,186,250.]); al=p*.42+alvo*.58; al[0]=min(5,p[0]+3); al[-1]=250
    if n=="bad": al=p*np.array([.6,.7,.8,.95,1.08,1.1,1.05]); al[-1]=253
    if p[1]<6: al[:2]=[1,4]     # fundo preto de palco continua preto
    x=np.concatenate([[0],np.maximum.accumulate(p+np.arange(7)*.5),[256]]); return np.interp(np.arange(256),x,np.concatenate([[0],np.maximum.accumulate(al),[255]])).astype(np.float32)
CO=np.load("cores.npz")
def cor(a,n,pb=0):
    if n in("mira","azul"):     # curva por canal, tirada da mesma cena na referencia
        a=np.clip(a,0,255); m=[a[...,0]*.45+a[...,1]*.55,a[...,1]*.9+a[...,2]*.1,a[...,1]*.72+a[...,2]*.28]; o=[]
        for c in range(3):
            x=np.maximum.accumulate(np.concatenate([[0],CO[f"{n}{c}x"]+np.arange(13)*.3,[262]])); y=CO[f"{n}{c}y"]*np.interp(CO[f"{n}{c}y"],[0,40,140,230],[1,1.04,1.06,1] if n=="azul" else [1,1.10,1.12,1]); y=np.concatenate([[0],y,[255]]); k=np.arange(0,263); g=np.interp(k,x,y); g=np.convolve(np.pad(g,9,"edge"),np.ones(19)/19,"valid"); o.append(np.interp(m[c],k,g))
        return np.dstack(o).astype(np.float32)
    c=P[n][9]; azul=c.get("azul",.06); pb=max(pb,c.get("pb",0)); a=np.clip(a,0,255)
    l=(a@LU) if not azul>.3 else a@np.float32([.34,.42,.24]); nl=np.interp(l,np.arange(256),curva(n)).astype(np.float32)
    b=cv2.resize(cv2.GaussianBlur(cv2.resize(nl,(W//4,H//4)),(0,0),9),(nl.shape[1],nl.shape[0])); nl=np.clip(nl+.16*(nl-b)*np.clip(1-abs(nl-120)/150,0,1),0,255)
    o=a*np.clip((nl+2)/(l+2),0,2.8)[...,None]; o=nl[...,None]*.14+o*.86
    w=np.clip(1-nl/150,0,1)[...,None]; o+=w*np.float32([9,2,-4])
    if azul: o=o*(1-azul)+nl[...,None]*np.float32([1.27,.97,.73])*azul
    if "sat" in c: g=(o@LU)[...,None]; o=g+(o-g)*c["sat"]
    if "con" in c: k=np.clip(o,0,255)/255; o=255*(k*(1-c["con"])+(k*k*(3-2*k))*c["con"])
    if pb: o=o*(1-pb)+nl[...,None]*np.float32([.97,.99,1.03])*pb
    return np.clip(o,0,255).astype(np.float32)
def M(n,z,r,q):
    s=P[n]; at=lambda c,i:L(q,[k[0] for k in s[9][c]],[k[1] for k in s[9][c]]) if c in s[9] else s[i]; cx,cy,zz=at("cx",5)*SS,at("cy",6)*SS,at("zz",7)*z*H/SS
    hw=W/2/zz; cx=min(max(cx,hw),SS-hw) if hw*2<SS else SS/2; hh=H/2/zz; cy=min(max(cy,hh),SS-hh) if hh*2<SS else SS/2
    R=cv2.getRotationMatrix2D((cx,cy),r,zz); R[0,2]+=W/2-cx; R[1,2]+=H/2-cy; return R
def nit(a): return np.clip(a+.20*(a-cv2.GaussianBlur(a,(0,0),1.3))+.14*(a-cv2.GaussianBlur(a,(0,0),3.5)),0,255)
# batidas dentro de cada cena: o tempo da cena corre no golpe e quase para ate o proximo
BT={"aba":(159,183),"bracos":(182,198),"palco":(199,217,218,239),"azul":(239,259,280,296,316),"preto":(316,341,356),"billie":(356,374),"grupo":(375,395),"pista":(395,415,436,450,473),"briga":(473,496,514),"foco":(514,531),"lean":(531,554,571,592,604,630),"amarela":(629,651,672),"bad":(672,693,710),"grito":(710,740)}
def seg(n,q):
    B=BT[n]; i=max(k for k in range(len(B)-1) if B[k]<=q or k==0); return i,B[i],B[i+1]
def tempo(n,q):
    if n not in BT: return q
    i,a,b=seg(n,q); u=min(1,max(0,(q-a)/(b-a))); p=.16*u+.68*(1-np.exp(-6*u))/(1-np.exp(-6))+.16*u**7; return a+(b-a)*min(p,.9999)
AM={"azul":(.15,6),"lean":(.13,5),"pista":(.10,4),"briga":(.13,-4),"amarela":(.12,5),"bad":(.10,-4)}   # tranco nas batidas internas
def gesto(n,q):
    s=P[n]; r=s[8]
    if n=="mira": return 1+.12*q/158,-3+4*sm(q/158)
    i,a,b=seg(n,q); k=q-a; f=b-q; z=1+.045*(1-np.exp(-k/14)); sg=1 if i%2 else -1
    if n in AM:
        A=AM[n]
        if i: d=np.exp(-k/2.4); z*=1+A[0]*d; r+=sg*A[1]*d
        if i<len(BT[n])-2: e=max(0,1-f/7)**2.6; z*=1+A[0]*.55*e; r+=sg*A[1]*.6*e      # puxa antes de soltar
        r+=sg*1.2*(1-np.exp(-k/12))
    if n=="preto" and q>=341: z=1.0+.34*((q-341)/14)**2.6
    if n=="grupo" and q>=391: z=1.14-.04*(q-391)
    return z,r
def pulso(n,q):      # a luz sobe junto com o golpe
    if n not in BT: return 1.
    i,a,b=seg(n,q); k=q-a; f=b-q; return 1+.30*np.exp(-k/5)+(.16*max(0,1-f/5)**2 if n in AM else 0)
def luz(a,g): return a if g<1.01 else 255*(1-(1-np.clip(a,0,255)/255)**g)*.6+np.clip(a*g,0,255)*.4
# chegada de cada cena: (zoom, giro, desfoque, duracao), medidos na referencia
ENT={"aba":(159,.10,2,7,1.8),"bracos":(182,.36,-9,6,1.3),"palco":(199,.05,0,2,1.6),"azul":(239,.10,3,9,1.1),"preto":(316,.62,0,6,2.3),"billie":(356,.75,-16,5,1.7),"grupo":(375,.42,6,3,2.2),"pista":(395,.07,0,7,1.2),"briga":(473,.10,0,5,1.6),"foco":(514,.08,0,6,1.5),"lean":(531,.09,0,7,1.4)}
def cena(n,q,pb,z=1,r=0,it=1):
    t=tempo(n,q); s=P[n]; x=L(t,[k[0] for k in s[4]],[k[1] for k in s[4]]); g=gesto(n,q); return cv2.warpAffine(cru(n,x),M(n,g[0]*z,g[1]+r,t),(W,H),flags=it,borderMode=REF)
def fig(n,q,pb=0):
    q=max(P[n][1],min(P[n][2],q)); e=99; am=gi=df=0; du=1
    if n in ENT: q0,am,gi,df,du=ENT[n]; e=q-q0
    ent=0<=e<9; g=pulso(n,q); bat=0
    if n in BT:
        i,a,b=seg(n,q); bat=(q-a<4 and (i or n not in ENT)) or (n in AM and b-q<=3 and i<len(BT[n])-2)
    if ent:
        d=np.exp(-e/du); K=11 if e<4 else 5; T=np.linspace(-.35,.35,3 if e<3 else 1) if e>=1 else [0]; o=0
        for k in range(K):
            o=o+cena(n,q+(T[k%len(T)] if len(T)>1 else 0),pb,1+am*d*(1.12-.35*k/K),gi*d*(1.1-.35*k/K))/K
        o=luz(cor(gb(o,df*np.exp(-e/1.5)),n,pb),g); return nit(o) if e>=3 else np.clip(o,0,255)
    if bat or (n=="preto" and q>346):     # borrao de movimento de verdade: 7 instantes dentro do quadro
        lo,hi=(P[n][1],P[n][2]) if n not in BT else (a,b-1e-3); K=14; w=.9 if n!="preto" else .7
        o=sum(cena(n,min(hi,max(lo,q+w*(k/(K-1)-.5))),pb) for k in range(K))/K; o=luz(cor(o,n,pb),g); return nit(o) if q-a>=2 and b-q>2 else np.clip(o,0,255)
    return nit(luz(cor(cena(n,q,pb,it=cv2.INTER_LANCZOS4),n,pb),g))
def risco(a,ang,n):
    n*=E; D=int(1900*E); s=.5; R=cv2.getRotationMatrix2D((W/2,H/2),ang,s); R[0,2]+=D/2-W/2; R[1,2]+=D/2-H/2
    b=cv2.warpAffine(a,R,(D,D),flags=1,borderMode=REF); k1,k2=max(1,int(n*s)),max(1,int(n*s*.45)); b=cv2.blur(cv2.blur(b,(k1,1)),(k2,1)); return cv2.warpAffine(b,cv2.invertAffineTransform(R),(W,H),flags=1)
YO,XO=np.mgrid[0:H,0:W].astype(np.float32); XN,YN=XO/E,YO/E
def onda(a,ang,w,arco=0,f=0):
    if not w and not arco: return a
    c,s=np.float32(np.cos(np.radians(ang))),np.float32(np.sin(np.radians(ang))); u=(XN-540)*c-(YN-675)*s; v=(XN-540)*s+(YN-675)*c
    d=w*(np.sin(u/300+v/200+f)+.45*np.sin(u/120-v/85+f*2)+.25*np.sin(v/28+u/260))+arco*((u-150)/540)**2; d=(d*E).astype(np.float32); return cv2.remap(a,XO+d*s,YO+d*c,1,borderMode=REF)
# viradas liquidas: (angulo do risco, comprimento, onda, arco, zoom extra)
V={"abre":[(-24,700,44,90),(3,620,48,60),(80,620,40,120),(14,330,16,60),(-20,190,4,0),(-66,120,0,0),(-66,95,0,0),(-66,62,0,0),(-66,24,0,0)],
   "verm":[(-31,620,16,60),(2,900,20,30),(86,430,24,0),(78,95,4,0),(74,40,0,0),(70,18,0,0)],
   "claro":[(-29,900,0,0),(0,1100,0,0),(88,430,4,0),(80,85,0,0),(74,30,0,0),(70,12,0,0)]}
def vira(a,k,t):
    if k>=len(V[t]): return a
    g,n,w,ar=V[t][k]; b=risco(a,g,n); b=onda(b,g,w,ar,k*1.3)
    if k<4: m=b.mean((0,1)); b=np.clip((b-m)*[1.9,1.8,1.5,1.2][k]+m,0,255)    # o risco perde contraste: devolve
    return b.astype(np.float32)
def tinge(a,k): return np.clip(a*(1-k)+(a*np.float32([.50,.46,1.0])+np.float32([4,0,10]))*k,0,255)
def puro(a): l=gb(a,2.5)@LU/255; r=np.clip(1.25*l**1.12,0,1)*255; return np.dstack([r*0,r*0,r]).astype(np.float32)
@lru_cache(None)
def nome(t="MICHAEL",tam=330,esp=10):
    f=ImageFont.truetype("fnt/league-gothic.ttf",int(tam*E)); im=Image.new("L",(W,H)); d=ImageDraw.Draw(im); w=[d.textlength(c,font=f) for c in t]; e=esp*E; x=(W-sum(w)-e*(len(t)-1))/2; b=d.textbbox((0,0),t,font=f); y=H*.5-(b[1]+b[3])/2
    for c,v in zip(t,w): d.text((x,y),c,font=f,fill=255); x+=v+e
    return (np.array(im)/255).astype(np.float32)[...,None]
def dentro(a,b,neg=0):      # nome com outra cena dentro das letras
    m=nome(); b=np.clip(b*1.35+75,0,255); b=255-b*.9 if neg else b; return a*(1-m)+b*m
def rgbsep(a,d):
    d*=E; f=lambda c,s:cv2.warpAffine(c,np.float32([[1,0,s*d],[0,1,s*d*.3]]),(W,H),borderMode=REF); return np.dstack([f(a[...,0],1),f(a[...,1],1),f(a[...,2],-1)])
BR=np.repeat(np.interp(np.arange(H)/H,[0,.02,.10,.6,1],[.80,.93,1,1,.80]).astype(np.float32)[:,None,None],W,1)*np.float32([255,255,255])
_m=Image.new("L",(W,H)); ImageDraw.Draw(_m).rounded_rectangle([int(k*E) for k in(7,7,1072,1342)],int(32*E),fill=255); _b=cv2.GaussianBlur(np.array(_m).astype(np.float32)/255,(0,0),5*E); BO=(_b*_b)[...,None]
VI=(1-.62*np.clip(np.hypot((XO-W/2)/(W*.62),(YO-H/2)/(H*.62))-.64,0,1)**1.4).astype(np.float32)[...,None]
PO=np.random.default_rng(7).random((80,6))
def poeira(a,q,k=1):
    c=np.zeros((H,W),np.float32)
    for x,y,v,s,f,b in PO: cv2.circle(c,(int(((x*W+q*(v-.5)*2.6+18*np.sin(q/40+f*9))%W)*8),int(((y*H-q*(.4+v))%H)*8)),int((.9+2.2*s**3)*8*E*.8),float(60+170*b*(.6+.4*np.sin(q/11+f*20))),-1,16,4)
    return a+cv2.GaussianBlur(c,(0,0),1.1)[...,None]*k*.9
def lav(a,q,p): k=L(q,p,[0,.62]); return tinge(a,k) if k>0 else a      # cor subindo antes do corte
def seca(a,q,q0,f=.8): k=f*np.exp(-(q-q0-1)/1.7) if q>q0 else 0; return tinge(a,k) if k>.02 else a
def corpo(q):
    if q<159: a=fig("mira",q); return lav(vira(a,q,"abre") if q<9 else a,q,[152,158])
    if q<182: a=fig("aba",q); return puro(a) if q==159 else seca(a,q,159)
    if q<197:
        if q==182: return dentro(fig("aba",181),fig("bracos",192))
        a=fig("bracos",q); return dentro(a,fig("aba",172)) if q==183 else a
    if q<239:
        if q in(217,227): return BR.copy()
        if q<200:
            b=fig("palco",202,pb=.88); k=q-197; b=cv2.warpAffine(b,np.float32([[1,0,0],[0,1.35,-H*.17]]),(W,H),borderMode=REF); b=np.clip(risco(b,90,[260,190,60][k])*1.12,0,255); w=int(W*[.10,.53,.87][k]); a=fig("bracos",q).copy(); a[:,:w]=b[:,(W-w)//2:(W-w)//2+w]; return a
        a=fig("palco",q,pb=L(q,[201,206],[.88,0]) if q<217 else (.5 if q<227 else 0))
        if q<204: a=risco(a,90,[34,22,12,6][q-200])
        if 217<q<227: a=gb(a*.88,L(q,[218,226],[3.2,1.6]))
        return a
    if q<316: return lav(fig("azul",q),q,[309,315])
    if q<356:
        if q==341: return BR.copy()
        a=fig("preto",q,pb=.6 if q>341 else 0)
        if q<341: return puro(a) if q==316 else seca(a,q,316,1)
        a=rgbsep(gb(a,L(q,[350,355],[0,2.5])),L(q,[347,350,352,354,355],[0,2,6,15,21])); return dentro(a,fig("mira",60),0) if q in(342,343) else a
    if q<374:
        a=fig("billie",q)
        if q==356: o=gb(fig("preto",355),4); return np.dstack([a[...,0],a[...,1],np.clip(o[...,2]*.9,0,255)])   # vermelho da cena que sai, ciano da que entra
        return rgbsep(a,L(q,[357,358,359,360,362],[34,19,11,6,0])) if q<362 else a
    if q==374: return BR.copy()
    if q<395: return fig("grupo",q)
    if q<473: return lav(fig("pista",q),q,[466,472])
    if q<514: a=fig("briga",q); return lav(puro(a) if q==473 else seca(a,q,473),q,[508,513])
    if q<531: a=fig("foco",q); return puro(a) if q==514 else lav(seca(a,q,514),q,[526,530])
    if q<629:
        a=fig("lean",q); a=puro(a) if q==531 else seca(a,q,531)
        if q in(539,540): a=dentro(a,fig("azul",250))
        if q>=626: r=np.clip(np.hypot((XO-W/2)/W,(YO-H/2)/H)*2-.45,0,1)[...,None]; a=a*(1-r)+onda(a,0,[5,12,24][q-626],0,1)*r
        return lav(a,q,[621,628])
    if q<672:
        a=fig("amarela",q); k=q-629
        if k<6: a=vira(a,k,"verm"); a=puro(a*1.5) if k==0 else a
        return a
    if q<710: a=fig("bad",q); return vira(a,q-672,"claro") if q<678 else a
    if q<740: a=fig("grito",q); return vira(a,q-710,"claro") if q<716 else a
    m=np.zeros((H,W,1),np.float32) if q in(743,747) else cv2.warpAffine(nome(),cv2.getRotationMatrix2D((W/2,H/2),0,1+.0012*(q-740)),(W,H),flags=1)[...,None]; return np.repeat(m,3,2)*250.*L(q,[775,782],[1,0])
def quadro(q):
    a=corpo(q).astype(np.float32)
    if q not in(217,227,341,374):
        if q<740: g=cv2.GaussianBlur(cv2.resize(np.clip(a-195,0,60),(W//4,H//4),interpolation=3),(0,0),9*E); a=(a+cv2.resize(g,(W,H))*.4)*VI
        a=poeira(a,q,1 if q<740 else 1.1*L(q,[775,782],[1,0]))
    a=a*BO+cv2.resize(np.random.default_rng(q).normal(0,1.2,(H//2,W//2)).astype(np.float32),(W,H))[...,None]; assert a.shape==(H,W,3); return np.clip(a,0,255).astype(np.uint8)
if __name__=="__main__":
    if sys.argv[1]=="pv":
        for q in map(int,sys.argv[3].split(",")): cv2.imwrite(f"{sys.argv[2]}/{q:04d}.png",quadro(q))
    else:
        a,b=int(sys.argv[1]),int(sys.argv[2]); p=subprocess.Popen(f"ffmpeg -y -loglevel error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 60 -i - -c:v libx264 -qp 8 -preset veryfast -threads 1 -pix_fmt yuv444p {sys.argv[3]}".split(),stdin=subprocess.PIPE)
        for q in range(a,b): p.stdin.write(quadro(q).tobytes())
        p.stdin.close(); p.wait(); print("ok",sys.argv[3])
