# calda viscosa por partículas (posição): cai em fio, gruda, engrossa e escorre devagar
import numpy as np,os,sys
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates,gaussian_filter
from skimage.measure import marching_cubes
from numba import njit
D=os.path.dirname(os.path.abspath(__file__)); z=np.load(D+'/sdf.npz'); F,O,g=z['F'],z['O'],float(z['g']); OUT=D+'/goo_npz'; os.makedirs(OUT,exist_ok=True)
def sdf(p): return map_coordinates(F,((p-O)/g).T,order=1,mode='nearest')
def grad(p):
    e=.012; G=np.stack([sdf(p+e*np.eye(3)[i])-sdf(p-e*np.eye(3)[i]) for i in range(3)],1); return G/(np.linalg.norm(G,axis=1,keepdims=True)+1e-9)
rng=np.random.default_rng(2); d0=.0165; R0=.058; V0=1.35; GA=6.; ZT=2.34; FPS=24; SUB=6; dt=1/FPS/SUB; NF=int(sys.argv[1]); FIM=52
CAM=np.array([(0,-.10,.08),(6,.18,.06),(14,-.30,-.06),(24,.33,-.13),(34,-.31,-.29),(43,.24,-.36),(48,.10,-.25),(52,.0,-.14)],float)
def bico(f):
    from scipy.interpolate import PchipInterpolator as P
    return np.array((P(CAM[:,0],CAM[:,1])(f),P(CAM[:,0],CAM[:,2])(f)))
v_imp=np.sqrt(V0**2+2*GA*.8); esp=d0*.86*V0/v_imp; X=np.zeros((0,3)); V=np.zeros((0,3)); dyn=np.zeros(0,bool); T0=np.zeros(0); C=np.zeros((0,2)); L=np.zeros((0,2)); idade=np.zeros(0)
rr=R0*np.sqrt(V0/v_imp); a=np.arange(-6,7)*d0*.95; gx,gy=np.meshgrid(a,a); gx=gx+(np.arange(13)%2)[:,None]*d0*.45; m=gx**2+gy**2<(rr-.3*d0)**2; DX=np.stack([gx[m],gy[m]],1); print('por camada',len(DX))
@njit(cache=True)
def pares(X,P,dyn,d0,kr,ka):
    n=len(X); dX=np.zeros_like(X); c=np.zeros(n)
    for k in range(len(P)):
        i,j=P[k]; dx=X[i]-X[j]; d=np.sqrt((dx**2).sum())+1e-9
        if d<d0: s=kr*(d0-d)*.5
        elif d<1.5*d0: s=-ka*(d-d0)*.5
        else: continue
        w=dx/d*s; dX[i]+=w; dX[j]-=w; c[i]+=1; c[j]+=1
    for i in range(n):
        if c[i]>0: dX[i]/=(1+.25*c[i])
    return dX
@njit(cache=True)
def visc(V,P,n):
    S=V.copy(); c=np.ones(n)
    for k in range(len(P)):
        i,j=P[k]; S[i]+=V[j]; S[j]+=V[i]; c[i]+=1; c[j]+=1
    for i in range(n): S[i]/=c[i]
    return S
def malha(X,f,dynm):
    if len(X)<20: return
    h=.0095; lo=X.min(0)-.06; hi=X.max(0)+.06; S=np.ceil((hi-lo)/h).astype(int)
    G=np.zeros(S,np.float32); q=(X-lo)/h; i=np.floor(q).astype(int); fr=q-i
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): np.add.at(G,(i[:,0]+a,i[:,1]+b,i[:,2]+c),np.where(a,fr[:,0],1-fr[:,0])*np.where(b,fr[:,1],1-fr[:,1])*np.where(c,fr[:,2],1-fr[:,2]))
    G=gaussian_filter(G,1.45); v,t,_,_=marching_cubes(G,.055); v=v*h+lo
    # alisa (Taubin)
    from scipy.sparse import coo_matrix,diags
    E=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]]); A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(v),)*2).tocsr(); A.data[:]=1; W=diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
    for _ in range(5): v=v+.5*(W@v-v); v=v-.52*(W@v-v)
    np.savez(OUT+'/%04d.npz'%f,v=v.astype(np.float32),t=t[:,::-1].astype(np.int32))
acc=0.
for f in range(1,NF+1):
    for s in range(SUB):
        t=(f-1+s/SUB)/FPS
        if t*FPS<FIM:
            acc+=V0*dt
            while acc>=esp:
                acc-=esp; th=rng.uniform(0,6.28); M=np.array(((np.cos(th),-np.sin(th)),(np.sin(th),np.cos(th)))); k=min(1,.55+t*4)*min(1,.35+(FIM/FPS-t)*3); n=len(DX); q=DX[np.linalg.norm(DX,axis=1)<=rr*k]@M.T; n=len(q)
                X=np.concatenate([X,np.c_[q,np.full(n,ZT)]]); V=np.concatenate([V,np.zeros((n,3))]); dyn=np.r_[dyn,np.zeros(n,bool)]; T0=np.r_[T0,np.full(n,t-acc/V0)]; C=np.concatenate([C,np.repeat(bico(t*FPS)[None],n,0)]); L=np.concatenate([L,q]); idade=np.r_[idade,np.zeros(n)]
        # fio no ar: queda exata, afinando com a velocidade
        ar=~dyn; u=t+dt-T0[ar]; vz=V0+GA*u; k=np.sqrt(v_imp/vz); X[ar]=np.c_[C[ar]+L[ar]*k[:,None],ZT-V0*u-.5*GA*u*u]
        sd=sdf(X); hit=ar&(sd<d0*1.1)
        if dyn.any() and ar.any():
            b,_=cKDTree(X[dyn]).query(X[ar],distance_upper_bound=d0*1.0); h2=np.zeros(len(X),bool); h2[np.where(ar)[0]]=np.isfinite(b); hit|=h2&(sd<.10)
        V[hit]=np.c_[np.zeros((hit.sum(),2)),-np.full(hit.sum(),.55)]; dyn|=hit
        if not dyn.any(): continue
        I=np.where(dyn)[0]; x=X[I]; v=V[I]; idade[I]+=dt; v[:,2]-=GA*dt; P=cKDTree(x).query_pairs(d0*1.9,output_type='ndarray')
        for _ in range(3): v=.2*v+.8*visc(v,P,len(x))
        v*=np.clip(1-.9*np.clip(idade[I]-1.4,0,3)*.13*dt*24,.5,1)[:,None]
        p=x+v*dt
        for it in range(4):
            p=p+pares(p,P,I,d0,1.,.22); sd=sdf(p); c=sd<d0*.55
            if c.any(): n=grad(p[c]); p[c]+=n*(d0*.55-sd[c])[:,None]
            c=(sd>d0*.6)&(sd<d0*1.6)
            if c.any(): p[c]-=grad(p[c])*(.10*(sd[c]-d0*.6))[:,None]
        sd=sdf(p); c=sd<d0*1.1; dx=p-x; n=grad(p[c]); dn=(dx[c]*n).sum(1,keepdims=True)*n; tg=dx[c]-dn; p[c]=x[c]+dn+tg*ATR if (ATR:=.86) else p[c]
        nv=(p-x)/dt; sp=np.linalg.norm(nv,axis=1,keepdims=True); nv*=np.minimum(1,3/np.maximum(sp,1e-6)); X[I]=p; V[I]=nv
    ok=X[:,2]>.05; X,V,dyn,T0,C,L,idade=[q[ok] for q in(X,V,dyn,T0,C,L,idade)]
    malha(X,f,dyn)
    if f%20==0: print(f,len(X),dyn.sum(),'zmin',X[:,2].min().round(2),'vmed',np.abs(V[dyn]).mean().round(3) if dyn.any() else 0,flush=True)
