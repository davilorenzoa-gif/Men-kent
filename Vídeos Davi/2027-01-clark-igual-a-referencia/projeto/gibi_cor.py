# mede no gibi composto: cor por quadro (LUT residual), campos e linhas coloridas
from gibi import *
def par_g(q):
    o=cru(q,1080); r=ref(q); w=area_g(q); b=lambda z:cv2.resize(cv2.GaussianBlur(z,(0,0),3),(180,180),interpolation=cv2.INTER_AREA); x,y,w=b(o),b(r),b(w); return q,x[w>.98],y[w>.98]
def um_g(q):
    o=corq(cru(q,1080),q); r=ref(q); return q,estat(o,r,area_g(q),None)
def lin_g(q):
    o=gibi(q,1080,linhas=False); r=ref(q); d=r-np.clip(o,0,255); w=np.clip(o.mean(2,keepdims=True)/60,.15,1); d=d/w; m=np.median(d[:,30:1000],1); g=cv2.GaussianBlur(m[:,None,:].astype(np.float32),(1,0),sigmaX=.1,sigmaY=14)[:,0] if False else np.stack([cv2.GaussianBlur(m[:,c:c+1].astype(np.float32),(0,0),14)[:,0] for c in range(3)],1); a=area_g(q)[:,0]; return q,((m-g)*a[:,None]).astype(np.float16)
if __name__=='__main__':
    t=time.time(); Q=list(range(1380,1487)); f=S+'campo/lutg_peito1.npy'; import os
    if os.path.exists(f): os.remove(f)
    with Pool(4) as po: R={q:(x,y) for q,x,y in po.imap_unordered(par_g,Q)}
    DL=[]
    for q in range(1376,1487):
        XX,DD,WW=[],[],[]
        for d,w in ((-1,.25),(0,1.),(1,.25)):
            if q+d in R and len(R[q+d][0])>500: x,y=R[q+d]; XX.append(x);DD.append(y-x);WW.append(np.full(len(x),w))
        if not XX: DL.append(np.zeros((13,13,13,3),np.float32)); continue
        XX,DD,WW=np.concatenate(XX),np.concatenate(DD),np.concatenate(WW); w=WW.copy()
        for _ in range(3): D_=ajusta_res(XX,DD,w); e=np.abs(aplica_lut(XX[None].astype(np.float32),D_)[0]-DD).mean(1); w=WW/(1+(e/25)**2)
        DL.append(D_)
    np.save(f,np.float16(DL)); print('cor por quadro',round(time.time()-t),flush=True)
    with Pool(4) as po: E=dict(po.imap_unordered(um_g,Q))
    campos('peito1',.6,{**{q:E[1380] for q in range(1376,1380)},**E}); print('campos',round(time.time()-t),flush=True)
    with Pool(4) as po: L=dict(po.imap_unordered(lin_g,Q))
    A=np.zeros((111,1080,3),np.float16)
    for q in Q: A[q-1376]=L[q]
    np.savez_compressed(S+'campo/linhas_peito1.npz',L=A); print('linhas',round(time.time()-t))
