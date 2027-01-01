# energia fina (1,5-5 px) da referencia / nossa, quadro a quadro, so onde a area e valida
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from drop_cor import *; from drop_cor import _luts; import kalel as K
def hf(x,a,b): g=lum_(x); return cv2.GaussianBlur(g,(0,0),a)-cv2.GaussianBlur(g,(0,0),b)
def cena(n,q,W):
    """base do plano com LUT do plano, sem residuos; gibi ja com escudo e letras"""
    o,m=plano(n).quadro(q,W); o=aplica_lut(cromo(np.float32(o),W),_luts(n)[0])
    if n=='peito1' and q>=1399: o=K.desenha(o,q,W)
    return o,m
def um_(a):
    n,q=a; o,m=cena(n,q,1080); r=ref(q); w=area(n,q)*plano(n).dentro(q,1080); 
    if n=='peito1' and 1396<=q: w=area_g(q)
    w=(w>.98); R=[]
    if w.sum()<30000: return n,q,None
    # iguala contraste geral antes
    lo,lr=lum_(o)[w],lum_(r)[w]; k=np.clip(lr.std()/(lo.std()+1e-3),.3,3.)
    for s1,s2 in ((1.2,2.5),(2.5,5),(5,10)): R.append(float(np.sqrt((hf(r,s1,s2)[w]**2).mean())/(k*np.sqrt((hf(o,s1,s2)[w]**2).mean())+1e-6)))
    return n,q,R
def area_g(q):
    """gibi sem excluir as letras (agora elas estao na composicao)"""
    m=np.ones((1080,1080),np.float32)
    from drop_gn import CORT_Q,CORT_Y,barras
    if q<1431: m[:min(int(np.interp(q,CORT_Q,CORT_Y))+26,1080)]=0
    a,b=barras(q); m[:max(int(a*1080)+14,0) if a>0 else 0]=0; m[int(b*1080)-14:]=0; return m
if __name__=='__main__':
    T=[(n,q) for n in sys.argv[1].split(',') for q in range(PL[n]['q0'],PL[n]['q1']+1)]
    with Pool(4) as po:
        for n,q,R in po.imap(um_,T):
            if q%2==0: print(n,q,None if R is None else [round(x,2) for x in R])
