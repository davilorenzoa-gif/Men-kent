# volta2.py : segunda volta do refrao 1852-2213
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from refrao import *; from cor2 import aplica
import refrao as RF, json, os, functools
I=np.interp
@functools.lru_cache(1)
def _enc(): f=S+'cam/pb2_reg.json'; return json.load(open(f)) if os.path.exists(f) else None
def pb_limpo(p,W,q=None,texto=True):
    """plano P&B sem liquido nem barras"""
    P=plano('pb'); X.TXT=os.environ.get('TXT','CLARK_KENT'); D0=P.D; P.D=lambda t:0.; g=max(p,1514)
    try:
        from drop import Plano; from drop_cor import cromo,lut; from look import aplica_lut
        o,m=Plano.quadro(P,p,W); o=aplica_lut(cromo(np.float32(o),W),lut('pb',g)); o=np.clip(luz_pb(o,g,W),0,255); o=tom_pb(o,g)
    finally: P.D=D0
    a=X.alfa_cru(p,W)*(1. if texto else 0.); k=W/1080
    if q is not None and _enc():
        E=_enc(); u=np.clip(q-E['q0'],0,len(E['M'])-1); M=np.float32(E['M'][int(u)]); M[:,2]*=W/540; o,a=[cv2.warpAffine(np.float32(z),M,(W,W),flags=1|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT) for z in (o,a)]
    sb=cv2.GaussianBlur(np.roll(a,(int(4*k),int(4*k)),(0,1)),(0,0),3*k)[...,None]*.45; o=o*(1-sb); a=a[...,None]; return o*(1-a)+np.float32([255,252,250])*a
AQ=[1852,1868,1890,1910,1928,1950,1970,1990,2010,2030,2056,2100,2130,2150,2165,2198]; AV=[7,5.5,5,5.1,6,2.5,6.,3,2.7,3,4.9,4.5,4.2,2.5,1.5,2.5]
@functools.lru_cache(2)
def _raio(W): y,x=np.mgrid[0:W,0:W].astype(np.float32); c=(W-1)/2; x-=c; y-=c; return x,y,np.hypot(x,y)/c,c
def arco(o,q,W):
    amt=float(I(q,AQ,AV))/100*2.6; x,y,r,c=_raio(W); N=14; o=np.float32(o); O=np.zeros_like(o); T=np.zeros(3)
    for j in range(N):
        u=j/(N-1); w=np.array([np.exp(-((u-.85)/.3)**2),np.exp(-((u-.5)/.28)**2),np.exp(-((u-.12)/.28)**2)]); z=1/(1+amt*u*np.minimum(r,1.3)**2); O+=cv2.remap(o,x*z+c,y*z+c,1,borderMode=cv2.BORDER_REPLICATE)*w.astype(np.float32); T+=w
    e=np.clip((r-.3)/.5,0,1)[...,None]*.78; return o*(1-e)+O/T.astype(np.float32)*e
def quadro_v2(q,W):
    p={2156:1791,2157:1791,2158:1793,2159:1793,2160:1795,2161:1795,2162:1797,2172:1807,2173:1807,2174:1809}.get(q,q-365); k=W/1080
    if q<=1895:
        o=pb_limpo(p,W,q); o=np.float32(o)*float(I(q,[1862,1868,1874,1884],[1.3,1.3,1.16,1])); o=arco(o,q,W)
        if q<1869:
            s=float(I(q,[1852,1856,1858,1860,1864,1869],[26,15,10,6.5,4.5,0]))*k
            if s>.3: o=cv2.GaussianBlur(o,(0,0),sigmaX=s*.7+.01,sigmaY=s)
            l=cv2.cvtColor(np.float32(np.clip(o,0,255)),6); t=float(I(q,[1852,1856,1860,1864,1868],[-2,1,6,60,255])); w=float(I(q,[1852,1856,1860,1864,1868],[9,85,150,170,160])); a=np.clip((l-t)/w,0,1)[...,None]; y=np.float32([I(q,[1852,1856,1860,1864,1868],[12,65,125,215,255]),255,I(q,[1852,1860],[240,245])]); o=o*(1-a)+y*a
        return np.clip(o,0,255)
    if q<=1899:
        o=quadrado(1531 if q<=1897 else 1533,W) if q>1897 else None
        if o is None:
            b=pb_limpo(1530,W); L=478; c0=(590,500); y,x=np.mgrid[0:W,0:W]/k; e=np.maximum(np.abs(x-c0[0]),np.abs(y-c0[1])); s=cv2.GaussianBlur(cv2.warpAffine(b,np.float32([[.93,0,(c0[0]-502)*k],[0,.93,(c0[1]-502)*k]]),(W,W),flags=1,borderMode=1),(0,0),6*k); a=np.float32(1/(1+np.exp((e-L)/12)))[...,None]; g=np.exp(-((e-L)/32)**2)[...,None].astype(np.float32); o=255*(1-a)+s*a; o=o*(1-g*.5)+np.float32([175,210,255])*g*.5
        return np.clip(arco(o,q,W),0,255)
    o=quadro_r(min(p,1840),W); m=NEG(min(p,1840),W)
    if m is None or q>2170: o=arco(o,q,W)
    return np.clip(o,0,255)*float(I(q,[2195,2198,2200,2202,2204,2206,2208,2210,2212,2214],[1,.89,.76,.63,.515,.4,.31,.237,.157,.083]))
if __name__=='__main__':
    from multiprocessing import Pool
    cv2.setNumThreads(1)
    def um(q):
        o=np.uint8(quadro_v2(q,1080)); r=cv2.imread(S+f'rf/{q:05d}.jpg'); z=cv2.resize(np.hstack([r,o]),(800,400),interpolation=3); cv2.putText(z,f'{q} {np.abs(r.astype(float)-o).mean():.1f}',(6,18),0,.5,(0,255,255),1); return z
    Q=[int(a) for a in sys.argv[1].split(',')]
    with Pool(4) as p: L=p.map(um,Q,chunksize=1)
    cv2.imwrite(S+'med/v2.jpg',np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,88])
