"""Jason 7.0. Tres pecas: cor casada pela PELE, camera com PROFUNDIDADE, historia por figurino e hora do dia.
filme.py folha saida.jpg n | filme.py saida.mp4 f0 f1"""
import sys,subprocess;sys.path.insert(0,'k')
import corte as C,cv2,numpy as np
from base import SH,T,load
from functools import lru_cache
W,H,FPS=1080,1920,60;FIM=C.FIM
# camera: cx,cy,zoom | px,py = quanto a frente anda contra o fundo (px na tela) | pz = dolly (a frente cresce mais que o fundo)
def K(cx=.5,cy=.5,z=1.,px=0,py=0,pz=0):return np.array([cx,cy,z,px,py,pz],float)
def P(t,n,a,b,c0,c1=None,ac=(),l=0.,cur='s'):return dict(t=t,n=n,a=a,b=b,c0=c0,c1=c0 if c1 is None else c1,ac=list(ac),l=l,cur=cur)
V8=40/106.;m8=61.2*V8
k8=lambda q:K(.53,.40,1.10+.12*q/40,-26+52*q/40,0,0)
L=[
 # NOITE, sozinho
 P(0.00,'A8',m8,40,k8(m8),k8(40),cur='l'),
 P(0.75,'B29',11,41,K(.51,.40,1.16,pz=-.03),K(.49,.52,1.18,pz=.05),l=-6),      # do olhar pra brasa
 # A DECISAO: um homem, uma roupa, um dia
 P(2.18,'B17',29,59,K(.52),ac=[(2.18,3.)]),                                    # tira a bota da frente, levanta
 P(2.90,'B4',0,44,K(.60),ac=[(2.90,4.)]),                                      # sai
 P(3.61,'B6',5,17,K(.50),ac=[(3.61,1.)]),                                      # pega
 P(4.05,'B5',18,46,K(.50,.42,1.12,pz=-.04),K(.50,.40,1.16,pz=.06)),             # pensa
 P(4.51,'B6',19,27,K(.46,.66,1.45)),
 P(4.74,'B6',33,43,K(.58,.68,1.45)),
 P(5.02,'B16',2,33,K(.45),K(.49,.47,1.05)),                                    # olha pra voce, segura
 P(5.75,'B6',43,59,K(.56),ac=[(5.75,4.)]),                                     # DROP
 P(6.47,'B26',2,40,K(.42,.46,1.10,px=24),K(.46,.44,1.10,px=-24)),              # voa
 P(7.18,'B23',0,27,K(.46)),                                                    # pisa em terra
 P(7.89,'B20',2,36,K(.52,.42,1.10),ac=[(7.89,2.)]),                            # corte no eixo, o mesmo passo
 # O DIA, sozinho de novo
 P(8.61,'A10',0,43,K(.50)),
 P(9.67,'B1',4,24,K(.54,.45,1.06,px=-22,py=10),K(.58,.47,1.06,px=22,py=-6),ac=[(9.67,2.)]),
 P(10.40,'A4',4,26,K(.50,.38,1.20,pz=-.03),K(.50,.36,1.22,pz=.05)),
 # TEM ALGUEM VINDO
 P(10.75,'A5',0,43,K(.40,.46,1.08,px=-20,py=8),K(.46,.42,1.08,px=20,py=-8)),
 P(11.47,'B9',2,27,K(.42),ac=[(11.47,2.)]),                                    # vira
 P(12.18,'B3',20,57,K(.50,.46,1.08,pz=-.04),K(.53,.44,1.10,pz=.07)),           # encara
 P(12.89,'A6',2,41,K(.46,.44,1.12,px=30),K(.54,.44,1.12,px=-30)),              # espera atras do oculos
 P(13.61,'A7',0,44,K(.53,.48,1.30),K(.56,.50,1.0),ac=[(13.61,3.)],cur='o'),   # abre da arma pro homem
 # ULTIMA LUZ
 P(14.32,'B7',34,59,K(.50,.48,1.12,py=16),K(.50,.40,1.12,py=-16)),             # levanta o olho, a camera sobe junto
 P(15.04,'B14',34,54,K(.47,.40,1.10,px=-16),K(.51,.40,1.10,px=16)),
 P(15.39,'B24',38,58,K(.50,.42,1.12)),
 P(15.75,'B27',2,32,K(.52),ac=[(15.75,4.)]),                                   # mira
 P(16.47,'A2',44,86,K(.42,.46,1.16,pz=.06),K(.42,.50,1.03,pz=-.05)),           # rendido: a camera recua
 P(17.18,'A8',0,m8,k8(0),k8(m8),cur='l')]
C.R[:]=[(p['t'],p['n'],p['a'],p['b'],0,0,0,0,p['ac'],1,1) for p in L];C.T0[:]=[p['t'] for p in L]+[FIM/FPS];T0=C.T0
# ---------- profundidade
@lru_cache(None)
def prof(n):
    try:return np.load(f'prof/{n}.npy').astype('f4')
    except OSError:return None
def fundo(n,p):                               # mapa do quadro p (fracionario)
    D=prof(n);q=min(p/3,len(D)-1);a=int(q);return D[a]*(1-(q-a))+D[min(a+1,len(D)-1)]*(q-a)
def sujeito(n,D,i):                           # profundidade do rosto: e quem fica parado
    if T[n] is None:return .6
    h,w=load(n,0).shape[:2];t=T[n][min(int(i),len(T[n])-1)];y,x=int(np.clip(t[1]/h,0,.99)*D.shape[0]),int(np.clip(t[0]/w,0,.99)*D.shape[1]);return float(np.median(D[max(0,y-9):y+9,max(0,x-9):x+9]))
def guia(D,im,r=14,e=.0012):                   # prende a borda da profundidade no contorno da imagem (filtro guiado)
    h,w=im.shape[:2];w2,h2=w//2,h//2;I=cv2.cvtColor(cv2.resize(im.astype('f4'),(w2,h2),interpolation=3),6)/255;q=cv2.resize(D,(w2,h2),interpolation=1)
    b=lambda z:cv2.blur(z,(2*r+1,)*2);mi,mq=b(I),b(q);a=(b(I*q)-mi*mq)/(b(I*I)-mi*mi+e);return np.clip(b(a)*I+b(mq-a*mi),0,1).astype('f4')
CUR={'l':lambda u:u,'s':lambda u:.6*u+.4*u*u*(3-2*u),'o':lambda u:1-(1-u)**2.6}
GX,GY=np.meshgrid(np.arange(W,dtype='f4'),np.arange(H,dtype='f4'))
def camera(im,k,t,p):
    q=L[k];n=q['n'];h,w=im.shape[:2];u=CUR[q['cur']](np.clip((t-T0[k])/(T0[k+1]-T0[k]),0,1))
    cx,cy,z,px,py,pz=q['c0']+(q['c1']-q['c0'])*u;s=H/h*z
    x0=np.clip(cx*w-W/s/2,0,w-W/s);y0=np.clip(cy*h-H/s/2,0,h-H/s);mx,my=x0+GX/s,y0+GY/s
    D=fundo(n,p);dh,dw=D.shape
    A=np.float32([[s*w/dw,0,-x0*s],[0,s*h/dh,-y0*s]])
    G_=guia(D,im);luz=cv2.warpAffine(G_,np.float32([[2*s,0,-x0*s],[0,2*s,-y0*s]]),(W,H),flags=1,borderMode=1)
    if px or py or pz:
        E=cv2.GaussianBlur(cv2.dilate(D,np.ones((7,7))),(0,0),5)              # borda larga e macia: o contorno nao rasga
        e=cv2.warpAffine(E,A,(W,H),flags=1,borderMode=1)-sujeito(n,E,p)
        mx=mx-e*(px+pz*(GX-W/2))/s;my=my-e*(py+pz*(GY-H*.4))/s
        luz=cv2.remap(G_,(mx/2).astype('f4'),(my/2).astype('f4'),1,borderMode=1)
    return np.clip(cv2.remap(im.astype('f4'),mx.astype('f4'),my.astype('f4'),cv2.INTER_CUBIC,borderMode=2),0,255),luz
# ---------- cor: todo plano chega na mesma pele e na mesma curva de luz
PELE=(47.,11.5,16.5)                          # L,a,b da pele do filme
NOITE={'A8':(1.,.5),'B29':(.45,.75),'A2':(.72,.55),'B26':(.8,.45),'A7':(1.,.8),'A10':(.4,.3)}   # (quanto da luz e quanto da pele casa)
def lab(x):return cv2.cvtColor(np.clip(x,0,255).astype('f4')/255,cv2.COLOR_BGR2LAB)
@lru_cache(None)
def casa(n):
    N=SH[n][2]-SH[n][1];X=[];S=[]
    for i in np.linspace(.1*N,.9*N,5).astype(int):
        o=lab(load(n,i));X.append(cv2.resize(o,(80,80),interpolation=3).reshape(-1,3))
        if T[n] is not None:
            t=T[n][i];s=int(t[2]*.35);y,x=int(t[1]+t[2]*.12),int(t[0]);S.append(o[max(0,y-s):y+s,max(0,x-s):x+s].reshape(-1,3))
    X=np.concatenate(X);pr,cr=NOITE.get(n,(1.,1.))
    a,m,b=np.percentile(X[:,0],[1.5,50,97]);sk=None
    if S:
        S=np.concatenate(S);g=(S[:,0]>np.percentile(S[:,0],45))&(S[:,1]>2)&(S[:,2]>2);sk=np.median(S[g] if g.sum()>50 else S,0)
    # curva de luz: preto no preto, pele no mesmo lugar, branco no mesmo teto
    xs=[a*.9,b];ys=[1.0,min(max(b,66),78)]
    if sk is not None and pr>0:
        lp=sk[0]+(PELE[0]-sk[0])*.72*pr;xs.insert(1,float(sk[0]));ys.insert(1,lp)
        if xs[2]<xs[1]+8:xs[2]=xs[1]+8
        if ys[2]<ys[1]+10:ys[2]=ys[1]+10
    cr_=1.;ro=0.
    if sk is not None:
        c=np.hypot(sk[1],sk[2]);ct=np.hypot(*PELE[1:]);cr_=np.clip((ct/max(c,1))**(.85*cr),.42,2.1 if n=='A6' else 1.7 if n=='A5' else 1.45)
        ro=np.clip((np.arctan2(PELE[2],PELE[1])-np.arctan2(sk[2],sk[1]))*.8*cr,-.5,.5)
    return xs,ys,cr_,ro
def curva(l,xs,ys):                           # passa pelos pontos, sem quina
    g=np.arange(0,101,.5);x=np.r_[0,xs,100];y=np.r_[0,ys,max(ys[-1],88)];x=np.maximum.accumulate(x+np.arange(len(x))*1e-3)
    v=np.interp(np.r_[np.full(12,0),g,np.full(12,100)],x,y);w=np.hanning(25);v=np.convolve(v,w/w.sum(),'valid');return np.interp(l,g,v)
def cor(x,luz,k):
    n=L[k]['n'];xs,ys,c,ro=casa(n);o=lab(x);l=curva(o[...,0],xs,ys)+0.
    q=np.clip((luz-.12)/.5,0,1);q=q*q*(3-2*q);brilho=np.clip((l-30)/40,0,1)
    l=l*(1-.09*(1-q)*(1-brilho))*(1+.012*L[k]['l'])                          # a luz cai no fundo: o homem e sempre o ponto mais iluminado
    v=l/100;v=v*1.05;v=v*(1-.42)+.42*(v*v*(3-2*v));l=np.where(v>.74,.74+.22*(1-np.exp(-(v-.74)/.22)),v)*100
    a=(o[...,1]*np.cos(ro)-o[...,2]*np.sin(ro))*c;b=(o[...,1]*np.sin(ro)+o[...,2]*np.cos(ro))*c
    ch=np.hypot(a,b)+1e-3;hu=np.arctan2(b,a)
    quente=np.clip(np.cos(hu-np.radians(55))*1.8-.35,0,1)                      # so a pele e o quente ficam vivos
    m=quente+(1-quente)*.52;nc=ch*m;nc=np.where(nc>30,30+(nc-30)*.45,nc);a*=nc/ch;b*=nc/ch
    fr=1-quente;a+=fr*np.minimum(ch,20)*-.16;b+=fr*np.minimum(ch,20)*-.10      # o frio todo vira o mesmo azul-petroleo
    s=(1-np.clip(l/45,0,1))**1.3;h=np.clip((l-45)/45,0,1);a+=s*-2.2+h*.8;b+=s*-3.6+h*4.2
    return np.clip(cv2.cvtColor(np.dstack([l,a,b]).astype('f4'),cv2.COLOR_LAB2BGR),0,1)*255
def quadro(f):
    t=f/FPS+1e-5;k=C.seg(t);n=L[k]['n'];N=SH[n][2]-SH[n][1]
    p0=C.pos(t,k);p1=C.pos(min(t+.6/FPS,T0[k+1]-1e-5),k)
    y=C.fonte(n,p0,p1 if p1-p0>1.25 else p0,N)
    if n=='B20':y=cv2.bilateralFilter(np.clip(y,0,255).astype('f4'),9,16,5)   # a compressao da fonte aparece no contraste
    x,luz=camera(y,k,t,p0)
    x=x+(x-cv2.GaussianBlur(x,(0,0),1.5))*(.45 if n[0]=='B' else .30);x=cor(x,luz,k)*C.VIN
    g=np.random.default_rng(f).normal(0,1,(H,W,1)).astype('f4');x+=cv2.GaussianBlur(g,(0,0),.7)[...,None]*3.*(1-x.mean(2,keepdims=True)/255*.6)
    return np.clip(x,0,255).astype('u1')
def _q(f):
    x=cv2.resize(quadro(f),(216,384),interpolation=3);cv2.putText(x,f'{f/60:.2f} {L[C.seg(f/60+1e-5)]["n"]}',(4,14),0,.42,(0,255,255),1);return x
if __name__=='__main__':
    if sys.argv[1]=='folha':
        from multiprocessing import Pool
        n=int(sys.argv[3]);F=[min(int(np.ceil(T0[k]*60-1e-3))+int((T0[k+1]-T0[k])*58*q),FIM-1) for k in range(len(L)) for q in np.linspace(0,1,n)]
        with Pool(4) as p:o=p.map(_q,F,chunksize=2)
        while len(o)%12:o.append(o[0]*0)
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(o[i:i+12]) for i in range(0,len(o),12)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','11','-pix_fmt','yuv420p',sys.argv[1]],stdin=subprocess.PIPE)
        for f in range(int(sys.argv[2]),int(sys.argv[3])):p.stdin.write(quadro(f).tobytes())
        p.stdin.close();p.wait()
