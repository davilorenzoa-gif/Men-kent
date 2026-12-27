"""Jason: a vida passa diante dos olhos. Uso: edit.py saida.mp4 f0 f1 [passo] [escala]  |  edit.py quadros saida.jpg t1 t2 ..."""
import sys,os,subprocess;sys.path.insert(0,'k')
from base import *
import fx4 as fx
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
W,HH,FPS=1080,1920,60
P=.7143;D=2.18                       # batida medida e a 1a batida forte
B=lambda k:D+k*P
FIM=1078                             # quadros (17,97 s)
EY=660                               # altura dos olhos na tela
# ---------- roteiro: (batida ini, tomada, quadro ini, quadro fim, tamanho do rosto na tela)
R=[(0,'B23',2,50,455),(1,'B20',10,59,640),(2,'B3',4,56,790),(3,'B7',4,56,905),
   (4,'B14',4,56,1040),(5,'B8',6,58,1120),(6,'B16',2,30,1140),(6.5,'B1',0,18,1155),(6.75,'B17',10,30,1170),
   (7,'B25',6,32,1185),(7.5,'B13',8,30,1200),(7.75,'B9',14,34,1220),(8,'B28',14,59,1250),
   (9,'B10',4,56,640),(10,'B15',6,58,800),(11,'B5',4,56,930),
   (12,'A4',0,44,1165),(13,'B22',4,56,1290),
   (14,'A10',1,43,760),(15,'A6',0,41,830),
   (16,'B26',6,40,840),(16.5,'B19',4,40,870),(17,'B7',30,59,930),(17.5,'B2',4,40,960),
   (18,'B16',2,36,1030),(18.5,'B24',8,44,1080),(19,'F',0,0,1150),
   (20,'Z',0,0,1300)]
T0=[B(r[0]) for r in R]+[FIM/FPS]
def ease(t,a=.045,b=.085):           # acelera antes da batida, cruza nela, assenta depois; velocidade continua
    k=a/(a+b);return k*np.exp(t/a) if t<0 else 1-(1-k)*np.exp(-t/b)
# ---------- transicoes: um movimento por corte, nunca o mesmo duas vezes seguidas.
# (batida, saida, chegada, antes, depois). rot=graus, z=zoom(log), x/y=telas, vy/vx=virada 3D em graus, pen=pendulo (gira preso embaixo)
def M_(**k):return k
def igual(b,p,q,**k):return (b,k,{c:-v for c,v in k.items()},p,q)      # o novo chega no MESMO sentido
def bate(b,p,q,z):return (b,dict(z=z),dict(z=z),p,q)                   # entra no zoom, aparece perto e afasta
MOV=[igual((1.12-D)/P,.045,.10,z=.10),
     igual(0,.075,.085,rot=115),            # mergulho girando nos olhos
     igual(1,.042,.075,x=-1.0),             # joga pro lado
     igual(2,.045,.080,rot=90,z=.28),       # giro
     igual(3,.042,.075,y=.85),              # baixa
     igual(4,.10,.10,z=.15),                # (anel de luz)
     bate(5,.050,.110,.95),                 # zoom, aparece perto e afasta
     igual(6,.036,.055,x=1.0),              # pro lado
     igual(6.5,.030,.038,x=-1.0),           # pro outro
     igual(6.75,.026,.040,y=.85),           # baixa
     igual(7,.040,.085,vy=64,z=.10),              # vira em 3D
     igual(7.5,.030,.038,y=-.85),           # sobe
     igual(7.75,.026,.040,rot=-80,z=.15),   # giro pro outro lado
     bate(8,.036,.100,.80),
     igual(9,.085,.075,rot=75),             # mergulho na lente
     igual(10.5,.036,.065,x=1.0),           # a tela pula pro lado e ele aparece do outro
     igual(11,.045,.085,pen=-42),           # pendulo
     igual(12,.060,.095,rot=180,z=.35),     # o giro grande
     igual(12.5,.034,.065,y=-.85),          # pula pra cima
     igual(13,.042,.075,x=-1.0),
     igual(14,.075,.060,rot=-120),          # mergulho no olho
     igual(15,.065,.115,vx=50,z=.12),             # cambalhota 3D
     igual(15.5,.034,.060,x=1.0),
     bate(16,.045,.095,.85),
     igual(16.5,.036,.055,x=-1.0),
     igual(17,.036,.055,y=.85),
     igual(17.5,.048,.085,vy=-64,z=.10),
     igual(18,.036,.055,pen=42),
     igual(18.5,.036,.055,x=1.0),
     bate(19,.036,.070,.70),
     igual(21,.05,.10,z=.18)]
# pancadas dentro da tomada (palma e bumbo medidos na musica)
SOCO=[(2.25,.05),(3.25,.05),(4.25,.05),(5.75,.10),(8.5,.05),(10.75,.08),(11.5,.10),(11.75,.07),(14.5,.09),(14.75,.07),(15.75,.08)]
CORTES=sorted(B(m[0]) for m in MOV)
def giro(t):
    c=dict(rot=0.,z=0.,x=0.,y=0.,vx=0.,vy=0.,pen=0.)
    for b,sai,che,p,q in MOV:
        x=t-B(b)
        if -.45<x<0:d,e=sai,np.exp(x/p)
        elif 0<=x<.7:d,e=che,np.exp(-x/q)
        else:continue
        for k,v in d.items():c[k]+=v*e
    for b,z in SOCO:
        x=t-B(b)
        if 0<=x<.5:c['z']+=z*min(1,(x*60+1)/2)*np.exp(-x/.085)
    def R2(g,px,py,s=1.):
        k=np.radians(g);a,n=np.cos(k)*s,np.sin(k)*s;return np.array([[a,-n,px-a*px+n*py],[n,a,py-n*px-a*py],[0,0,1.]])
    G=R2(c['rot'],540,EY,np.exp(c['z']))
    if c['pen']:G=R2(c['pen'],540,2350)@G
    if c['vx'] or c['vy']:
        FO=1300. if abs(c['vy'])>abs(c['vx']) else 1750.
        a,b_=np.radians(c['vy']),np.radians(c['vx'])
        Ry=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);Rx=np.array([[1,0,0],[0,np.cos(b_),-np.sin(b_)],[0,np.sin(b_),np.cos(b_)]])
        r=Rx@Ry;K=np.array([[FO,0,540],[0,FO,EY],[0,0,1.]]);G=K@np.c_[r[:,0],r[:,1],[0,0,1.]]@np.array([[1/FO,0,-540/FO],[0,1/FO,-EY/FO],[0,0,1.]])@G
    G=np.array([[1,0,c['x']*W],[0,1,c['y']*HH],[0,0,1.]])@G
    return G,max(abs(v) for v in c.values())
def cantos(t):
    G=giro(t)[0];p=np.array([[0,0,1],[W,0,1],[0,HH,1],[W,HH,1],[540,EY,1.]])@G.T;return p[:,:2]/p[:,2:]
KS=[(B(r[0]),np.log(r[4])) for r in R]
MERG={B(9):('lente',),}
def cam(t):
    """tamanho do rosto, olho x, olho y, giro"""
    if t<D:                          # abertura: do plano aberto pra dentro dos olhos
        u=t/D;S=373*np.exp(.20*u+ .34*ease(t-1.12,.05,.12)+ 1.55*np.exp((t-D)/.17))
        q=np.clip((np.log(S)-np.log(373))/1.0,0,1);q=q*q*(3-2*q)
        return S,540+4*(1-q),254+(EY-254)*q,1.5*np.sin(t*1.3)*u
    if t>=B(20):                     # volta: sai dos olhos ate o plano da abertura
        a=t-B(20);L=FIM/FPS-B(20);u=a/L
        g=.30*np.exp(-a/.10)+.62*(1-ease(a-P,.05,.13))+.52*(1-u)**2
        S=373*np.exp(g*1.0);q=np.clip((np.log(S)-np.log(373))/1.0,0,1);q=q*q*(3-2*q)
        return S,540+4*(1-q),254+(EY-254)*q,0.
    v=KS[0][1]-.0
    for i in range(1,len(KS)):
        if KS[i][0] in(B(9),B(14)):  # mundo novo: recomeca aberto
            if t>=KS[i][0]:v=KS[i][1]
        else:
            if t>=B(9)-1e-9 and KS[i][0]<B(9):continue
            if t>=B(14)-1e-9 and KS[i][0]<B(14):continue
            if t<B(9)-1e-9 and KS[i][0]>=B(9):continue
            if t<B(14)-1e-9 and KS[i][0]>=B(14):continue
            v+=(KS[i][1]-KS[i-1][1])*ease(t-KS[i][0])
    for k in(0,9,14):                # chega ainda entrando
        if t>=B(k):v+=-.16*np.exp(-(t-B(k))/.11)
    # respiro continuo pra dentro, sem nunca parar
    j=max(i for i in range(len(KS)) if t>=KS[i][0]-1e-9);v+=.035*(t-B([0,9,14][int(t>=B(9)-1e-9)+int(t>=B(14)-1e-9)]))/P*.5
    if B(13)<=t<B(14):v+=1.3*np.exp((t-B(14))/.085)
    if B(19)<=t<B(20):v+=.35*((t-B(19))/P)**2
    s=np.sin((t-D)/P*np.pi/2+.4)     # balanco lateral largo
    dx=-.17*np.exp(v)*np.exp((t-B(14))/.085) if B(13)<=t<B(14) else 0
    return np.exp(v),540+26*s+dx,EY+10*np.cos((t-D)/P*np.pi/2),1.7*np.sin((t-D)/P*np.pi/2+.4)
# ---------- cor
def luva(n):
    k=len(T[n])//2;im=load(n,k);x,y,h,_=T[n][k];a=im[int(max(0,y-h*.25)):int(y+h*.45),int(max(0,x-h*.3)):int(x+h*.3)]
    return a.max(2).mean()/255
@lru_cache(None)
def lut(n):
    m=luva(n);A=n[0]=='A';alvo={'A1':.30,'A2':.42,'A10':m,'B29':.36,'B21':.36,'B5':.44,'B25':.44}.get(n,.51 if not A else max(m,.42));k=load(n,len(T[n])//2).max(2);p=0 if A else min(np.percentile(k,.8),34)/255;m=max((m-p)/(1-p),.05);g=np.clip(np.log(alvo)/np.log(m),.6,1.35)
    x=np.clip((np.arange(256)/255.-p)/(1-p),0,1);y=x**g;c=.8 if not A else .25
    y=(1-c)*y+c*(y*y*(3-2*y));return (y*255).astype('f4')
FL=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
@lru_cache(24)
def tex(n,q):                        # quadro com cor e nitidez; q em oitavos de quadro
    i=q/8;a=int(i);f=i-a;im=load(n,a)
    if f>.06:
        b=load(n,a+1);ga,gb=[cv2.resize(cv2.cvtColor(z,6),None,fx=.5,fy=.5,interpolation=3) for z in(im,b)]
        fl=cv2.resize(FL.calc(ga,gb,None),im.shape[1::-1])*2;h,w=ga.shape[0]*2,ga.shape[1]*2;h,w=im.shape[:2]
        gx,gy=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4'))
        A=cv2.remap(im,gx-f*fl[...,0],gy-f*fl[...,1],1,borderMode=2);Bb=cv2.remap(b,gx+(1-f)*fl[...,0],gy+(1-f)*fl[...,1],1,borderMode=2)
        im=cv2.addWeighted(A,1-f,Bb,f,0)
    if n[0]=='A':im=cv2.bilateralFilter(im,7,22 if n in('A1','A2') else 14,4)
    l=lut(n);x=im.astype('f4');bl=cv2.GaussianBlur(x,(0,0),1.3 if n[0]=='B' else 1.6)
    x=np.clip(x+(x-bl)*(.75 if n[0]=='B' else .9),0,255)
    m=x.max(2);r=l[m.astype('u1')]/np.maximum(m,1);x*=r[...,None]        # curva no brilho, sem mudar o matiz
    y=x.mean(2,keepdims=True);x=y+(x-y)*{'B22':.72,'B5':.85,'B25':.8,'B2':.85,'B7':.92,'A1':1.}.get(n,1.1)
    return np.clip(x,0,255).astype('u1')
def pos(u):return u+.5*np.sin(2*np.pi*u)/(2*np.pi)     # dispara nas pontas, segura no meio
def pose(n,i):
    t=T[n];a=int(np.clip(i,0,len(t)-1));b=min(a+1,len(t)-1);return t[a]+(t[b]-t[a])*(i-a)
def H3(m):return np.vstack([m,[0,0,1]])
class Cap:                           # uma tomada pronta pra ser desenhada em qualquer camera
    def __init__(s,n,i,ex=None):
        i=float(np.clip(i,0,SH[n][2]-SH[n][1]));s.n=n;s.i=i;s.t=tex(n,int(round(i*8)));s.p=pose(n,i);s.ex=ex
    def M(s,c):return mat(s.p,*c)
    def draw(s,M,z,it=1):
        if len(M)==3:
            A=np.diag([z,z,1.])@M
            if abs(A[2,0])+abs(A[2,1])>1e-9:return cv2.warpPerspective(s.t,A,(int(W*z),int(HH*z)),flags=it,borderMode=cv2.BORDER_REFLECT)
            return cv2.warpAffine(s.t,A[:2],(int(W*z),int(HH*z)),flags=it,borderMode=cv2.BORDER_REFLECT)
        A=(np.diag([z,z,1.])@H3(M))[:2]
        return cv2.warpAffine(s.t,A,(int(W*z),int(HH*z)),flags=it,borderMode=cv2.BORDER_REFLECT)
# ---------- letra atras dele
def letra(tx,w,h):
    f=ImageFont.truetype('fonts/Anton.ttf',400);b=f.getbbox(tx);im=Image.new('L',(b[2]-b[0]+8,b[3]-b[1]+8));ImageDraw.Draw(im).text((4-b[0],4-b[1]),tx,font=f,fill=255)
    a=np.array(im.resize((w,h),3)).astype('f4')/255;g=np.linspace(0,1,h)[:,None,None]
    c=np.array([255,250,246.])*(1-g)+np.array([150,196,255.])*g;return np.dstack([np.broadcast_to(c,(h,w,3))*a[...,None],a*255]).astype('u1')
LT={'B23':letra('JASON',970,500),'B20':letra('DUVAL',970,500)}
@lru_cache(8)
def alfa(n,i):
    a=int(i)//2*2;m=0
    r=lambda k:cv2.imread(f'mt/{n}_{k}.png',0)
    A=r(a);Z=r(a+2)
    if A is None:A=np.zeros((1080,1080),'u1')
    f=(i-a)/2
    if Z is not None and f>.01:A=cv2.addWeighted(A,1-f,Z,f,0)
    return A
# ---------- lente do oculos (tomada B28)
LP=np.array([(160,122),(180,107),(215,100),(270,107),(318,122),(337,140),(334,170),(318,205),(290,232),(255,247),(215,245),(182,225),(163,190),(156,155)],'f4')+[300,250]
def lente(i):return LP+[np.interp(i,[0,20,40,59],[-8,0,6.5,21]),np.interp(i,[0,20,40,59],[9,0,-9,-16])]
# ---------- cenas
VIDAS=['B1','B13','B25','B11','B9','A8','B17','A5','B21','B4','B29','B6','A4']
def seg(t):return max(0,max([k for k in range(len(R)) if t>=T0[k]-1e-6],default=-1))
def cena(t):
    """devolve lista de camadas (Cap, tipo, dados)"""
    if t<D:
        if t<1.12:return [(Cap('A1',t*46),'cheia',None)]
        u=(t-1.12)/(D-1.12);return [(Cap('A2',8+70*(.75*u+.25*u**3)),'cheia',None)]
    k=seg(t);b,n,a,z,_=R[k];u=(t-T0[k])/(T0[k+1]-T0[k])
    if n=='Z':
        a=t-B(20)
        if a<P:return [(Cap('A2',86-a*70),'cheia',None)]
        q=(t-B(21))/(FIM/FPS-B(21));return [(Cap('A1',46*(1-q)**1.15*.98),'cheia',None)]
    if n=='X':                       # metade do rosto de cada vida
        v=(t-B(6))/P;L=[(Cap('B8',58-0),'cheia',None)] if v<.6 else []
        return L+[(Cap('B16',2+34*pos(v)),'faixa',('v',0,.5,-1,B(6))),(Cap('B22',4+50*pos(v)),'faixa',('v',.5,1,1,B(6)))]
    if n=='Y':                       # quatro fatias, quatro vidas
        v=(t-B(7))/P;L=[]
        if v<.6:L=[(Cap('B16',36),'faixa',('v',0,.5,0,0)),(Cap('B22',54),'faixa',('v',.5,1,0,0))]
        e=[0,.255,.372,.50,1]
        for j,m in enumerate(['B1','B24','B14','A4']):
            i={'B1':20,'B24':6,'B14':8,'A4':2}[m]+38*pos(v);L.append((Cap(m,i),'faixa',('h',e[j],e[j+1],(-1)**j,B(7)+.0*j)))
        return L
    if n=='F':                       # todas as vidas, cada vez mais rapido
        v=int(round((t-B(19))*FPS));c=0
        for j,d in enumerate([6,5,5,4,4,3,3,3,2,2,2,2,2,2]):
            if v<c+d or j==len(VIDAS)-1:return [(Cap(VIDAS[j],18+2*(v-c)),'cheia',None)]
            c+=d
    i=a+(z-a)*pos(u)
    if n in LT:return [(Cap(n,i),'letra',n)]
    if n=='B28':return [(Cap(n,i),'lente',u)]
    return [(Cap(n,i),'cheia',None)]
def mergulho(t):                     # camera que entra na lente: zoom Z em torno do centro dela
    x=t-B(9);return np.exp(3.1*np.exp(x/.105)-3.1*np.exp((B(8)-B(9))/.105))
PROX=None
def desenha(L,t,z):
    c=cam(t);GG,gm=giro(t);mexe=gm>.002;out=np.zeros((int(HH*z),int(W*z),3),'u1')
    for cap,tp,dd in L:
        it=1
        if tp=='cheia':out=cap.draw(GG@H3(cap.M(c)),z,it)
        elif tp=='letra':
            M=cap.M(c);out=cap.draw(M,z,it);tx=LT[dd];h,w=tx.shape[:2];b=R[0 if dd=='B23' else 1]
            e=t-B(b[0]);s=(c[0]/b[4])**.45*(1+.55*np.exp(-e/.07));cy=385 if dd=='B23' else 330
            A=np.array([[s,0,540+(c[1]-540)*.4-s*w/2],[0,s,cy-s*h/2]])*z
            q=cv2.warpAffine(tx,A,out.shape[1::-1]);m=np.array(cv2.warpAffine(alfa(dd,cap.i),(np.diag([z,z,1.])@H3(M))[:2],out.shape[1::-1],borderMode=cv2.BORDER_REFLECT),'f4')/255
            k=(q[...,3]/255.*(1-m))[...,None];sh=cv2.GaussianBlur(q[...,3],(0,0),14*z)[...,None]/255*(1-m[...,None])*.35
            out=(out*(1-sh)*(1-k)+q[...,:3]*(1-m[...,None])).clip(0,255).astype('u1')
        elif tp=='faixa':
            d,a,b,s,t0=dd;e=max(0,1-ease(t-t0,.03,.075)-.03)/.97 if s else 0;M=cap.M(c).copy()
            if d=='v':dx=0;off=s*e*W*.9;M[0,2]+=0;im=cap.draw(M,z);A=np.float32([[1,0,0],[0,1,0]]);x0=int(W*z*a+off*z);x1=int(W*z*b+off*z);xa,xb=max(0,x0),min(out.shape[1],x1)
            if d=='v':
                if xb>xa:
                    im=cv2.warpAffine(im,np.float32([[1,0,off*z],[0,1,0]]),out.shape[1::-1],borderMode=2);out[:,xa:xb]=im[:,xa:xb]
            else:
                off=s*e*W*1.1;im=cv2.warpAffine(cap.draw(M,z),np.float32([[1,0,off*z],[0,1,0]]),out.shape[1::-1]);y0,y1=int(HH*z*a),int(HH*z*b)
                x0,x1=int(max(0,off*z)),int(min(W*z,W*z+off*z));out[y0:y1,x0:x1]=im[y0:y1,x0:x1]
        elif tp=='lente':
            M=H3(cap.M(c));lp=lente(cap.i);p=(np.c_[lp,np.ones(len(lp))]@M.T)[:,:2];ct=(p.min(0)+p.max(0))/2
            Z=mergulho(t);g=np.clip(np.log(Z)/np.log(6),0,1);g=g*g*(3-2*g);al=ct+(np.array([540,700])-ct)*g
            Q=np.array([[Z,0,al[0]-Z*ct[0]],[0,Z,al[1]-Z*ct[1]],[0,0,1]]);out=cap.draw((Q@M)[:2],z,it)
            # mundo novo dentro da lente
            c9=cam(B(9));px=PROX;r=(Z/mergulho(B(9)))**.12;N=np.array([[r,0,540-r*540],[0,r,700-r*700],[0,0,1.]]);N[0,2]+=(al[0]-540);N[1,2]+=al[1]-700
            w2=px.draw((N@H3(px.M(c9)))[:2],z,it);pp=((p-ct)*Z+al)*z
            # curva suave da lente
            pc=np.vstack([pp,pp[:1]]);tt=np.linspace(0,len(pp),160,endpoint=False);i0=tt.astype(int);f=(tt-i0)[:,None];n=len(pp)
            G=lambda k:pp[(i0+k)%n];cr=.5*((2*G(0))+(G(1)-G(-1))*f+(2*G(-1)-5*G(0)+4*G(1)-G(2))*f**2+(3*G(0)-G(-1)-3*G(1)+G(2))*f**3)
            m=np.zeros(out.shape[:2],'u1');cv2.fillPoly(m,[np.clip(cr*16,-2e6,2e6).astype('i4')],255,cv2.LINE_AA,4)
            m=(m/255.*np.clip((dd-.18)/.35,0,1))[...,None];k=np.clip((dd-.55)/.4,0,1)
            tint=np.array([.45,.80,.88])*(1-k)+k;vid=w2*tint*(.72+.28*k)+out*.30*(1-k)
            out=(out*(1-m)+vid*m).clip(0,255).astype('u1')
    if mexe and L[0][1]!='cheia':
        D3=np.diag([z,z,1.]);out=cv2.warpPerspective(out,D3@GG@np.linalg.inv(D3),out.shape[1::-1],flags=1,borderMode=cv2.BORDER_REFLECT)
    return out
PW=(np.arange(256,dtype='f4')**1.6).astype('f4')
def luz(t):
    a=0
    for k,f in((0,.7),(4,.2),(9,.25),(14,.4),(20,.7)):
        x=t-B(k)
        if x>=0:a+=f*np.exp(-x/.075)
    for r in R:
        x=t-B(r[0])
        if x>=0:a+=.13*np.exp(-x/.05)
    x=t-1.12
    if x>=0:a+=.3*np.exp(-x/.08)
    if t<.6:a+=.0
    return a
def quadro(f,z=1.):
    global PROX
    t=f/FPS;L=cena(t+1e-5)
    if L[0][1]=='lente':PROX=Cap('B10',4)
    k=seg(t) if t>=D else -1
    # desfoque: quantas amostras a camera pede
    lo=T0[k] if k>=0 else 0;hi=T0[k+1] if k>=0 else D
    lo=max([lo]+[c for c in CORTES if c<=t+1e-6]);hi=min([hi]+[c for c in CORTES if c>t+1e-6])
    if t<1.12:hi=1.12
    elif t<D:lo=1.12
    sh=.62/FPS;t1=min(max(t+sh/2,lo),hi-1e-5);t0=max(min(t-sh/2,hi-1e-5),lo)
    def ref(q):
        c=cam(q);s=c[0]/300;Z=mergulho(q) if L[0][1]=='lente' else 1
        e=(1-ease(q-L[-1][2][4],.03,.075))*W if L[-1][1]=='faixa' else 0;return np.array([c[1]+e+s*Z*200,c[2]+s*Z*330,s*Z*330,c[3]*11])
    d=np.abs(ref(t1)-ref(t0)).max()+np.abs(cantos(t1)-cantos(t0)).max();N=int(np.clip(np.ceil(d*z/5),1,76))
    acc=np.zeros((int(HH*z),int(W*z),3),'f4')
    for q in(np.linspace(t0,t1,N) if N>1 else [t]):acc+=PW[desenha(L,q,z)] if N>1 else desenha(L,q,z)
    x=(acc/N)**(1/1.6) if N>1 else acc
    c_=cam(t);x=np.asarray(x,'f4')
    x=fx.neon(x,t,z,c_);x=fx.giroflex(x,t,z,c_);x=fx.marca(x,t,z,c_);x=fx.entrada(x,t,z)
    # luz de cinema: brilho que vaza, sombra fria, vinheta, grao
    h,w=x.shape[:2];s=cv2.resize(x,(w//8,h//8),interpolation=3);hi_=np.maximum(s-150,0)*1.5;bl=cv2.GaussianBlur(hi_,(0,0),11*z)+.6*cv2.GaussianBlur(hi_,(0,0),3.5*z)
    x=x+cv2.resize(bl,(w,h))*np.array([.16,.20,.30]);e=luz(t);x*=1+e*.42
    # policia: vermelho e azul no plano dele rendido
    if t<D or t>=B(20):
        ph=np.sin(2*np.pi*(t-.04)/P);r=np.linspace(0,1,w)[None,:,None];x+=(x*.9+7)*(np.clip(ph,0,1)*(1-r)**1.5*np.array([.05,.05,.85])+np.clip(-ph,0,1)*r**1.5*np.array([1.0,.25,.05]))
    x=255*(1-np.exp(-np.maximum(x,0)/255*1.0*(1+.0)))/(1-np.exp(-1)) if False else np.where(x>205,205+50*(1-np.exp(-(x-205)/50)),x)
    x=fx.cor(np.asarray(x,'f4'),t,z);x=fx.rajada(x,t,z);x=fx.pulso(x,t,z);x=fx.liquido(x,t,z);x=fx.chicote(x,t,z)
    y=x.mean(2,keepdims=True)/255;x+=np.array([5,2,-3])*(1-y)**3
    gy,gx=np.mgrid[-1:1:h*1j,-1:1:w*1j];x*=(1-.34*np.clip((gx**2*.55+gy**2*.75)-.25,0,1))[...,None]
    # recuo da cor na pancada
    if e>.3:
        o=int(round(7*z*min(e,1)));x[...,2]=cv2.warpAffine(x[...,2],np.float32([[1+.004*e*2,0,-.004*e*w],[0,1+.008*e,-.004*e*h]]),(w,h),borderMode=2)
    x=fx.bordas(np.asarray(x,'f4'),t,z);x=fx.anel(x,t,z);x=fx.faixas(x,t,z)
    x+=np.random.default_rng(f).normal(0,2.3,(h,w,1))
    return np.clip(x,0,255).astype('u1')
if __name__=='__main__':
    if sys.argv[1]=='quadros':
        ts=sys.argv[3:];o=[]
        from multiprocessing import Pool
        with Pool(4) as p:o=p.starmap(quadro,[(int(round(float(t)*FPS)),.25) for t in ts],chunksize=1)
        for i,t in zip(o,ts):cv2.putText(i,t,(4,16),0,.5,(0,255,255),1)
        while len(o)%10:o.append(o[0]*0)
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(o[i:i+10]) for i in range(0,len(o),10)]))
    else:
        s,a,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);z=float(sys.argv[4]) if len(sys.argv)>4 else 1.
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{int(W*z)}x{int(HH*z)}','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',s],stdin=subprocess.PIPE)
        for f in range(a,b):p.stdin.write(quadro(f,z).tobytes())
        p.stdin.close();p.wait()
