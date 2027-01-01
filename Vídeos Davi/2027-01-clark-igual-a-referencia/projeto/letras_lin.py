# letras_lin.py : cor + brilho de cada letra num sistema linear so. colunas por letra: a, a*u, a*v, borrao_s(a) (s em GL). resultado salvo por quadro; letras_desenha monta em qualquer tamanho
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from letra_mod import *
import os
GS=(1.4,3.2,7.5); MG=26; BORRA=.5
def g_(x,s): return cv2.GaussianBlur(x,(0,0),s,borderType=cv2.BORDER_CONSTANT)
def pecas(q,ats,k=1.,lim=1080,borra=BORRA):
    """lista (x0,y0,w,h,[mapas]) por letra, em px de saida"""
    o=[]
    for g,i in ats:
        P=pose(g,i,q); c=(quad(g,i,P)+.5)*k-.5; m=MG*k; x0,y0=np.floor(c.min(0)-m).astype(int); x1,y1=np.ceil(c.max(0)+m).astype(int); X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x1,lim),min(y1,lim)
        if X1-X0<3 or Y1-Y0<3: o.append(None); continue
        w,h=X1-X0,Y1-Y0; a=mapa(g,i,P,X0,Y0,w,h,k,borra*k)
        M=P[:,:2]; d=np.linalg.det(M); d=d if abs(d)>1e-6 else 1e-6; I=np.array([[M[1,1],-M[0,1]],[-M[1,0],M[0,0]]])/d; X,Y=np.meshgrid((np.arange(w,dtype=np.float32)+X0+.5)/k-.5-P[0,2],(np.arange(h,dtype=np.float32)+Y0+.5)/k-.5-P[1,2]); wd=max(LB.glifo(G[g]['fonte'],G[g]['txt'][i],cont(g))[2],.3); u=np.clip((I[0,0]*X+I[0,1]*Y)/(wd/2),-1.3,1.3).astype(np.float32); v=np.clip((I[1,0]*X+I[1,1]*Y)*2,-1.3,1.3).astype(np.float32)
        o.append((X0,Y0,w,h,[a,a*u,a*v]+[g_(a,s*k) for s in GS]))
    return o
NC=3+len(GS)
def ajusta(q,R,B):
    """-> ats, K[letra][canal][NC]"""
    ats=ativas(q,2 if q<106 else 6)
    if not ats: return None
    pc=pecas(q,ats); ok=[j for j,p in enumerate(pc) if p is not None]; U=np.zeros((1080,1080),np.float32)
    for j in ok: x0,y0,w,h,m=pc[j]; U[y0:y0+h,x0:x0+w]=np.maximum(U[y0:y0+h,x0:x0+w],m[0])
    om=cv2.dilate((U>.03).astype(np.uint8),cv2.getStructuringElement(2,(19,19)))>0; yy,xx=np.where(om); idx=-np.ones((1080,1080),np.int32); idx[yy,xx]=np.arange(len(yy)); A=np.zeros((len(yy),NC*len(ok)),np.float32); reg=[]
    for c,j in enumerate(ok):
        x0,y0,w,h,m=pc[j]; I=idx[y0:y0+h,x0:x0+w]; s=I>=0; J=I[s]
        for n in range(NC): A[J,c*NC+n]=m[n][s]
        e=float((m[0]**2).sum())+3; reg+=[.004*e,.06*e,.06*e]+[.05*e]*len(GS)
    K=np.zeros((len(ats),3,NC),np.float32); M=(A.T@A).astype(np.float64); M[np.diag_indices(len(M))]+=np.array(reg); D=(R-B)[yy,xx]
    z=np.linalg.solve(M,(A.T@D).astype(np.float64))
    for c,j in enumerate(ok): K[j]=z[c*NC:(c+1)*NC].T
    return ats,K
def desenha(B,q,ats,K,W=1080,borra=BORRA,ganho=None):
    """B float W x W; soma as letras"""
    k=W/1080; O=B.copy()
    for (g,i),p,C in zip(ats,pecas(q,ats,k,W,borra),K):
        if p is None or not np.any(C): continue
        x0,y0,w,h,m=p; T=np.stack(m,-1); O[y0:y0+h,x0:x0+w]+=T@np.asarray(C,np.float32).T
    return O
if __name__=='__main__':
    from final import *; from faixa import aplica_faixa; import time; L=[]
    for q in [int(v) for v in sys.argv[1].split(',')]:
        R=cv2.imread(S+f'rf/{q:05d}.jpg').astype(np.float32); B=aplica_faixa(sem_letra(plano_de(q),q,1080),q,1080); t=time.time(); ats,K=ajusta(q,R,B); t1=time.time(); O=desenha(B,q,ats,K)
        c=np.concatenate([quad(g,i,pose(g,i,q)) for g,i in ats]); x0,y0=np.maximum(c.min(0)-30,0).astype(int); x1,y1=np.minimum(c.max(0)+30,1080).astype(int); f=lambda z:np.clip(z,0,255)[y0:y1,x0:x1]
        d=f(128+O-R); print(q,'erro',round(float(np.abs(O-R)[y0:y1,x0:x1].mean()),2),round(t1-t,2),round(time.time()-t1,2)); z=np.vstack([f(R),f(O),d]).astype(np.uint8); z=cv2.copyMakeBorder(z,0,0,0,max(0,860-z.shape[1]),0)[:,:860]; L.append(cv2.resize(z,None,fx=1.5,fy=1.5,interpolation=3))
    H=max(z.shape[0] for z in L); L=[cv2.copyMakeBorder(z,0,H-z.shape[0],0,0,0) for z in L]
    while len(L)%2: L.append(np.zeros_like(L[0]))
    cv2.imwrite(S+'med/let.jpg',np.vstack([np.hstack(L[i:i+2]) for i in range(0,len(L),2)]),[1,90])
