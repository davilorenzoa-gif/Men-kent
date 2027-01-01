# final.py : quadro sem letra (base limpa + LUT + campos de luz + nitidez) em qualquer tamanho
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from luz import *
import importlib,functools
@functools.lru_cache(8)
def _m(pl): return importlib.import_module(pl)
def campo(pl,q): z=np.load(S+f'campo/{pl}/{q:05d}.npz'); return {k:z[k].astype(np.float32) for k in z.files}
def sem_letra(pl,q,W,nit=1.):
    O,P=_m(pl).base_cor(q,W); return aplica(O,campo(pl,q),W,P,nit)
def plano_de(q): return 'ombro' if q<106 else 'clark' if q<574 else 'brain'
