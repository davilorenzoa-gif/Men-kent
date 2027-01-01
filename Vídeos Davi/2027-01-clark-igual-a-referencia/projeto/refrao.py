# refrao.py : quadro final do refrao 1338-1851 : quadro_r(q,W)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np,functools,os
from v_q2 import nome
from cor2 import quadro2,plano,NEG,S
from drop import rasgo
from barra import fator
import fatias as Fa, texto_pb as X
from scipy.special import ndtr
CQ=[1373,1374,1379,1385,1391,1397,1403,1409,1415,1421,1430]; CY=[1110,1076,1048,912,752,592,452,340,248,160,-30]
FS=S+'fontes/cand/game_of_squids/Game Of Squids.ttf'
TP=np.array([[1719,425,870,350],[1722,500,874,352],[1727,527,884,356],[1733,540,919,382],[1736,544,922,399],[1740,545,928,420],[1743,542,945,490],[1746,535,972,570],[1750,520,1042,660],[1754,515,1110,720]],float)
@functools.lru_cache(2)
def _peito(txt='KAL-EL'):
    from PIL import Image,ImageDraw,ImageFont
    f=ImageFont.truetype(FS,300); b=f.getbbox(txt); im=Image.new('L',(b[2]-b[0]+80,b[3]-b[1]+80),0); ImageDraw.Draw(im).text((40-b[0],40-b[1]),txt,255,font=f); return np.float32(im)/255
def peito(o,q,W):
    if not 1719<=q<=1754: return o
    cx,cy,w=[np.interp(q,TP[:,0],TP[:,j]) for j in (1,2,3)]; A=_peito(); k=W/1080; h0,w0=A.shape; h=62*w/399; sx=w*k/(w0-80); sy=h*k/(h0-80); M=np.float32([[sx,0,cx*k-w0/2*sx],[0,sy,cy*k-h0/2*sy]]); a=cv2.warpAffine(cv2.GaussianBlur(A,(0,0),.45/min(sx,sy)) if min(sx,sy)<.7 else A,M,(W,W),flags=1)
    g=float(np.interp(q,[1719,1726,1732],[1,.35,0]))      # fatias do texto no comeco
    if g>0:
        r=np.random.default_rng(q//2); n=14; d=np.zeros(Fa.NB); i0=int((cy-h)/Fa.BH); d[max(i0,0):i0+n]=r.normal(0,60*g,len(d[max(i0,0):i0+n]))*(r.random(len(d[max(i0,0):i0+n]))<.55); a=Fa.desl(a,d,W)
    a=cv2.GaussianBlur(a,(0,0),float(np.interp(q,[1719,1725,1740,1754],[3,1.2,1.5,6]))*k); op=float(np.interp(q,[1719,1723,1752,1754],[.35,1,1,0])); ray=float(np.interp(q,[1737,1741,1746,1754],[0,.6,1,1])); g1=cv2.GaussianBlur(a,(0,0),9*k); g2=cv2.GaussianBlur(a,(0,0),30*k)
    o=o+g1[...,None]*np.float32([190,120,60])*op*.8+g2[...,None]*np.float32([120,60,20])*op
    if ray>0:
        n=int(81*k)|1; K=np.zeros((n,n),np.float32); cv2.line(K,(int(n*.3),0),(int(n*.7),n-1),1,1); K*=cv2.getGaussianKernel(n,n/5).astype(np.float32); K/=K.sum(); o=o+np.minimum(cv2.filter2D(a,-1,K)*3.2,1)[...,None]*np.float32([255,235,225])*ray*op
    a=(a*op)[...,None]; return o*(1-a)+np.float32([255,250,246])*a
def barras_r(o,q,W):
    """barras pretas de borda rasgada"""
    b=rasgo(q)
    if b is None: return o
    k=W/1080; t,u,it,iu=b; x=np.linspace(-.5,.5,W); r=np.random.default_rng(q//2*7); n=lambda:np.interp(np.arange(W),np.linspace(0,W,160),cv2.GaussianBlur(r.normal(0,1,(1,160)).astype(np.float32),(0,0),1.4)[0])*9
    y=(np.arange(W)+.5)/k-.5; a=ndtr((y[:,None]-(t+it*x+n())[None])/5)*ndtr(((u+iu*x+n())[None]-y[:,None])/5); return o*a[...,None].astype(np.float32)
def estrela(o,q,W):
    if not 1762<=q<=1793: return o
    Q=[1763,1774,1780,1785,1789,1791,1793]; x=np.interp(q,Q,[597,600,602,617,632,643,652]); y=np.interp(q,Q,[184,182,178,181,175,172,157]); f=float(np.interp(q,[1762,1770,1785,1793],[0,.35,.8,1])); k=W/1080; X_,Y_=np.meshgrid((np.arange(W)+.5)/k-.5-x,(np.arange(W)+.5)/k-.5-y); E=0
    for an,L in ((0,150),(60,90),(120,90)):
        c,s=np.cos(np.radians(an)),np.sin(np.radians(an)); u=X_*c+Y_*s; v=-X_*s+Y_*c; E=E+np.exp(-np.abs(u)/(L*f*.35+1))*np.exp(-(v/(1.3+1.6*f))**2)
    E=E*.45+.9*np.exp(-(X_**2+Y_**2)/(2*(3+4*f)**2)); return o+np.float32(np.minimum(E,1.4)*f)[...,None]*np.float32([255,225,215])
from pb_luz import luz_pb
from cor2 import base2
def quadrado(q,W):
    """1531-1534: o plano encolhido num quadrado de borda macia"""
    k=W/1080; L={1531:478,1532:470,1533:452,1534:440}[q]; c0=({1531:545,1532:545,1533:548,1534:548}[q],{1531:535,1532:533,1533:528,1534:528}[q]); y,x=np.mgrid[0:W,0:W]/k; e=np.maximum(np.abs(x-c0[0]+(y-540)*.02),np.abs(y-c0[1]-(x-540)*.02)); a=np.float32(1/(1+np.exp((e-L)/9)))[...,None]
    if q<1533:
        b=np.float32(np.clip(quadro_r(1530,W),0,255)); z=L/540*1.22; s=cv2.warpAffine(b,np.float32([[z,0,(c0[0]-512*z)*k],[0,z,(c0[1]-522*z)*k]]),(W,W),flags=3,borderMode=1); s=cv2.GaussianBlur(s,(0,0),7*k)
        if q==1532:
            l=cv2.cvtColor(s,6); r=np.clip((cv2.GaussianBlur(l,(0,0),28*k)-l-14)/26,0,1)*np.clip((300-np.abs(x-600))/90,0,1); g=np.stack([np.interp(l,[0,60,130,200,255],v) for v in ([70,85,140,195,215],[65,80,160,225,240],[62,70,70,90,130])],-1); r=np.float32(r)[...,None]; s=np.float32(g)*(1-r)+np.float32([70,20,170])*r
        return 255*(1-a)+s*a
    d=np.float32(np.clip(quadro2('tumulo',1535,W),0,255)); d=cv2.GaussianBlur(d,(0,0),25*k)
    if q==1533: d=d*np.float32([1.2,.9,.9])+np.float32([45,18,20])
    d=d*(1-.55*np.exp(-np.maximum(e-L,0)/30)[...,None].astype(np.float32)); return d*(1-a)+255*a
@functools.lru_cache(1)
def _tpb(): z=np.load(S+'cam/tom_pb.npz'); return z['q'],z['a'],z['b']
def tom_pb(o,q):
    Q,a,b=_tpb(); i=q-int(Q[0]); w=np.array([1,2,1.])[:,None]; I=np.clip([i-1,i,i+1],0,len(Q)-1); x=(a[I]*w).sum(0)/4 if 3<i else a[i]; y=(b[I]*w).sum(0)/4 if 3<i else b[i]; x=np.maximum.accumulate(x+np.arange(len(x))*.01); g=lambda v:np.interp(v,np.r_[-1,x,256],np.r_[0,y,max(y[-1],255)]); l=cv2.cvtColor(np.float32(o),6); return np.float32(np.clip(o+(g(l)-l)[...,None],0,255))
def quadro_r(q,W):
    if q<=1486:
        o=None; cy=float(np.interp(q,CQ,CY))
        if q<1430: o=np.clip(quadro2('frente',min(q,1430),W),0,255)
        if q>=1376:
            from gibi_liq import gibi_final
            g=np.clip(gibi_final(q,W),0,255); y=(np.arange(W)+.5)*1080/W-.5; a=np.float32(ndtr((y-cy)/9))[:,None,None]; o=g if o is None else o*(1-a)+g*a
        o=o*fator(q,W) if q>=1371 else o
    elif q<=1530:
        X.TXT=os.environ.get('TXT','CLARK_KENT'); o=tom_pb(np.clip(luz_pb(base2('pb',q,W)[0],q,W),0,255),q); a=plano('pb').a; k=W/1080; sb=cv2.GaussianBlur(np.roll(a,(int(4*k),int(4*k)),(0,1)),(0,0),3*k)[...,None]*.45; o=o*(1-sb); a=a[...,None]; o=o*(1-a)+np.float32([255,252,250])*a; o=o*fator(q,W)
    elif q<=1534: return quadrado(q,W)
    else:
        o=np.clip(quadro2(nome(q),max(q,1796) if 1794<=q<=1818 else q,W),0,255)
        if 1687<=q<=1736: o=Fa.aplica_f(o,q,W)
        o=peito(o,q,W); o=estrela(o,q,W); o=barras_r(o,q,W)
    o=np.clip(o,0,255); m=NEG(q,W)
    if m is not None: m=m[...,None]; o=o*(1-m)+(255-o)*m
    return o
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1); N=430
    def um(q):
        try: o=np.uint8(np.clip(quadro_r(q,1080),0,255))
        except Exception as e: import traceback; traceback.print_exc(); o=np.zeros((1080,1080,3),np.uint8)
        r=cv2.imread(S+f'rf/{q:05d}.jpg'); z=cv2.resize(np.hstack([r,o]),(2*N,N),interpolation=3); cv2.putText(z,f'{q} {np.abs(r.astype(float)-o).mean():.1f}',(6,22),0,.6,(0,255,255),2); return z
    Q=[int(a) for a in sys.argv[1].split(',')]
    with Pool(4) as p: L=p.map(um,Q,chunksize=1)
    if len(L)%2: L.append(np.zeros_like(L[0]))
    cv2.imwrite(S+'med/refr.jpg',np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,88])
