# fita de calda suspensa e coroa de respingo: união suave de cápsulas -> malha
import numpy as np,os
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from concurrent.futures import ProcessPoolExecutor
os.makedirs('coroa',exist_ok=True)
def tubo(P,W):
    # curva lisa (Catmull-Rom) por pontos e raios -> corrente de cones curtos
    P=np.array(P);W=np.array(W);n=len(P);out=[];X=np.linspace(0,n-1,(n-1)*5+1)
    def cr(V,x):
        i=min(int(x),n-2);t=x-i;a,b,c,d=V[max(i-1,0)],V[i],V[i+1],V[min(i+2,n-1)]
        return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
    Q=[(cr(P,x),max(.003,float(cr(W,x)))) for x in X]
    return [(p,q,a,b) for (p,a),(q,b) in zip(Q,Q[1:])]
def malha(C,h,k,arq,tubos=(),sg=1.3):
    # C: lista (a,b,ra,rb). k = suavidade da junção
    A=np.array([c[0] for c in C],np.float32);B=np.array([c[1] for c in C],np.float32);R=np.array([(c[2],c[3]) for c in C],np.float32)
    m=R.max()+k*2+h*2; Z=np.array([x for tb in tubos for c in tb for x in c[:2]]+[A[0]]); lo=np.minimum(np.minimum(A,B).min(0),Z.min(0))-m; hi=np.maximum(np.maximum(A,B).max(0),Z.max(0))+m; S=np.ceil((hi-lo)/h).astype(int); F=np.full(S,.2,np.float32)
    for a,b,(ra,rb) in zip(A,B,R):
        mm=max(ra,rb)+k*1.5+2*h; i0=np.maximum(0,((np.minimum(a,b)-mm-lo)/h).astype(int)); i1=np.minimum(S,((np.maximum(a,b)+mm-lo)/h).astype(int)+2)
        g=np.stack(np.meshgrid(*[lo[q]+h*np.arange(i0[q],i1[q],dtype=np.float32) for q in range(3)],indexing='ij'),-1); ab=b-a; L=(ab**2).sum()+1e-9
        t=np.clip(((g-a)@ab)/L,0,1); d=np.sqrt(((g-a-t[...,None]*ab)**2).sum(-1))-(ra+(rb-ra)*t); sl=tuple(slice(i0[q],i1[q]) for q in range(3)); f=F[sl]
        w=np.maximum(k-np.abs(f-d),0)/k; F[sl]=np.minimum(f,d)-w*w*k*.25
    for tb in tubos:
        r0=max(max(c[2],c[3]) for c in tb); mm=r0+k*1.5+2*h; pp=np.array([c[0] for c in tb]+[tb[-1][1]]); i0=np.maximum(0,((pp.min(0)-mm-lo)/h).astype(int)); i1=np.minimum(S,((pp.max(0)+mm-lo)/h).astype(int)+2)
        g=np.stack(np.meshgrid(*[lo[q]+h*np.arange(i0[q],i1[q],dtype=np.float32) for q in range(3)],indexing='ij'),-1); G=np.full(g.shape[:3],.2,np.float32)
        for a,b,ra,rb in tb: # só a vizinhança de cada pedaço
            a=np.float32(a);b=np.float32(b);ab=b-a; o=lo+h*i0; j0=np.maximum(0,((np.minimum(a,b)-mm-o)/h).astype(int)); j1=np.minimum(G.shape,((np.maximum(a,b)+mm-o)/h).astype(int)+2); s2=tuple(slice(x,y) for x,y in zip(j0,j1)); gg=g[s2]
            t=np.clip(((gg-a)@ab)/((ab**2).sum()+1e-9),0,1); G[s2]=np.minimum(G[s2],np.sqrt(((gg-a-t[...,None]*ab)**2).sum(-1))-(ra+(rb-ra)*t))
        sl=tuple(slice(i0[q],i1[q]) for q in range(3)); f=F[sl]; w=np.maximum(k-np.abs(f-G),0)/k; F[sl]=np.minimum(f,G)-w*w*k*.25
    F=gaussian_filter(F,sg)-.0009*(sg>1.4)
    v,t,_,_=marching_cubes(F,0.); np.savez(arq,v=(v*h+lo).astype(np.float32),t=t.astype(np.int32)); return len(v)
def fita():
    r=np.random.default_rng(7); C=[]; TB=[]; N=150; P=[]
    for i in range(N+1):
        u=i/N; a=-2.9+u*math2*1.32; rr=.78-.34*u+.07*np.sin(u*9); z=2.10+.50*u+.17*np.sin(a*1.0+.6); w=.018+.060*np.sin(np.pi*u)**.6*(1+.45*np.sin(u*19+1)); P.append((np.array((rr*np.cos(a),rr*np.sin(a),z)),w))
    up=np.array((0,0,1.)); PW=P[::3]
    for of,es in ((0,1),(.95,.62),(-.8,.6)): TB.append(tubo([p+up*w*of for p,w in PW],[w*es for p,w in PW]))
    for i in (16,31,47,60,78,92,108,125,139):
        p,w=P[i]; l=r.uniform(.10,.27); q=p-np.array((0,0,w*1.3)); e=q-np.array((r.uniform(-.01,.01),0,l)); m=(q+e)/2; TB.append(tubo([q+np.array((0,0,w*.5)),q,q*.7+e*.3,m,q*.2+e*.8,e,e-np.array((0,0,.020))],[w*.75,w*.45,.021,.016,.015,.024,.030]))
    for _ in range(26):
        p,w=P[r.integers(5,N-5)]; o=r.normal(0,1,3); o/=np.linalg.norm(o); q=p+o*r.uniform(.14,.34); s=r.uniform(.008,.028); C.append((q,q+o*s*.9,s,s*.6))
    print('fita',malha(C,.0085,.035,'fita.npz',TB,.7))
math2=2*np.pi
def tempo(q): # explode rápido e quase congela no ar
    return .030*q if q<4 else .12+.0125*(q-4)-.0001*(q-4)**2
def coroa(q):
    r=np.random.default_rng(12); C=[]; TB=[]; J=19; r2=np.random.default_rng(77); T=tempo(q); g=np.array((0,0,-4.2))
    for j in range(J):
        a=j/J*math2+r.uniform(-.1,.1); forte=r.uniform(.72,1.25); v=np.array((np.cos(a)*1.25,np.sin(a)*1.25,2.7))*forte; p0=np.array((np.cos(a)*.40,np.sin(a)*.40,1.34)); w=r.uniform(.034,.06)*.72; per=np.array((-np.sin(a),np.cos(a),0))*r.uniform(-.5,.5); pts=[]
        for i in range(8):
            s=i/7; te=T*(.40+.60*s); pts.append((p0+v*te+per*te*s+.5*g*te*te,(w*(1-.55*s)+.004)*min(1,.45+q*.16)*(1-.25*min(1,q/45)*(1-abs(2*s-1)))))
        ab=min(1,.45+q*.16); fo=min(1,q/40); w1=w*ab*r2.uniform(.85,1.15); per2=np.array((-np.sin(a),np.cos(a),0))*r2.uniform(-.05,.05)*fo; per3=np.array((0,0,1))*0
        pp=[p+per2*np.sin(i/7*np.pi*1.3) for i,(p,_) in enumerate(pts)]; e=pp[7]; di=e-pp[6]; di=di/(np.linalg.norm(di)+1e-9)
        ww=[w1*(1.15*(1-i/7)**1.1+.26) for i in range(8)]; ww[6]*=1-.35*fo
        solta=q>14 and j%3==0
        if solta: # ponta que já se soltou em gota
            TB.append(tubo(pp[:6]+[pp[5]*.55+pp[6]*.45],ww[:5]+[w1*.40,w1*.20])); c=pp[7]; C.append((c,c+di*w1*.7,w1*.62,w1*.40))
        else: TB.append(tubo(pp+[e+di*w1*.55],ww[:7]+[w1*.62,w1*.50]))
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
    return malha(C,.0095,.045,f'coroa/{q:03d}.npz',TB)
if __name__=='__main__':
    fita()
    with ProcessPoolExecutor(4) as ex: print('coroa',list(ex.map(coroa,range(0,49)))[::8])
