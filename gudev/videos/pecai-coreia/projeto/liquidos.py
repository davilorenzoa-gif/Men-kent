# fita de calda suspensa e coroa de respingo: união suave de cápsulas -> malha
import numpy as np,os
from skimage.measure import marching_cubes
from concurrent.futures import ProcessPoolExecutor
os.makedirs('coroa',exist_ok=True)
def malha(C,h,k,arq):
    # C: lista (a,b,ra,rb). k = suavidade da junção
    A=np.array([c[0] for c in C],np.float32);B=np.array([c[1] for c in C],np.float32);R=np.array([(c[2],c[3]) for c in C],np.float32)
    m=R.max()+k*2+h*2; lo=np.minimum(A,B).min(0)-m; hi=np.maximum(A,B).max(0)+m; S=np.ceil((hi-lo)/h).astype(int); F=np.full(S,.2,np.float32)
    for a,b,(ra,rb) in zip(A,B,R):
        mm=max(ra,rb)+k*1.5+2*h; i0=np.maximum(0,((np.minimum(a,b)-mm-lo)/h).astype(int)); i1=np.minimum(S,((np.maximum(a,b)+mm-lo)/h).astype(int)+2)
        g=np.stack(np.meshgrid(*[lo[q]+h*np.arange(i0[q],i1[q],dtype=np.float32) for q in range(3)],indexing='ij'),-1); ab=b-a; L=(ab**2).sum()+1e-9
        t=np.clip(((g-a)@ab)/L,0,1); d=np.sqrt(((g-a-t[...,None]*ab)**2).sum(-1))-(ra+(rb-ra)*t); sl=tuple(slice(i0[q],i1[q]) for q in range(3)); f=F[sl]
        w=np.maximum(k-np.abs(f-d),0)/k; F[sl]=np.minimum(f,d)-w*w*k*.25
    v,t,_,_=marching_cubes(F,0.); np.savez(arq,v=(v*h+lo).astype(np.float32),t=t.astype(np.int32)); return len(v)
def fita():
    r=np.random.default_rng(7); C=[]; N=150; P=[]
    for i in range(N+1):
        u=i/N; a=-2.9+u*math2*1.32; rr=.78-.34*u+.07*np.sin(u*9); z=2.10+.50*u+.17*np.sin(a*1.0+.6); w=.018+.060*np.sin(np.pi*u)**.6*(1+.45*np.sin(u*19+1)); P.append((np.array((rr*np.cos(a),rr*np.sin(a),z)),w))
    for (p,w),(q,x) in zip(P,P[1:]):
        up=np.array((0,0,1.)); C+= [(p,q,w,x),(p+up*w*.95,q+up*x*.95,w*.62,x*.62),(p-up*w*.8,q-up*x*.8,w*.6,x*.6)]
    for i in (16,31,47,60,78,92,108,125,139):
        p,w=P[i]; l=r.uniform(.10,.27); q=p-np.array((0,0,w*1.3)); e=q-np.array((r.uniform(-.01,.01),0,l)); m=(q+e)/2; C+=[(q,m,w*.55,.013),(m,e,.013,.012),(e,e-np.array((0,0,.018)),.024,.027)]
    for _ in range(26):
        p,w=P[r.integers(5,N-5)]; o=r.normal(0,1,3); o/=np.linalg.norm(o); q=p+o*r.uniform(.14,.34); s=r.uniform(.008,.028); C.append((q,q+o*s*.9,s,s*.6))
    print('fita',malha(C,.0085,.035,'fita.npz'))
math2=2*np.pi
def tempo(q): # explode rápido e quase congela no ar
    return .030*q if q<4 else .12+.0125*(q-4)-.0001*(q-4)**2
def coroa(q):
    r=np.random.default_rng(12); C=[]; J=19; T=tempo(q); g=np.array((0,0,-4.2))
    for j in range(J):
        a=j/J*math2+r.uniform(-.1,.1); forte=r.uniform(.72,1.25); v=np.array((np.cos(a)*1.25,np.sin(a)*1.25,2.7))*forte; p0=np.array((np.cos(a)*.40,np.sin(a)*.40,1.34)); w=r.uniform(.034,.06)*.72; per=np.array((-np.sin(a),np.cos(a),0))*r.uniform(-.5,.5); pts=[]
        for i in range(8):
            s=i/7; te=T*(.40+.60*s); pts.append((p0+v*te+per*te*s+.5*g*te*te,(w*(1-.55*s)+.004)*min(1,.45+q*.16)*(1-.25*min(1,q/45)*(1-abs(2*s-1)))))
        corte=6 if q>15 and j%3==0 else 7
        for i in range(corte): C.append((pts[i][0],pts[i+1][0],pts[i][1],pts[i+1][1]))
        e=pts[7][0]; C.append((e,e+v*.012,w*1.05,w*.9))
        for m in range(4):
            f2=r.uniform(1.02,1.55); d=np.array((r.normal(0,.22),r.normal(0,.22),r.normal(0,.25))); vv=v*f2+d; te=T; s=r.uniform(.007,.022)*min(1,.3+q*.15); p=p0+vv*te+.5*g*te*te; C.append((p,p+(vv+g*te)*.010,s,s*.6))
    # folha fina ligando os jatos: a saia da coroa
    rr=np.random.default_rng(12); ang=[];fz=[];w0=[];pr=[]
    for j in range(J): ang.append(j/J*math2+rr.uniform(-.1,.1)); fz.append(rr.uniform(.72,1.25)); rr.uniform(.034,.06); pr.append(rr.uniform(-.5,.5)); [ (rr.uniform(1.02,1.55),rr.normal(0,.22),rr.normal(0,.22),rr.normal(0,.25),rr.uniform(.007,.022)) for _ in range(4)]
    ang=np.array(ang+[ang[0]+math2]); fz=np.array(fz+[fz[0]]); pr=np.array(pr+[pr[0]]); K=150
    def pt(k,s):
        a=ang[0]+k/K*math2; j=np.clip(np.searchsorted(ang,a,'right')-1,0,J-1); x=(a-ang[j])/(ang[j+1]-ang[j]); y=x*x*(3-2*x); vale=1-.30*np.sin(np.pi*x); f=(fz[j]*(1-y)+fz[j+1]*y)*(vale if s>.3 else 1); q=pr[j]*(1-y)+pr[j+1]*y; te=T*s
        return np.array((np.cos(a)*(.40+1.25*f*te)-np.sin(a)*q*te*s,np.sin(a)*(.40+1.25*f*te)+np.cos(a)*q*te*s,1.34+2.7*f*te+.5*g[2]*te*te))
    al=.52*max(0,1-.45*max(0,T-.25)/.4)
    for k in range(K):
        for a0,b0 in ((.0,al*.33),(al*.33,al*.66),(al*.66,al)): C.append((pt(k,a0),pt(k,b0),.014,.012))
        C.append((pt(k,al),pt((k+1)%K,al),.021,.021))
    return malha(C,.0115,.045,f'coroa/{q:03d}.npz')
if __name__=='__main__':
    fita()
    with ProcessPoolExecutor(4) as ex: print('coroa',list(ex.map(coroa,range(0,49)))[::8])
