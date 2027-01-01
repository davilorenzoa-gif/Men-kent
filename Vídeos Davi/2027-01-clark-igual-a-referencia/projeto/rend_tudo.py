# rend_tudo.py a b [NP] : quadros finais em rasc/ (pula os que existem)
import sys,os,time; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import cv2,numpy as np
from multiprocessing import Pool
S='/tmp/claude-0/s/511899159780/scratchpad/'
def um(q):
    f=S+f'rasc/{q:05d}.png'
    if os.path.exists(f): return 0
    try:
        if q<=1337: from fala_final import fala; o=fala(q,1080,letras=True)
        elif q<=1851: from refrao import quadro_r; o=quadro_r(q,1080)
        elif q<=2213: from volta2 import quadro_v2; o=quadro_v2(q,1080)
        else: from logo import quadro; o=quadro(q,1080)
        cv2.imwrite(f[:-4]+'_t.png',np.uint8(np.clip(o,0,255)+.5 if False else np.clip(np.round(o),0,255))); os.replace(f[:-4]+'_t.png',f); return 1
    except Exception as e: print('ERRO',q,repr(e),flush=True); return 0
if __name__=='__main__':
    cv2.setNumThreads(1); a,b=int(sys.argv[1]),int(sys.argv[2]); t=time.time(); n=0
    with Pool(int(sys.argv[3]) if len(sys.argv)>3 else 4) as p:
        for i,v in enumerate(p.imap(um,range(a,b),chunksize=6)):
            n+=v
            if i%40==0: print(a+i,n,round(time.time()-t),flush=True)
    print('pronto',a,b,n,round(time.time()-t),flush=True)
