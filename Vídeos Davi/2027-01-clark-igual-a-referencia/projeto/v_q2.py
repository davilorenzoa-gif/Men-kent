# v_q2.py q,q,... [saida] : referencia | nosso (cor2.quadro2), com erro
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from cor2 import *
def nome(q):
    for a,b,n in ((1338,1375,'frente'),(1487,1534,'pb'),(1535,1578,'tumulo'),(1579,1613,'terno'),(1614,1624,'peito2'),(1625,1636,'lee'),(1637,1670,'jaqueta'),(1671,1714,'dois'),(1715,1756,'sol'),(1757,1793,'sobretudo'),(1794,1818,'escuroS'),(1819,1851,'ouro')):
        if a<=q<=b: return n
if __name__=='__main__':
    L=[]; N=int(sys.argv[3]) if len(sys.argv)>3 else 430
    for a in sys.argv[1].split(','):
        n,q=(a.split(':')+[None])[:2] if ':' in a else (nome(int(a)),a); q=int(q); r=cv2.imread(S+f'rf/{q:05d}.jpg'); o=np.uint8(np.clip(quadro2(n,q,1080),0,255)); e=float(np.abs(r.astype(float)-o).mean()); z=np.hstack([cv2.resize(r,(N,N),interpolation=cv2.INTER_AREA),cv2.resize(o,(N,N),interpolation=cv2.INTER_AREA)]); cv2.putText(z,f'{q} {n}',(6,22),0,.6,(0,255,255),2); L.append(z); print(q,n,round(e,2),flush=True)
    while len(L)%2: L.append(np.zeros_like(L[0]))
    cv2.imwrite(sys.argv[2] if len(sys.argv)>2 else S+'med/vq2.jpg',np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,90])
