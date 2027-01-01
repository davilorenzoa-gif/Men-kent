# letras_base.py q0 q1 : guarda o fundo (com halo) atras das letras, linhas 400..760, pra ajustar letra sem recalcular
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from final import *; from faixa import aplica_faixa; from letra_mod import ativas
import os; from multiprocessing import Pool
cv2.setNumThreads(1); os.makedirs(S+'letras/b',exist_ok=True)
def um(q):
    if not ativas(q,7): return 0
    p=S+f'letras/b/{q:05d}.png'
    if os.path.exists(p) and not REF: return 1
    B=aplica_faixa(sem_letra(plano_de(q),q,1080),q,1080); cv2.imwrite(p,np.clip(B[400:760]+.5,0,255).astype(np.uint8)); return 1
if __name__=='__main__':
    REF='refaz' in sys.argv; a,b=int(sys.argv[1]),int(sys.argv[2])
    with Pool(int(os.environ.get('P','2'))) as P: print('base letras',sum(P.imap(um,range(a,b),chunksize=6)))
