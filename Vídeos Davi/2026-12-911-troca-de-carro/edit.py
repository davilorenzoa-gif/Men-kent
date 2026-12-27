"""911 branco -> GT3 RS, recriação do edit de referência com filmagem própria
LISTA="10 20" SAIDA=pasta SUB=2 python3 n/edit.py     f = quadro a 30/s (o mesmo número da referência); saída a 60/s"""
import os,sys;sys.path.insert(0,os.path.dirname(os.path.realpath(__file__)))
from letras import *
from clipes import CL
cv2.setNumThreads(1);W,H=1080,1920;SUB=int(os.environ.get('SUB',1));FIM=1200;NOME=os.environ.get('NOME','DAVI.FX')
cl=lambda x:min(1.,max(0.,x));mix=lambda a,b,k:a+(b-a)*k
def S(f,a,b,p=2.4):
    x=cl((f-a)/(b-a));return .5*(2*x)**p if x<.5 else 1-.5*(2-2*x)**p
sai=lambda f,a,b:1-(1-cl((f-a)/(b-a)))**3
ent=lambda f,a,b:cl((f-a)/(b-a))**3
def M(px,py,X,Y,s,r=0):
    c,d=np.cos(np.radians(r))*s,np.sin(np.radians(r))*s;return np.array([[c,-d,X-c*px+d*py],[d,c,Y-d*px-c*py],[0,0,1.]])
def pose_(f,K):
    """K=[(quadro,X,Y,escala,giro,tipo)]: tipo l = segue andando devagar, s = golpe com aceleração e freio"""
    if f<=K[0][0]:return K[0][1:5]
    for a,b in zip(K,K[1:]):
        if f<b[0]:
            k=S(f,a[0],b[0]) if (b[5] if len(b)>5 else 's')=='s' else (f-a[0])/(b[0]-a[0]);return mix(a[1],b[1],k),mix(a[2],b[2],k),float(np.exp(mix(np.log(a[3]),np.log(b[3]),k))),mix(a[4],b[4],k)
    return K[-1][1:5]
GX=np.linspace(-2.2,2.2,13);GW=np.exp(-GX**2/2);GW/=GW.sum()
def pose(f,K,sg=2.0):
    """a mesma pose com o movimento em onda larga: nada começa nem para seco"""
    P=np.array([pose_(f+d*sg,K) for d in GX]);P[:,2]=np.log(P[:,2]);X,Y,z,r=GW@P;return X,Y,float(np.exp(z)),r
def _cam():
    V=np.load('c/ref.npy').copy();t=np.arange(len(V))/2;g=np.interp(t,[0,42,47,58,61,64,70,83,118,120],[1,1,0,0,0,0,0,1,1,0]);V[:,2]*=g;V[:,3]*=np.interp(t,[45,47,57,59],[1,.25,.25,1]);G=[np.eye(3)]
    for x,y,r,z in V:G.append(M(540,960,540+x,960+y,np.exp(z),r)@G[-1])
    return np.array(G)
CAM=_cam()
def cref(f):c=cl(f*2/1199)*1199;i=int(c);return CAM[i]*(1-c+i)+CAM[min(i+1,1199)]*(c-i)
def segue(f,K,anc,ini=None,fim=None):
    """câmera medida na referência, ancorada nas poses K nos tempos `anc`; antes de ini e depois de fim volta pra K"""
    def de(a):
        X,Y,s,r=pose_(a,K);B=cref(f)@np.linalg.inv(cref(a));q=B@[X,Y,1];return np.array([q[0],q[1],np.log(s*np.hypot(B[0,0],B[1,0])),r+np.degrees(np.arctan2(B[1,0],B[0,0]))])
    i=sum(f>=a for a in anc)-1
    if i<0:v=de(anc[0])
    elif i>=len(anc)-1:v=de(anc[-1])
    else:k=S(f,anc[i],anc[i+1],2);v=de(anc[i])*(1-k)+de(anc[i+1])*k
    w=0 if (ini is None or f>=ini[1]) else 1-S(f,*ini,2)
    if fim and f>fim[0]:w=S(f,*fim,2)
    if w>0:X,Y,s,r=pose(f,K);v=v*(1-w)+np.array([X,Y,np.log(s),r])*w
    return v[0],v[1],float(np.exp(v[2])),v[3]
Q=[0]
def nq(k):return int(min(max(Q[0],CL[k][4]),CL[k][5]))
@lru_cache(4)
def _im(k,c):return cv2.imread(f'c/{k}/{c}.jpg')
ALTO=900
@lru_cache(2)
def _ceu(k,c):
    """continua o céu liso pra cima do quadro"""
    x=_im(k,c);n=round(ALTO*x.shape[1]/W);t=cv2.resize(cv2.GaussianBlur(x[:60],(0,0),9)[::-1],(x.shape[1],n),interpolation=1);t=cv2.GaussianBlur(t,(0,0),12);x=np.vstack([t,x]);a=np.linspace(0,1,40)[:,None,None];x[n:n+40]=t[-1:]*(1-a)+x[n:n+40]*a;h=n+int(.19*(x.shape[0]-n));g=np.clip(np.arange(h)/h,0,1)[:,None,None]**1.6;x[:h]=(x[:h]*(np.array([.60,.47,.42])*(1-g)+g)).astype(np.uint8);return x
@lru_cache(3)
def _im2(k,c):return cv2.resize(_im(k,c),None,fx=.5,fy=.5,interpolation=3)
@lru_cache(4)
def _pm(k,c):
    x=_im(k,c);m=cv2.imread(f'c/{k}/{c}_m.png',0).astype(f32)/255;m=np.clip((m-.12)/.78,0,1);n,l,s,_=cv2.connectedComponentsWithStats((m>.4).astype(np.uint8))
    if n>2:m=m*(cv2.GaussianBlur((l==1+np.argmax(s[1:,4])).astype(f32),(0,0),3)>.03)
    m=cv2.GaussianBlur(np.minimum(m,cv2.erode(m,np.ones((3,3)))*1.15).clip(0,1),(0,0),.8);m=cv2.resize(m,(x.shape[1],x.shape[0]),interpolation=1);return np.dstack([x*m[...,None],m*255]).clip(0,255).astype(np.uint8)
@lru_cache(None)
def _T(k):return np.load(f'c/{k}.npy')@norma(k)
@lru_cache(None)
def norma(k):
    """leva as coordenadas da 1ª versão das cenas (carro no mesmo lugar e tamanho) pro clipe novo"""
    g=lambda x,y,X,Y,s:np.array([[s,0,X-s*x],[0,s,Y-s*y],[0,0,1.]])
    if k in FIXO:return g(*FIXO[k])
    if k in CAIXA:
        x0,x1,y0,y1=CAIXA[k][:4];L=np.load(f'c/{k}_cx.npy');i=CAIXA[k][4];a=L[i];b=L[0];s=(a[1]-a[0])*(b[3]-b[2])/(a[3]-a[2])/(x1-x0);return g((x0+x1)/2,(y0+y1)/2,(b[0]+b[1])/2,(b[2]+b[3])/2,s)
    return np.eye(3)
FIXO=dict(far=(575,1014,480,967,.862),rod=(513,1171,561,956,.69),dh=(503,1024,436,1114,.52),fq=(552,948,282,629,.667),ct=(276,628,300,815,.70),tl=(573,895,470,936,.74))
CAIXA=dict(tras=(119,974,716,1336,0),orb=(158,933,768,1349,0),tqb=(122,915,786,1196,0),orc=(165,959,784,1193,-1),jz=(56,938,670,1229,0),lado=(60,930,900,1180,0),fr=(71,930,778,1319,0))
def T(k,c=None):return _T(k)[(nq(k) if c is None else c)-CL[k][4]]
def cobre(k,s,r,A):
    """com a câmera parada, o quadro da filmagem sempre cobre a tela (sem borda espelhada)"""
    if s<.8 or k not in('orb','tqb','orc','jz','lado','fr','tl'):return A
    w=1-cl((abs(r)-.6)/1.6);z=np.hypot(A[0,0],A[1,0]);A=A.copy()
    if w<=0:return A
    if z<1:A=M(540,960,540,960,1/z**w)@A;z=np.hypot(A[0,0],A[1,0])
    for i,L in((0,W),(1,H)):A[i,2]+=w*(min(max(A[i,2],L-L*z),0)-A[i,2]) if z>=1 else 0
    return A
def preso(k,p,X,Y,s,r=0,fixo=1.):
    """ponto p do 1º quadro do clipe vai pra (X,Y) na tela, com o carro travado"""
    t=T(k);q=t@[p[0],p[1],1];s0=np.hypot(t[0,0],t[1,0])**fixo;r0=np.degrees(np.arctan2(t[1,0],t[0,0]))*fixo;return cobre(k,s,r,M(q[0],q[1],X,Y,s/s0,r-r0))
def placa(k,A):
    c=nq(k);im=_im(k,c);q=im.shape[1]/W;s=np.hypot(A[0,0],A[1,0])/q
    if k=='tras':im=_ceu(k,c);A=A@np.array([[1,0,0],[0,1,-ALTO],[0,0,1.]])
    elif s<.55:im=_im2(k,c);q/=2
    return cv2.warpAffine(im,(A@np.diag([1/q,1/q,1]))[:2],(W,H),flags=1 if s<1.4 else 2,borderMode=cv2.BORDER_REFLECT_101).astype(f32).clip(0,255)
def cola(o,k,A,op=1.,luz=1.,m2=None,add=0.):
    """recorte do carro; m2 = pedaço dele (máscara 1080x1920 no clipe); add = clarão branco"""
    im=_pm(k,nq(k));q=im.shape[1]/W;s=np.hypot(A[0,0],A[1,0])/q
    if s<.45:im=cv2.resize(im,None,fx=.4,fy=.4,interpolation=3);q*=.4
    c=cv2.warpAffine(im,(A@np.diag([1/q,1/q,1]))[:2],(W,H),flags=1).astype(f32)
    if m2 is not None:c*=cv2.warpAffine(m2,A[:2],(W,H),flags=1)[...,None]
    a=c[...,3:]/255*op;x=c[...,:3]*op*luz;x=x*(1-add)+255*a*add;return o*(1-a)+x,a[...,0]
@lru_cache(None)
def GR():Y,X=np.mgrid[0:H,0:W].astype(f32);return Y,X
@lru_cache(None)
def RUI(s=3):r=cv2.GaussianBlur(np.random.default_rng(s).normal(0,1,(480,270)).astype(f32),(0,0),14);r=(r-r.min())/np.ptp(r);return cv2.resize(r,(W,H),interpolation=2)
def bor(m,s):e=max(1,int(s/2.5));x=cv2.resize(m,(W//e,H//e),interpolation=3) if e>1 else m;x=cv2.GaussianBlur(x,(0,0),s/e);return cv2.resize(x,(W,H),interpolation=1) if e>1 else x
def abre(f,a,b,x,y,sd=3,raio=1300):
    """máscara que cresce rasgada a partir de um ponto"""
    k=(f-a)/(b-a);Y,X=GR();d=np.hypot(X-x,(Y-y)*.8)/raio;return np.clip((k*1.55-.12-d*.75-RUI(sd)*.55)/.10,0,1)[...,None]
BR=(255,253,250);VM=(12,8,246)
def luz(o,m,c=BR,g=1.,halo=(9,34),fh=(.55,.45),op=1.):
    """letra acesa: m 0..1; o halo ilumina a filmagem em volta"""
    v=c is VM;c=f32(c)/255;h=bor(m,halo[0])*fh[0]+bor(m,halo[1])*fh[1];o=o*(1-.75*np.clip(h*g*op,0,1))[...,None] if v else o;o=o+(255-o).clip(0)*(np.clip(h*g*op,0,1)[...,None]*c);a=np.clip(m*op,0,1)[...,None];return o*(1-a)+255*c*a
def pos(m,A,b=0):
    z=cv2.warpAffine(m,A[:2],(W,H),flags=1 if np.hypot(A[0,0],A[1,0])>.6 else 3).astype(f32)/255;return bor(z,b) if b>.4 else z
def digita(m,e,f,a,passo,cau=1.6,p=60):
    """letra por letra, cada uma acendendo"""
    k=np.zeros(m.shape[1],f32);x0=0
    for i,x in enumerate(e):x1=m.shape[1] if i==len(e)-1 else int(x);k[x0:x1]=cl((f-a-i*passo)/cau);x0=x1
    return (m*k[None]).astype(np.uint8)
def elipse(k,c,rx,ry,ang,A,esc=1.):
    P=np.array([[rx*np.cos(t)*esc,ry*np.sin(t)*esc] for t in np.linspace(0,2*np.pi,90,endpoint=False)]);a=np.radians(ang);R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);p=(R@P.T).T+c;p=(A@T(k)@np.c_[p,np.ones(90)].T)[:2].T;z=np.zeros((H,W),np.uint8);cv2.fillPoly(z,[np.int32(np.round(p.clip(-9000,9000)*16))],255,cv2.LINE_AA,4);return cv2.GaussianBlur(z,(0,0),1.).astype(f32)[...,None]/255
def funda(f_,m):
    """a cena de dentro ganha a sombra da borda do buraco"""
    p=cv2.GaussianBlur(cv2.resize(m,(270,480),interpolation=3),(0,0),7);p=cv2.resize(np.clip((p-.45)/.5,0,1),(W,H),interpolation=1)[...,None];return f_*(.45+.55*p)
def peca(o,k,E,A,s,r=0,op=1.):
    """pedaço redondo do clipe (roda, farol) encolhido no próprio centro"""
    c=(A@T(k)@[*E[0],1])[:2];B=M(c[0],c[1],c[0],c[1],s,r)@A;m=elipse(k,*E,B)*op;return o*(1-m)+placa(k,B)*m
FAROL=((575,1014),188,246,-5);RODA=((513,1171),167,187,0);FQ=((552,948),142,252,18);RODP=((503,1024),288,300,0)
exec(open(os.path.join(os.path.dirname(os.path.realpath(__file__)),'cenas.py')).read())
from clipes import BATE
# transições: (quadro, força). A câmera cruza a tela e empurra junto com cada uma; entre elas só desliza
TR=[(68,.6),(136.5,.8),(206,1),(224.5,.5),(258.8,1),(281.5,1),(290.8,1),(323,1),(358.5,1),(374.5,1),(395,.9),(429.5,1),(445.5,.8),(461.5,1),(496,.9),(515,.9),(531,1),(557.5,1)]
def balanco(f):
    """largo e liso: acelera antes da transição, cruza nela e assenta depois, sem voltar nem tremer; a letra vai junto"""
    P=[(t,g) for t,g in TR if t>200];i=sum(f>=t for t,_ in P);lado=lambda n:1. if n%2 else -1.
    def alvo(n,f):
        a=P[n-1][0] if n else 200;b=P[n][0] if n<len(P) else 590;k=cl((f-a)/(b-a));return lado(n)*mix(1,.45,k*k*(3-2*k))
    u=alvo(0,f)
    for n,(t,g) in enumerate(P):
        if f>t-6:k=S(f,t-6,t+8,2.6);u=u*(1-k)+alvo(n+1,f)*k
    w=S(f,198,212,2)*(1-S(f,580,594,2));a=mix(34,62,S(f,279,292,2))*w
    z=sum(g*(.115 if t>200 else .07)*(S(f,t-4.5,t+.8,2)-S(f,t+.8,t+15,2)) for t,g in TR)
    return M(540,960,540+a*u,960+.16*a*u,(1+mix(.06,.095,S(f,279,292,2))*w)*(1+z),-.012*a*u)
def treme(o,f):return cv2.warpAffine(o.astype(f32),balanco(f)[:2],(W,H),flags=1,borderMode=cv2.BORDER_REFLECT_101)
def cena(f):
    for a,g in reversed(CENAS):
        if f>=a:return g(f)
def final(o,c):
    Y,X=GR();o=o*(1.03-.26*(((X-540)/540)**2*.30+((Y-960)/960)**2*.70))[...,None];b=bor(cv2.resize(np.clip(o.max(2)-205,0,60)/60,(W,H)),22);o=o+(255-o).clip(0)*(b*.10)[...,None];r=np.random.default_rng(c).normal(0,1.6,(H,W,1)).astype(f32);return np.clip(o+r+.5,0,255).astype(np.uint8)
def frame(c):
    Q[0]=c;f=c/2;r=any(a<=f<=b for a,b in RAP) or any(-6<f-t<8 for t,_ in TR);n=(5 if r else 1) if SUB>1 else (56 if any(x<=f<=y for x,y in((27,29),(42.2,45.6),(49.8,54.8))) else 24 if r else 6);d=.46;P=[x for x in CORTES if f<x<f+d];d=min([d]+[x-f-1e-4 for x in P]);return sum(treme(cena(f+d*j/n),f+d*j/n) for j in range(n))/n
if __name__=='__main__':
    O=os.environ.get('SAIDA','out');os.makedirs(O,exist_ok=True)
    for c in map(int,os.environ['LISTA'].split()):cv2.imwrite(f'{O}/{c:05d}.png',final(frame(c),c),[16,1])
