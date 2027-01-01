# fala_final.py : quadro pronto dos planos com fala (0..1337) sem legendas
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from final import *; from faixa import aplica_faixa; import letras_lin as LL; import fogo as FG, ombro as OM; import pickle
COR=pickle.load(open(S+'letras/cor5.pkl','rb'))
def fala(q,W,letras=True):
    O=sem_letra(plano_de(q),q,W); O=aplica_faixa(O,q,W) if letras else O
    if q<106: O=FG.fogo(O,q,OM.bordas,W)
    if letras and q in COR: a=list(COR[q].items()); O=LL.desenha(O,q,[k for k,_ in a],[v for _,v in a],W)
    return O
if __name__=='__main__':
    # q:x0:y0 recortes ampliados  ref | nosso
    L=[]; n=int(sys.argv[2]) if len(sys.argv)>2 else 420; z=int(sys.argv[3]) if len(sys.argv)>3 else 2
    for a in sys.argv[1].split(','):
        q,x,y=[int(v) for v in a.split(':')]; R=cv2.imread(S+f'rf/{q:05d}.jpg'); O=np.uint8(np.clip(fala(q,1080),0,255)); f=lambda i:cv2.resize(i[y:y+n//2,x:x+n],None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC); im=np.vstack([f(R),f(O)]); cv2.putText(im,str(q),(6,24),0,.7,(0,255,255),2); L.append(im); print(q,round(float(np.abs(R.astype(float)-O).mean()),2),flush=True)
    while len(L)%2: L.append(np.zeros_like(L[0]))
    cv2.imwrite(S+'med/falaf.jpg',np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,92])
