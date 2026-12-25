"""Ferrari F40 · volta ao mundo: o carro fica travado no centro e o mundo troca na batida.
Pasta de trabalho: f/<plano>/NNNN.jpg, m/<plano>/NNNN.png, caixa.json (trava.py), up/<plano>/ (ampliados, opcional).
SAIDA=out SUB=1 python3 edit.py A B PASSO   (60 qps)"""
import cv2,numpy as np,json,os,sys,glob
from functools import lru_cache
from scipy.interpolate import PchipInterpolator
cv2.setNumThreads(1);SUB=int(os.environ.get('SUB',1));OUT=os.environ.get('SAIDA','out');W,H=1080//SUB,1920//SUB
T0,BT=6.391,.5276;B=lambda k:round(k*BT*60)
CX=json.load(open('caixa.json'));FPS={'auto':30,'paris':30,'viaduto':24,'garagem':24}
# plano, batida de entrada, curva (batida, quadro do original), largura do carro na tela (ini, fim), entrada
S=[('garagem',0,[(0,0),(4,36)],(.62,.70),None),
   ('auto',4,[(0,2),(3,63)],(.60,.66),'corte'),
   ('floresta',7,[(0,98),(1.72,152),(2.0,190),(4,236)],(.62,.62),'mundo'),
   ('ponte',11,[(0,0),(2,52)],(.74,.78),'corte'),
   ('paris',13,[(0,6),(2,49)],(.68,.76),'corte'),
   ('palmeira',15,[(0,70),(2,170)],(.58,.72),'mundo'),
   ('viaduto',17,[(0,18),(2,62)],(.86,.92),'chicote'),
   ('noite',19,[(0,11),(3,106),(3.3,114),(4,140)],(.66,.72),'corte'),
   ('auto',23,[(0,44),(.5,58)],(.64,.64),'corte'),
   ('paris',23.5,[(0,14),(.5,24)],(.62,.62),'corte'),
   ('palmeira',24,[(0,120),(.5,150)],(.66,.66),'corte'),
   ('ponte',24.5,[(0,22),(.5,38)],(.76,.76),'corte'),
   ('garagem',25,[(0,34),(3.2,66)],(.70,.75),'corte')]
BS={'paris':.705,'palmeira':.705}
N=B(28);INI=[B(s[1]) for s in S]+[N];CUR=[PchipInterpolator(*zip(*s[2])) for s in S];BASE=.60
FOGO=B(22)
def quadro_src(n,k):
    for d in('up','f'):
        for e in('jpg','png'):
            p=f'{d}/{n}/{k:04d}.{e}'
            if os.path.exists(p):return cv2.imread(p)
@lru_cache(10)
def src(n,k):return quadro_src(n,k)
@lru_cache(4)
def fluxo(n,k):
    a,b=[cv2.cvtColor(cv2.resize(src(n,j),None,fx=.35,fy=.35,interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY) for j in(k,k+1)];d=cv2.DISOpticalFlow_create(2);return d.calc(a,b,None),d.calc(b,a,None)
@lru_cache(3)
def pega(n,q16,liso):
    """quadro em fração (q16 = 16 avos); fontes de 24/30 qps ganham quadros do meio por fluxo ótico"""
    q=q16/16;k=int(q);w=q-k;M=len(CX[n])-1
    if k>=M:return src(n,M)
    if not liso or w<.07 or w>.93:return src(n,min(M,int(round(q))))
    A,C=src(n,k),src(n,k+1);h,l=A.shape[:2];f,g=[cv2.resize(x,(l,h))*(1/.35) for x in fluxo(n,k)]
    yy,xx=np.mgrid[0:h,0:l].astype(np.float32);p=lambda im,F,t:cv2.remap(im,xx-F[...,0]*t,yy-F[...,1]*t,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(p(A,f,w),1-w,p(C,g,1-w),w,0)
def caixa(n,q):
    A=CX[n];k=int(np.clip(q,0,len(A)-1));j=min(k+1,len(A)-1);w=q-k;return np.array(A[k])*(1-w)+np.array(A[j])*w
def trava(i,t,q,im):
    """escala e posição: carro centrado, base sempre na mesma altura, sem deixar borda vazia"""
    n=S[i][0];h,w=im.shape[:2];x0,x1,y0,y1=caixa(n,q);f=t-INI[i];u=np.clip(f/(INI[i+1]-INI[i]),0,1);mn=max(1080/w,1920/h)
    if n=='viaduto':                               # deitado: cabe o carro inteiro; o que falta em cima e embaixo vem de estica()
        s=(S[i][3][0]+(S[i][3][1]-S[i][3][0])*u)*1080/((x1-x0)*w);return s,min(0,max(1080-s*w,540-s*(x0+x1)/2*w)),BASE*1920-s*y1*h
    else:
        L=S[i][3][0]+(S[i][3][1]-S[i][3][0])*u;s=max(L*1080/((x1-x0)*w),mn)
        if S[i][4]:s*=1+.05*np.exp(-f/4.5)
        if n=='noite' and t>=FOGO:s*=1+.07*np.exp(-(t-FOGO)/5)
        tx=540-s*(x0+x1)/2*w;ty=BS.get(n,BASE)*1920-s*y1*h
        if n=='noite' and t>=FOGO:a=9*np.exp(-(t-FOGO)/5);tx+=a*np.sin((t-FOGO)*2.1);ty+=a*np.cos((t-FOGO)*2.7)
    return s,min(0,max(1080-s*w,tx)),min(0,max(1920-s*h,ty))
def poe(im,m,dx=0,borda=cv2.BORDER_REPLICATE,inter=cv2.INTER_CUBIC):
    s,tx,ty=m;s,tx,ty=s/SUB,(tx+dx)/SUB,ty/SUB
    if s<.75:k=.5;im=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA);s/=k
    return cv2.warpAffine(im,np.float32([[s,0,tx],[0,s,ty]]),(W,H),flags=inter,borderMode=borda)
def estica(im,m):
    """plano deitado em tela em pé: céu e asfalto continuam pra fora, cada vez mais lisos (é noite, só tem degradê ali)"""
    s,tx,ty=m;o=poe(im,m,borda=cv2.BORDER_REFLECT_101).astype(np.float32);h=im.shape[0];a=int(max(0,ty)/SUB);b=int(min(1920,ty+s*h)/SUB)
    z=poe(im,m).astype(np.float32);cima=cv2.blur(np.repeat(z[a+2:a+3],a+40//SUB,0),(401//SUB|1,1));baixo=cv2.blur(np.repeat(z[b-6//SUB:b-4//SUB].mean(0,keepdims=True),H-b+60//SUB,0),(401//SUB|1,1))
    e=90//SUB;o[:a]=cima[:a];k=np.linspace(0,1,e)[:,None,None];k=k*k*(3-2*k);o[a:a+e]=cima[:1]*(1-k)+z[a:a+e]*k;f=min(e,b);o[b:]=baixo[:H-b];o[b-e:b]=baixo[:1]*k+z[b-e:b]*(1-k)
    y=np.linspace(0,1,H-b)[:,None,None] if H>b else 0;o[b:]*=1-.55*y;y=np.linspace(1,0,a)[:,None,None];o[:a]*=1-.5*y;return o
def mundo(i,t,liso=True):
    q=float(CUR[i]((t-INI[i])/(BT*60)));q=float(np.clip(q,0,len(CX[S[i][0]])-1));im=pega(S[i][0],int(round(q*16)),(liso and S[i][0]!='noite') or FPS.get(S[i][0],60)<50);return q,im,trava(i,t,q,im)
def cena(i,t):
    v=abs(float(CUR[i]((t+.5-INI[i])/(BT*60))-CUR[i]((t-.5-INI[i])/(BT*60))))*60/FPS.get(S[i][0],60)
    n=1 if v<1.7 else 7;a=0
    for j in range(n):
        q,im,m=mundo(i,min(t+(j/n)*.8,INI[i+1]-.01) if n>1 else t,n==1);a=a+(estica(im,m) if S[i][0]=='viaduto' else poe(im,m).astype(np.float32))
    return a/n
def mascara(n,q,shape):
    K=MK[n];k=min(K,key=lambda j:abs(j-q));m=cv2.imread(f'm/{n}/{k:04d}.png',0).astype(np.float32)/255;h,w=shape[:2];m=cv2.resize(m,(w,h),interpolation=cv2.INTER_CUBIC)
    a,b=caixa(n,k),caixa(n,q);s=(b[1]-b[0])/(a[1]-a[0]);M=np.float32([[s,0,(b[0]-s*a[0])*w],[0,s,(b[3]-s*a[3])*h]]);m=cv2.warpAffine(m,M,(w,h));z=max(9,w//60);g=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((z,z)));g=(g>.5).astype(np.uint8);c,l,st,_=cv2.connectedComponentsWithStats(g);g=(l==1+st[1:,4].argmax()).astype(np.uint8);m=m*cv2.dilate(g,np.ones((z//2|1,z//2|1)));   # tira poste e antena que vieram grudados
    return np.clip((cv2.GaussianBlur(m,(0,0),1.5)-.35)/.45,0,1)
MK={n:sorted(int(os.path.basename(f)[:4]) for f in glob.glob(f'm/{n}/*.png')) for n in CX}
def placa(im,m):
    """o mundo sem o carro: buraco preenchido por difusão (só passa borrado, atrás do carro)"""
    h,w=im.shape[:2];f=cv2.resize(im,(w//8,h//8),interpolation=cv2.INTER_AREA).astype(np.float32);k=(1-cv2.dilate(cv2.resize(m,(w//8,h//8)),np.ones((11,11))))[...,None];o=f*k;c=k.copy()
    for s in(4,12,30,70):
        r=cv2.GaussianBlur(f*k,(0,0),s,sigmaY=.8);z=cv2.GaussianBlur(k[...,0],(0,0),s,sigmaY=.8)[...,None];g=np.clip(z*4,0,1);o+=(1-c)*r/np.maximum(z,1e-3)*g;c+=(1-c)*g
    d=cv2.GaussianBlur(cv2.dilate(m,np.ones((25,25))),(0,0),8)[...,None];return im*(1-d)+cv2.resize(o/np.maximum(c,.05),(w,h))*d
def arrasta(im,n):
    n=int(n/SUB)|1;return im if n<3 else cv2.blur(im,(n,1))
DM=11
def frame(t):
    i=max(j for j in range(len(S)) if t>=INI[j]);f=t-INI[i];r=INI[i+1]-t;nx=S[i+1][4] if i+1<len(S) else None
    if nx=='mundo' and r<=DM:                      # o mundo novo entra correndo por trás; o carro só troca na batida
        q,im,m=mundo(i,t);a=mascara(S[i][0],q,im.shape);u=1-r/DM;e=1-(1-u)**1.8;d=-1 if S[i+1][0]=='floresta' else 1
        q2,im2,m2=mundo(i+1,INI[i+1]);n2=S[i+1][0];P2=placa(im2.astype(np.float32),mascara(n2,q2,im2.shape));P1=placa(im.astype(np.float32),a)
        dx=d*1080*(1-e);v=1080*2.6*(1-u)**1.6/DM*1.3;v1=1080*2.6*(1-u)**1.6/DM*1.3
        O=arrasta(poe(P1,m),v1);NV=arrasta(poe(P2,m2),v);x=int(round(dx/SUB));bg=np.zeros((H,W,3),np.float32)
        if d>0:bg[:,x:]=NV[:,:W-x];bg[:,:x]=O[:,W-x:]
        else:x=-x;bg[:,:W-x]=NV[:,x:];bg[:,W-x:]=O[:,:x]
        bg=arrasta(bg,v*.5);A=poe(a,m,borda=cv2.BORDER_CONSTANT,inter=cv2.INTER_LINEAR)[...,None]
        c=np.where(A[...,0].max(1)>.5)[0]
        if len(c):                                 # sombra de contato: sem ela o carro flutua no chão novo
            yb=c[-1];xs=np.where(A[max(0,yb-60//SUB):yb+1,:,0].max(0)>.5)[0];Y,X=np.mgrid[0:H,0:W].astype(np.float32);cx=(xs[0]+xs[-1])/2;hw=(xs[-1]-xs[0])/2*1.04;sh=np.exp(-(np.abs((X-cx)/hw)**4+((Y-yb+14/SUB)/(34/SUB))**2));bg=bg*(1-.78*sh[...,None])
        return bg*(1-A)+poe(im,m).astype(np.float32)*A
    o=cena(i,t);e=S[i][4]
    if nx=='chicote' and r<=7:u=1-r/7;o=arrasta(o,360*u*u)
    if e=='chicote' and f<8:o=arrasta(o,360*(1-f/8)**2)
    if S[i][0]=='noite' and t>=FOGO:              # a chama do escape é real; aqui só o clarão que ela joga na tela
        k=np.exp(-(t-FOGO)/6.);yy,xx=np.mgrid[0:H:8,0:W:8]*SUB;g=np.exp(-(((xx-560)/520)**2+((yy-1270)/420)**2));g=cv2.resize(g.astype(np.float32),(W,H))[...,None];o=o+g*np.float32([60,140,255])*k*.75
    elif e and f<6:o=o*(1+.13*np.exp(-f/2.))
    return o
GR=np.random.default_rng(5).normal(0,1.3,(6,H,W,1)).astype(np.float32);X_,Y_=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));VI=(1-.24*np.clip((X_**2+Y_**2)/2,0,1)**1.3).astype(np.float32)[...,None]
def tom(o,t):
    x=np.clip(o,0,255)/255;x=x.astype(np.float32);l=(x@np.float32([.11,.59,.30]))[...,None];x=l+(x-l)*1.08;x=np.clip(x,0,1);x=x+.12*(x-.5)*(1-np.abs(2*x-1))*2-.008;x=x*VI
    if SUB==1:x=x+.22*(x-cv2.GaussianBlur(x,(0,0),1.4))
    if t<14:x*=.25+.75*t/14
    if t>N-34:x*=np.clip((N-t)/34,0,1)**1.3
    return np.clip(x*255+GR[t%6]+.5,0,255).astype(np.uint8)
if __name__=='__main__':
    a,b,p=map(int,sys.argv[1:4]);os.makedirs(OUT,exist_ok=True)
    for t in range(a,min(b,N),p):cv2.imwrite(f'{OUT}/{t:05d}.png',tom(frame(t),t),[cv2.IMWRITE_PNG_COMPRESSION,1])
