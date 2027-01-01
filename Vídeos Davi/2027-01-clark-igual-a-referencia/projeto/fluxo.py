# fluxo.py : RAFT em CPU; funcao fluxo(a,b) -> F tal que a(x) ~ b(x+F)
import torch,cv2,numpy as np,sys
from torchvision.models.optical_flow import raft_large
S='/tmp/claude-0/s/511899159780/scratchpad/'
_m=None
def modelo():
    global _m
    if _m is None: _m=raft_large(weights=None); _m.load_state_dict(torch.load(S+'modelos/raft_large.pth',map_location='cpu',weights_only=True)); _m.eval()
    return _m
def cl(g): return cv2.createCLAHE(2.5,(6,6)).apply(g)
def prep(x):
    g=cv2.cvtColor(x,6) if x.ndim==3 else x; g=cl(g); t=torch.from_numpy(g.astype(np.float32)/127.5-1)[None]; return t.repeat(3,1,1)
@torch.inference_mode()
def fluxo(A,B,it=12):
    """A,B: listas de imagens uint8 mesmo tamanho (multiplo de 8)"""
    a=torch.stack([prep(x) for x in A]); b=torch.stack([prep(x) for x in B]); f=modelo()(a,b,num_flow_updates=it)[-1]; return f.permute(0,2,3,1).numpy()
def warp(x,F,inter=cv2.INTER_LINEAR):
    h,w=F.shape[:2]; X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); return cv2.remap(x,X+F[...,0],Y+F[...,1],inter,borderMode=cv2.BORDER_REPLICATE)
