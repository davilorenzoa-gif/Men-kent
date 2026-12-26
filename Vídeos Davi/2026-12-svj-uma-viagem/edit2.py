"""SVJ 2.0: mesma viagem, transições refeitas. Regras: troca só em batida cheia; o movimento sai e entra no MESMO sentido e na MESMA velocidade
(conferir com sentido.py); dois gestos só: atravessar o objeto (mergulha) e virar a câmera (gira); nas batidas sem troca o carro avança (ritmo/pulso)."""
import sys,os
sys.path.insert(0,os.path.dirname(os.path.realpath(__file__)))
import edit as a
from edit import np,cv2,f32,W,H,SUB,FPS,N,cl,freia,lisa,T,V,VP,LTA,LT1,FQ,FG,pt,brilho,grid,clipe,onde,rua,sombra,poe,corte,faz_farol,lente,luz_verm
a.PASSO=.60;a.PARTE=1.05;a.RODA=3.2;a.PASSOS+=(1.23,1.39,1.53,1.68)   # o carro já sai andando quando o farol acende
G=lambda n:14.49-.5135*n                          # grade medida pelo bumbo
CORTE=[1.98]+[G(n)-.008 for n in(20,18,16,14,13,11,9,8,7,6,5,4,2)]
T1,T2,T3,T4,T5,T6,T7,T8,T9,TA,TB,TC,TD,TE=CORTE     # 1,98 4,21 5,24 6,27 7,29 7,81 8,83 9,86 10,37 10,89 11,40 11,91 12,43 13,45
# velocidade do mergulho no corte (log de zoom por s), quanto dura antes e depois, cor e força da luz do objeto, giro em graus/s
MERG={T2:(14,.120,.030,(50,38,255),1.,0),T4:(5,.085,.042,None,0,900),T6:(12,.095,.030,(240,205,225),1.,0),T8:(13,.110,.030,(255,248,235),1.0,0),T9:(13,.100,.030,(255,248,235),.45,0),TD:(13,.120,.030,(50,38,255),1.,0)}
def sai(t,te):v,TO=MERG[te][:2];return float(np.exp(v*TO*np.exp(-max(0,te-t)/TO)))
def degrau(t,b,l=.17):return lisa((t-b+l*.55)/l)
def pulso(t,bs,h=.10):return float(np.exp(h*sum(degrau(t,b) for b in bs)))
def ritmo(t,t0,t1,bs=(),w=.55):
    """andamento do clipe 0..1: corre em cima de cada batida e respira no meio"""
    x=cl((t-t0)/(t1-t0));p=(1-w)*x;ini=1-np.exp(-(t-t0)/.09);fim=np.exp(-max(0,t1-t)/.09);n=len(bs)+1;return cl(p+w/n*(.5*ini+.5*fim+sum(degrau(t,b,.26) for b in bs)))
def L(x,y,k):return tuple(np.array(x,float)*(1-k)+np.array(y,float)*k)
C0=(540,960);CR=(540,1120)
def chao(o,M):
    """abaixo da borda do clipe o asfalto escurece, em vez de espelhar o carro"""
    R=np.linalg.inv(M);Y,X=grid();y=R[1,0]*X+R[1,1]*Y+R[1,2];return o*(1-.93*lisa((y-1860)/110))[...,None]
def lanternas(o,Q,f):
    for p in((262,1178),LTA):o=brilho(o,pt(Q,*p),60*np.hypot(Q[0,0],Q[1,0])*SUB,f=f,c=(40,30,255))
    return o
def foge(t,zk=1,rk=0):
    b=t-T1;s=.60+.42*np.exp(-b/.30);C=T(5*np.sin(b*2.6),0,s,0,VP['A']);z=1.12*pulso(t,(2.71,3.22,3.72),.24)*sai(t,T2)*zk;w=lisa((t-2.75)/1.25);q=np.array(pt(V((524,1090),(540,1010),z)@C,*LTA))*SUB
    P=tuple((C@[*LTA,1])[:2]);M=V(P,L(q,C0,w),z,-7*w);o=rua('A',M,b*3.2+.8*b*b+.35*sum(degrau(t,x) for x in(2.71,3.22,3.72)),1.,1.);Q=M@C;o=poe(sombra(o,Q,'A',.8),corte('A'),Q,1,1.08);return lanternas(o,Q,.16+.35*np.exp(-min(abs(t-x) for x in(2.71,3.22,3.72))/.07))
def tunel1(t,zk=1,rk=0):
    s=240+64.5*ritmo(t,T2,T3,(G(19),));k=freia((t-T2-.04)/.5,2.4);return clipe('T',min(s,304.9),V(onde('T1',LT1,240,s),L(C0,(440,1130),k),1.24*pulso(t,(G(19),),.07)*zk,-6*(1-k)+rk))
def tunel2(t,zk=1,rk=0):
    s=163+66*ritmo(t,T3,T4,(G(17),));q=lisa((s-175)/40);p=L(onde('T2',(302,1515),165,s),onde('T2',(740,1555),225,s),q);w=lisa((t-T4+.42)/.40);r=-900*.10*np.exp(-max(0,T4-t)/.10);M=V(p,L((p[0]*.9+54,1330),CR,w),1.12*pulso(t,(G(17),),.08)*sai(t,T4)*zk,r+rk);return chao(clipe('T',s,M),M)
def noite1(t,zk=1,rk=0):
    s=6+81.9*ritmo(t,T4,T5,(G(15),),.45);k=lisa((t-T4-.12)/.62);p=onde('Q1',(425,1385),4,min(s,87));M=V(p,L(CR,(p[0]*1.02,1230),k),(1.75*(1-k)+1.14*k)*zk,rk);return chao(clipe('Q',s,M),M)
def noite2(t,zk=1,rk=0):
    b=t-T5;k=cl(b/(T6-T5));s=89+127*k**1.25;p=L(FQ,((FG[0][0]+FG[1][0])/2,1119),lisa(k*1.05));al=L((820,1110),C0,lisa(k*1.1));o=clipe('Q',min(s,216.),V(p,al,1.14*np.exp(.35*k)*sai(t,T6)*zk));return brilho(o,(al[0]/SUB,al[1]/SUB),230,f=.9*np.exp(-b/.05),c=(255,215,205))
def estrada(t,zk=1,rk=0):
    s=337+134*ritmo(t,T6,T7,(G(12),));return clipe('R',min(s,478),V((540,1130),(540,1050),1.22*pulso(t,(G(12),),.09)*zk,rk))
def tunel4(t,zk=1,rk=0):
    s=397+58*ritmo(t,T7,T8,(G(10),));p=onde('T4',(550,1430),455,s);w=lisa((t-T8+.50)/.46);return clipe('T',min(s,460.9),V(L((540,1130),p,w),L((540,1010),C0,w),1.18*pulso(t,(G(10),),.09)*(1+.5*w)*sai(t,T8)*zk,3*w+rk))
def farol(t,zk=1,rk=0):
    b=t-T8;o=clipe('S',598+34*cl(b/.52),V((525,1165),C0,1.18*np.exp(.16*b)*sai(t,T9)*zk,3-4*b+rk),True);return brilho(o,(540/SUB,960/SUB),300,f=.10+.7*np.exp(-b/.07)+.5*np.exp(-(T9-t)/.06),c=(255,250,238))
RD=(235,1067)
def preso(t,tb,te,d,s,P,Q,zk,esp=False,h=.13):
    """roda dianteira sempre no mesmo ponto; a câmera segue avançando de um cenário pro outro"""
    z=max(400/np.hypot(Q[0]-P[0],Q[1]-P[1]),1.79 if d=='K' else 1.);z*=1.12*np.exp(h*np.exp(-(te-t)/.06)-h*np.exp(-(t-tb)/.06)+.05*(t-tb));return clipe(d,s,V(P,RD,z*zk),esp)
def mundo(t,zk=1,rk=0):
    if t<TA:s=614+44*ritmo(t,T9,TA);o=preso(t,T9,TA,'T',s,onde('T5',(212,1370),650,s),onde('T5',(525,1325),650,s),zk);return o
    if t<TB:b=t-TA;return preso(t,TA,TB,'K',782+22*ritmo(t,TA,TB),(860+3*b,600),(1090,510),zk)
    return preso(t,TB,TC,'S',296+50*ritmo(t,TB,TC),(260,1155),(535,1085),zk,True)
def tras(t,zk=1,rk=0):
    w=lisa((t-TD+.40)/.36);P=(560,1070);return clipe('S',669+40*ritmo(t,TC,TD),V(L(C0,P,w),L((540,1080),C0,w),1.12*np.exp(.10*(t-TC))*(1+.7*w)*sai(t,TD)*zk,-6*w+rk))
def alcanca(t,zk=1,rk=0):
    b=t-TD;m=G(3);w=cl((t-TE+.34)/.34);s=.70/(1-.66*w**2.2);C=T(0,0,s,0,VP['A']);k=lisa((b-.04)/.42);P=tuple((C@[*LTA,1])[:2]);z=1.12*pulso(t,(m,),.16)*zk;q=np.array(pt(V((524,1090),(540,1010),z)@C,*LTA))*SUB
    M=V(P,L(C0,q,k),z,-5*(1-k));o=rua('A',M,20+b*5+.5*degrau(t,m),1.,1.);Q=M@C;return lanternas(poe(sombra(o,Q,'A'),corte('A'),Q,1,1.08),Q,.18+.4*np.exp(-abs(t-m)/.07))
def chega(t,zk=1,rk=0):return a.chega(t+(13.47-TE)*(1-cl((t-TE)/.3)))
# ---------- os dois gestos
def mergulha(t,te,A,B):
    """entra no objeto do centro da tela: a luz dele toma o quadro e a cena nova sai dali ainda avançando. Com roda: mesma roda, mesmo tamanho, no meio do giro"""
    v,TO,TI,c,f,gr=MERG[te];d=t-te;x=max(0,d);zk=float(np.exp(-v*TI*np.exp(-x/TI)));rk=gr*TI*np.exp(-x/TI);j=.05 if c else .035;m=lisa((d+j)/(2*j));o=0
    if m<1:o=o+A(min(t,te+j),).astype(f32)*(1-m) if d<=0 else o+A(te-1e-4).astype(f32)*(1-m)
    if m>0:o=o+B(max(t,te),zk,rk)*m
    if c:
        # luz de verdade: núcleo quente no objeto, bordas escuras, some rápido
        Y,X=grid();h=f*np.exp(-(d/.042)**2 if d<0 else -d/.034);D=np.hypot(X-W/2,(Y-H/2)*.75)/W;R=.20+.62*np.exp(-abs(d)/.045);g=(h*np.exp(-(D/R)**2))[...,None];n=(h*np.exp(-(D/(R*.42))**2))[...,None];o=o*(1+.9*g)*(1-.55*np.clip(g,0,1))+f32(c)*g*.92+f32([170,205,255])*n*.55
    return o
def gira(t,tb,A,B,d=.16):
    """a câmera vira pra direita: as duas cenas coladas lado a lado"""
    p=lisa((t-tb+d)/(2*d));P=1.10*W;Y,X=grid();x=(X+p*P).astype(f32);o=A(min(t,tb-1e-4)).astype(f32);n=B(max(t,tb)).astype(f32);k=np.clip((x-W*.94)/(W*.16),0,1)[...,None];return cv2.remap(o,np.minimum(x,W-1).astype(f32),Y,1)*(1-k)+cv2.remap(n,np.maximum(x-P,0).astype(f32),Y,1)*k
ATO=[(0,a.montagem),(T1,foge),(T2,tunel1),(T3,tunel2),(T4,noite1),(T5,noite2),(T6,estrada),(T7,tunel4),(T8,farol),(T9,mundo),(TC,tras),(TD,alcanca),(TE,chega)]
GIRA=(T1,T3,T7,TC,TE)
def cena(t):
    t=min(max(t,0),a.FIM-1e-4)
    for i in range(1,len(ATO)):
        tb,B=ATO[i];A=ATO[i-1][1]
        if tb in MERG and -.24<t-tb<.22:return mergulha(t,tb,A,B)
        if tb in GIRA and abs(t-tb)<.16:return gira(t,tb,A,B)
    return [B for tb,B in ATO if t>=tb][-1](t)
RAP=[(0,.20)]+[(b-.11,b+.03) for b in a.BATE.values()]+[(1.70,1.82)]+[(b-.24,b+.20) for b in MERG]+[(b-.17,b+.17) for b in GIRA]+[(b-.09,b+.09) for b in(2.71,3.22,3.72)]+[(b-.07,b+.07) for b in(T5,TA,TB)]
def curva(t):return .04+.12*max(np.exp(-(t-c)/.13) if t>=c else np.clip(1+(t-c)/.14,0,1)**2 for c in CORTE)
def frame(f):
    t=f/FPS;r=any(x<=t<=y for x,y in RAP);g=any(abs(t-b)<.17 for b in GIRA);n=((10 if g else 5) if r else 1) if SUB>1 else ((30 if g else 16) if r else 3);f1=min([t+.8/FPS]+[c-1e-4 for c in(T5,TA,TB) if t<c]);o=sum(cena(t+(f1-t)*j/n) for j in range(n))/n;return lente(o.astype(f32),curva(t))
if __name__=='__main__':
    x,y,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out2');os.makedirs(O,exist_ok=True);fs=[int(i) for i in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(x,min(y,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',a.e.tom(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
