# gibi.py : plano do gibi completo (1376-1486) antes da barra e da cortina: cena + escudo + letras + borrao + escorregao + liquido + cor do quadro + campos + linhas
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from drop_cor import *; from drop_cor import _luts; import kalel as K; from banco import aplica_banco
from drop_gn import CORT_Q,CORT_Y,barras
DQ=[1463,1464,1465,1466,1467,1468,1469,1470,1471,1472,1473,1474,1475,1476,1477,1478,1479,1480,1481,1482,1483,1484,1485,1486,1487]; DV=[0,1.5,3,4.5,6.2,8,10,12.5,16,21,29,38,50,65,80,97,116,138,162,190,222,253,280,300,305]
EQ=[1470,1474,1476,1477,1478,1479,1480,1481,1482,1483,1484,1485,1486,1487]; ES=[0,1.5,6,10,15.5,20.5,25,29,32,35,39.5,45,49.5,51]
def area_g(q):
    """onde so aparece o gibi, claro (fora da cortina e das barras)"""
    m=np.ones((1080,1080),np.float32)
    if q<1431: m[:min(int(np.interp(q,CORT_Q,CORT_Y))+26,1080)]=0
    a,b=barras(q); m[:max(int(a*1080)+14,0) if a>0 else 0]=0; m[int(b*1080)-14:]=0; return m
def cru(q,W):
    """tudo que e forma: cena com escudo e letras, borrao, escorregao e liquido"""
    o,_=plano('peito1').quadro(q,W); o=aplica_lut(cromo(np.float32(o),W),_luts('peito1')[0])
    if q>=1399: o=K.desenha(o,q,W)
    o=aplica_banco(np.float32(np.clip(o,0,262)),'peito1',q,W); sh=float(np.interp(q,EQ,ES)); D=float(np.interp(q,DQ,DV)); k=W/1080
    if sh>.05: o=cv2.warpAffine(o,np.float32([[1,0,sh*k],[0,1,0]]),(W,W),flags=1|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT)
    if D>.3: o=desloca(o,lum_(o),D,W)
    return o
@functools.lru_cache(1)
def _dq(): f=S+'campo/lutg_peito1.npy'; return np.load(f).astype(np.float32) if os.path.exists(f) else None
def corq(o,q): D=_dq(); return o if D is None else o+aplica_lut(o,D[q-1376])
def gibi(q,W,campos_=True,linhas=True):
    o=corq(cru(q,W),q); f=S+f'campo/peito1/{q:05d}.npz'
    if campos_ and os.path.exists(f): z=np.load(f); c={k:z[k].astype(np.float32) for k in z.files}; o=aplica(o,c,W,None)
    if linhas: o=linha(o,q,W)
    return o
@functools.lru_cache(1)
def _ln(): f=S+'campo/linhas_peito1.npz'; return dict(np.load(f)) if os.path.exists(f) else None
def linha(o,q,W):
    L=_ln()
    if L is None: return o
    t=L['L'][q-1376].astype(np.float32); y=(np.arange(W)+.5)*1080/W-.5; t=np.stack([np.interp(y,np.arange(1080),t[:,c]) for c in range(3)],1); return o+t[:,None,:]*np.clip(o.mean(2,keepdims=True)/60,.15,1)
