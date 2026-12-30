# calda escorrida (goo.py do ../pecai-copo-3d, copo G) -> P, M e G: acompanha a parede de cada copo; o escorrido afina até virar fio, como na foto real
import numpy as np,sys
H=1.15; TAM=dict(P=(.63,.350,.475),M=(.88,.370,.475),G=(1.15,.388,.475)); z=np.load(sys.argv[1]); v0,t=z['v'].astype(float),z['t']
rg=lambda z:.388+.087*z/H
def afina(v):
    # reperfila o escorrido: largura e espessura caem com a altura, com uma gota na ponta
    v=v.copy(); a=np.arctan2(v[:,1],v[:,0]); r=np.hypot(v[:,0],v[:,1]); w=v[:,2]; alvo=(w<1.115)&(a>-1.05)&(a<.12)&(r>rg(w)-.06); zs=np.arange(w[alvo].min(),1.12,.012); C=[];L=[];E=[]
    for q in zs: m=alvo&(np.abs(w-q)<.014); b=a[m]; C.append((b.max()+b.min())/2); L.append((b.max()-b.min())/2); E.append((r[m]-rg(w[m])).max())
    g=lambda x,n:np.convolve(np.pad(x,(n,n),'edge'),np.ones(2*n+1)/(2*n+1),'valid'); C,L,E=map(np.array,(C,L,E)); L[:4]=L[4]; E[:4]=E[4]; Cs=g(C,9); f=(1.115-zs)/(1.115-zs[0]) # 0 na boca, 1 na ponta
    alvoL=np.interp(f,[0,.10,.25,.45,.70,.90,.955,1],[.30,.27,.17,.105,.072,.066,.088,.088]); alvoE=np.interp(f,[0,.10,.25,.45,.70,.90,.955,1],[.052,.050,.040,.030,.022,.021,.032,.032])
    peso=np.clip(f/.09,0,1)
    i=lambda V:np.interp(w[alvo],zs,V); c0,l0,e0=i(C),i(L),i(E); kl=i(alvoL)/l0; ke=i(alvoE)/np.maximum(e0,1e-3); p=i(peso); c1=i(Cs)+.02*np.sin(w[alvo]*9)*np.clip((1.05-w[alvo])*4,0,1)
    na=a[alvo]*(1-p)+(c1+(a[alvo]-c0)*kl)*p; h=r[alvo]-rg(w[alvo]); nr=rg(w[alvo])+h*(1-p)+h*np.minimum(ke,1.3)*p; v[alvo,0]=nr*np.cos(na); v[alvo,1]=nr*np.sin(na); return v
v0=afina(v0); mx=(H-v0[:,2]).max()
def encolhe(v,h,b,tp,lim):
    v=v.copy(); z0=v[:,2].copy(); off=H-h; d=H-z0; c=.12
    if mx>lim: q=d>c; d2=d.copy(); d2[q]=c+(d[q]-c)*(lim-c)/(mx-c); v[:,2]=H-d2
    r=np.hypot(v[:,0],v[:,1]); rn=lambda z:b+(tp-b)*(z-off)/h; ds=np.where(z0<H,rn(v[:,2])-rg(z0),0); v[:,:2]*=((r+ds)/np.maximum(r,1e-6))[:,None]; return v
def fio(ang,comp):
    # segundo escorrido: só a parte de baixo da boca, girada para outro lado e mais curta
    a=np.arctan2(v0[:,1],v0[:,0]); r=np.hypot(v0[:,0],v0[:,1]); m=(v0[:,2]<1.215)&(a>-.80)&(a<.02)&(r>rg(np.minimum(v0[:,2],H))-.045); T=t[m[t].all(1)]; u=np.unique(T); mp=np.full(len(v0),-1); mp[u]=np.arange(len(u)); w=v0[u].copy(); aa=np.arctan2(w[:,1],w[:,0]); rr=np.hypot(w[:,0],w[:,1]); cc=np.interp(w[:,2],[.62,1.0,1.2],[-.26,-.33,-.36]); aa=ang+(aa-cc)*np.interp(w[:,2],[.8,1.05,1.2],[.85,.60,.55]); w[:,0]=rr*np.cos(aa); w[:,1]=rr*np.sin(aa); return w,mp[T],comp
for k,(h,b,tp) in TAM.items():
    v=encolhe(v0,h,b,tp,min(mx,h-.24)); V=[v];T=[t];n=len(v)
    for ang,comp in FIOS if (FIOS:=[(-2.48,.40)]) else []:
        w,tt,comp=fio(ang,comp); w=encolhe(w,h,b,tp,comp*min(1,h/.9)); V.append(w);T.append(tt+n);n+=len(w)
    V=np.concatenate(V).astype(np.float32);T=np.concatenate(T).astype(np.int32); np.savez('calda_%s.npz'%k,v=V,t=T); print(k,len(V),'folga até a mesa',(v[:,2].min()-(H-h)).round(2))
