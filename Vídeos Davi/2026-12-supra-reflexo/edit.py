"""Toyota Supra MK4 · o reflexo. O carro nasce do reflexo no asfalto molhado, o mundo vira de ponta-cabeça e no fim ele volta pra água (loop).
Regras: troca só em batida medida; o movimento sai e entra no mesmo sentido; cada troca casa um objeto com outro.
LISTA="10 20" SAIDA=q SUB=2 python3 edit.py 0 0 1   |   tudo: blocos.sh"""
import sys,os
A=os.path.dirname(os.path.realpath(__file__));sys.path.insert(0,os.path.join(A,'..','2026-12-svj-uma-viagem'))
import importlib.util as iu
_s=iu.spec_from_file_location('svj',os.path.join(sys.path[0],'edit.py'));a=iu.module_from_spec(_s);_s.loader.exec_module(a)
from functools import lru_cache
from edit import cl,freia,lisa,T,V,brilho,grid,onde,lente,np,cv2,f32,W,H,SUB,contraste
FPS=60;FIM=14.2;N=int(FIM*FPS);INI=8.28                       # o vídeo começa em 8,28 s da faixa
B_=lambda m:m-INI
DROP=B_(9.98);T1,T2,T3,T4,T5,T6,T7,T8,T9,TA,TB,TC,TD,FUNDO=[B_(m)-.008 for m in(10.81,11.91,12.61,13.02,13.57,14.82,15.78,17.02,17.44,17.99,18.54,19.65,20.20,21.85)]
ACENTO=dict(b=B_(11.36),f=B_(14.12),g=B_(15.23),h=B_(16.33),l=B_(19.23),k1=B_(20.75),k2=B_(21.44))
C0=(540,960);EM=(425,960)
# ---------- clipes
COR=dict(O=(1.04,1.10,.30),P=(1.75,1.12,.42),L=(.92,1.15,.55))
def cor(d,x,i=0):
    g,s,k=COR['L' if d=='P' and i>320 else d];x=x.astype(f32)/255;l=(x@f32([.11,.59,.3]))[...,None];x=(l+(x-l)*s)*g
    if d=='P':x=x*f32([1.10,1.0,.97])-.012                    # a rodovia é mais escura e amarelada: puxa pro azul da outra noite
    j=.62;x=np.where(x>j,j+(1-j)*(1-np.exp(-(x-j)/(1-j))),x);return (contraste(x,k,.34)*255).clip(0,255).astype(np.uint8)
def arq(d,i):
    p=f'f/{d}u/{i:04d}.jpg';return cv2.imread(p if os.path.exists(p) else f'f/{d}n/{i:04d}.jpg')
@lru_cache(12)
def q_(d,i):return cor(d,arq(d,i),i)
@lru_cache(12)
def fluxo(d,i):
    p,q=[cv2.resize(cv2.imread(f'f/{d}n/{k:04d}.jpg',0),(270,480),interpolation=3) for k in(i,i+1)];return cv2.resize(cv2.DISOpticalFlow_create(1).calc(p,q,None),(1080,1920))*4
def pega(im,x,y):k=im.shape[1]/1080;return cv2.remap(im,((x+.5)*k-.5).astype(f32),((y+.5)*k-.5).astype(f32),1,borderMode=cv2.BORDER_REFLECT_101).astype(f32)
def clipe(d,s,M):
    i=int(s);w=s-i;R=np.linalg.inv(M);Y,X=grid();x=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);y=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32)
    if w<.02:return pega(q_(d,i),x,y)
    F=cv2.remap(fluxo(d,i),x,y,1,borderMode=1);return (1-w)*pega(q_(d,i),x-F[...,0]*w,y-F[...,1]*w)+w*pega(q_(d,i+1),x+F[...,0]*(1-w),y+F[...,1]*(1-w))
def mix(p,q,k):return tuple(np.array(p,float)*(1-k)+np.array(q,float)*k)
# ---------- ritmo
def degrau(t,b,l=.17):return lisa((t-b+l*.55)/l)
def pulso(t,bs,h=.10):return float(np.exp(h*sum(degrau(t,b) for b in bs)))
def ritmo(t,t0,t1,bs=(),w=.5):
    x=cl((t-t0)/(t1-t0));n=len(bs)+1;return cl((1-w)*x+w/n*(.5*(1-np.exp(-(t-t0)/.09))+.5*np.exp(-max(0,t1-t)/.09)+sum(degrau(t,b,.26) for b in bs)))
# ---------- a cena do reflexo (medidas de 1080x1920; o quadro é o 228 do clipe O)
AGUA=1197.;CAR=(384,1040)
P_=lambda *k:np.float32(k)/2
PECA=dict(roda=[P_((455,2235),(470,2130),(500,2080),(545,2065),(590,2100),(607,2180),(608,2290),(590,2370),(545,2400),(500,2395),(465,2330)),P_((92,2230),(105,2130),(140,2085),(172,2120),(180,2230),(178,2310),(290,2320),(285,2400),(120,2400),(98,2330))],
 choque=[P_((595,2107),(760,2130),(900,2140),(1040,2170),(1440,2165),(1540,2120),(1700,2090),(1700,2460),(580,2460),(608,2290),(607,2180))],
 capo=[P_((455,1950),(640,1935),(1150,1930),(1300,1940),(1480,1960),(1700,2090),(1540,2120),(1440,2165),(1040,2170),(900,2140),(760,2130),(595,2107),(545,2065),(500,2080),(460,2130),(440,2040))],
 asa=[P_((60,1755),(420,1755),(440,1775),(320,1850),(180,1880),(60,1880))],
 teto=[P_((200,1945),(330,1850),(440,1750),(1000,1700),(1300,1850),(1300,1945),(1150,1930),(640,1935),(455,1950),(440,1970))])
ORDEM=('roda','choque','capo','asa','teto')                   # a primeira que pega o ponto fica com ele; o que sobra é a lateral
BATE=dict(roda=B_(8.88),lado=B_(9.17),choque=B_(9.17),capo=B_(9.43),teto=B_(9.71),asa=B_(9.71));VEM=dict(roda=(0,0),lado=(-150,-4),choque=(130,5),capo=(60,-7),teto=(-40,6),asa=(-170,-10))
@lru_cache(None)
def cena0():
    u=cor('O',cv2.imread('base/up.png'));m=cv2.imread('base/m.png',0).astype(f32)/255;u=cv2.resize(u,(1620,2880),interpolation=3);m=cv2.resize(m,(1620,2880),interpolation=3)
    # fundo sem o carro: cada linha emenda o que tem dos dois lados
    k=1.5;h=cv2.dilate((m>.03).astype(np.uint8),np.ones((25,25)));y0,y1=int(860*k),int(AGUA*k)+14;p=u.astype(f32);g=cv2.GaussianBlur(p,(0,0),9)
    for y in range(y0,y1):
        x=np.where(h[y])[0]
        if len(x):
            i,j=max(4,x[0]),min(1615,x[-1]);t=np.linspace(0,1,j-i)[:,None];e,d=g[y,max(0,i-10)],g[y,min(1619,j+10)];p[y,i:j]=e*(1-t)+d*t
    M=cv2.GaussianBlur(h.astype(f32),(0,0),5)[...,None];p=cv2.GaussianBlur(p,(0,0),5)*M*.60+u*(1-M);r=np.random.default_rng(3).normal(0,3,p.shape[:2]).astype(f32);p+=cv2.GaussianBlur(r,(0,0),1.1)[...,None]*M*2.2
    # peças
    Z=np.zeros(m.shape,np.uint8)
    for n,nome in reversed(list(enumerate(ORDEM,1))):
        for q in PECA[nome]:cv2.fillPoly(Z,[np.int32(q*k)],n)
    D={}
    for n,nome in enumerate(('lado',)+ORDEM):
        w=cv2.GaussianBlur((Z==n).astype(f32),(0,0),.9)*m;
        if nome=='lado':w[:int(945*k)]=0;w[:,int(420*k):]=0         # tira os caquinhos que sobram longe da lateral
        D[nome]=np.dstack([u.astype(f32)*w[...,None],w*255]);b=cv2.dilate((w>.5).astype(np.uint8),np.ones((5,5)))-(w>.5);D[nome+'_fio']=cv2.GaussianBlur(b.astype(f32),(0,0),1.6)
    D['tudo']=np.dstack([u.astype(f32)*m[...,None],m*255]);D['chao']=np.clip(p,0,255);
    # o pátio vazio de verdade (quadro 3 do clipe, antes do carro entrar), com o fundo fora de foco
    v=cor('O',cv2.resize(cv2.imread('base/vazio.jpg'),(1620,2880),interpolation=2)).astype(f32);y=np.arange(2880,dtype=f32)[:,None,None];b=cv2.GaussianBlur(v,(0,0),17);w=np.clip((y-1050)/160,0,1)*np.clip((1735-y)/45,0,1);D['vazio']=v*(1-w)+b*w;return D
def puxa(im,x,y,borda=cv2.BORDER_REFLECT_101):return cv2.remap(im,(x*1.5).astype(f32),(y*1.5).astype(f32),1,borderMode=borda)
def onda(t,x,y,bs):
    """a água treme quando uma peça sai dela: anéis achatados que se abrem"""
    X=(x-CAR[0]);Y=(y-AGUA)*3.2;r=np.hypot(X,Y)+1;d=0
    for b,f in bs:
        u=t-b
        if 0<u<.9:q=r-u*1350;d=d+f*np.exp(-(q/105)**2)*np.sin(q*.055)*np.exp(-u*3.2)
    return d
LUZ=[(442,1050),(755,1048)]
def reflexo(t,zk=1,rk=0,fora=0.,luz=None):
    """fora: 0 carro montado, 1 tudo dentro da água (usado no final)"""
    D=cena0();ini=t<5;z=(1.20-.05*freia(t/.6)+.03*t+.030*sum(degrau(t,b,.12) for b in(BATE['roda'],BATE['choque'],BATE['capo'],BATE['teto']))) if ini else 1.36-.16*lisa((t-FUNDO)/.55)
    w=lisa((t-T1+.42)/.40) if ini else 0;Yv=1010+(150 if ini else 150)*1;alvo=mix((540,Yv),(540,960),w);q=mix(CAR,(400,AGUA+30),w)
    if ini:z*=pulso(t,(DROP,),.10)*(1+.42*w)
    M=V(mix((CAR[0],AGUA),q,w),alvo,z*zk,rk);R=np.linalg.inv(M);Y,X=grid();x=(R[0,0]*X+R[0,1]*Y+R[0,2]).astype(f32);y=(R[1,0]*X+R[1,1]*Y+R[1,2]).astype(f32)
    bs=[(b,f) for b,f in((B_(8.34),5),(BATE['roda'],7),(BATE['choque'],8),(BATE['capo'],8),(BATE['teto'],8),(DROP,17))] if ini else [(FUNDO,17)]
    prof=np.clip((y-AGUA)/40,0,1);d=onda(t,x,y,bs)*prof;v=1.6*np.sin(y*.16+t*7)*prof*np.clip((y-AGUA)/260,.2,1);xr,yr=x+v+d*.5,y+d
    L_=(lisa((t-DROP+.01)/.035) if ini else 1.) if luz is None else luz;pre=.52+.26*lisa((t-B_(8.34)+.02)/.05);E=pre+(1-pre)*L_
    vz=1-L_ if ini else lisa((t-FUNDO+.10)/.07);o=puxa(D['chao'],xr,yr)[...,:3] if vz<1 else 0
    if vz>0:o=o*(1-vz)+puxa(D['vazio'],xr,yr)[...,:3]*vz
    # reflexo nítido por cima do reflexo da foto
    ym=2*AGUA-yr-6;c=puxa(D['tudo'],xr,ym,cv2.BORDER_CONSTANT);f=(.82-.40*L_)*(1 if ini else lisa((t-PARA)/.30))*np.exp(-np.clip(y-AGUA,0,None)/520)*prof;al=c[...,3:]/255*f[...,None];o=o*E*(1-al)+c[...,:3]*f[...,None]*(.80+.25*L_)
    if fora<=0 and t>=BATE['teto']+.10:
        c=puxa(D['tudo'],x,y,cv2.BORDER_CONSTANT);al=c[...,3:]/255;o=o*(1-al)+c[...,:3]*(.52+.48*L_)
    else:
        for nome in('asa','teto','lado','roda','capo','choque'):
            b=BATE[nome];u=(t-b+.27)/.27 if ini else 1-fora
            if u<=0:continue
            if u<1:k=-1+2*u**2.1;k=k if abs(k)>.03 else .03
            else:k=1+(.035*np.sin((t-b)*38)*np.exp(-(t-b)*16) if ini else 0)
            s=max(0,1-u);dx,r=VEM[nome][0]*s,np.radians(VEM[nome][1]*s*2);yy=y+120*np.sin(np.pi*cl(u))*(k>0);X_,Y_=x-dx-CAR[0],(yy-AGUA)/k;c_,s_=np.cos(r),np.sin(r);px=c_*X_+s_*(Y_+130)+CAR[0];py=-s_*X_+c_*(Y_+130)+AGUA-130
            c=puxa(D[nome],px,py,cv2.BORDER_CONSTANT);op=(.55+.45*lisa(k*4)) if u<1 else 1;al=c[...,3:]/255*op;o=o*(1-al)+c[...,:3]*op*(.52+.48*L_)
            g=1.0*s+1.6*np.exp(-max(0,t-b)/.05)*(t>=b) if ini else .8*(fora>0)
            if g>.02:o=o+puxa(D[nome+'_fio'],px,py,cv2.BORDER_CONSTANT)[...,None]*f32([70,150,255])*g
    for p,s in zip(LUZ,(1.,.8)):
        c=M@[*p,1];o=brilho(o,(c[0],c[1]),95*z*zk*s,f=(.95*np.exp(-(t-DROP)/.10)*(t>=DROP)+.30*L_)*s if ini else .30*L_*s,c=(255,240,215))
    if ini and 0<=t-DROP<.5:o=o*(1+.55*np.exp(-(t-DROP)/.055))
    if ini and 0<=t-B_(8.34)<.4:o=o*(1+.9*np.exp(-(t-B_(8.34))/.06))
    return o
# ---------- cenas: cada uma recebe zk (aproximação que ainda sobra da troca) e rk (giro que sobra)
def sai(t,te):v,TO=MERG[te][:2];return float(np.exp(v*TO*np.exp(-max(0,te-t)/TO)))
def tras(t,zk=1,rk=0):
    s=86+60*ritmo(t,T1,T2,(ACENTO['b'],),.45);p=onde('B',(532,930),150,s) if s>=92 else onde('B',(532,930),150,92)+np.array([-13.*(92-s),0]);w=lisa((t-T2+.50)/.46);g=onde('B',(700,980),150,max(s,92));return clipe('O',s,V(mix(mix((540,1010),g,.55),p,w),mix((540,1010),C0,w),(1.30*pulso(t,(ACENTO['b'],),.16)*(1+.35*w))*sai(t,T2)*zk,rk))
RC=430.                                                       # raio do círculo na hora da troca: lente, volante e roda no mesmo tamanho
def lanterna(t,zk=1,rk=0):
    s=1518+26*ritmo(t,T2,T3);k=lisa((t-T2-.06)/(T3-T2-.10));z1=RC/172/MZ(T3);return clipe('O',s,V(onde('C',(680,1290),1517,s),C0,(1.35*(1-k)+z1*k)*sai(t,T3)*zk,14*k**2+rk))
def volante(t,zk=1,rk=0):
    s=1278+22*ritmo(t,T3,T4);k=lisa((t-T3-.04)/(T4-T3-.06));z=RC/300;return clipe('O',s,V(onde('D',(500,975),1275,s),C0,(z/MI(T3)*(1-k)+z/MZ(T4)*k)*sai(t,T4)*zk,10*np.sin(np.pi*k)+rk))
def roda(t,zk=1,rk=0):
    s=1079+25*ritmo(t,T4,T5);k=lisa((t-T4-.04)/(T5-T4-.06));z=RC/262;return clipe('O',s,V(onde('E',(525,1130),1090,s),C0,(z/MI(T4)*(1-k)*.92+z/MZ(T5)*k)*sai(t,T5)*zk,rk))
def rodovia(t,zk=1,rk=0):
    s=257+54*ritmo(t,T5,T6,(ACENTO['f'],));k=lisa((t-T5-.10)/.55);p=onde('F',(712,1210),257,s);return clipe('P',s,V(mix(p,(p[0]*.35+330,1190),k),mix(C0,(540,1080),k),((RC/160/MI(T5))*(1-k)+1.16*k)*pulso(t,(ACENTO['f'],),.10)*zk,-3*k+rk))
def lado(t,zk=1,rk=0):
    s=141+36*ritmo(t,T6,T7,(ACENTO['g'],));p=onde('G',(560,1110),160,s);return clipe('P',s,V((p[0],p[1]),(540,1010),1.10*pulso(t,(ACENTO['g'],),.13)*zk,2+rk))
def frente(t,zk=1,rk=0):
    s=82+35.9*ritmo(t,T7,T8,(ACENTO['h'],));p=onde('H',(742,1135),100,s);c=onde('H',(500,1090),100,s);w=lisa((t-T8+.55)/.50);return clipe('P',s,V(mix(c,p,w),mix((540,1010),C0,w),1.18*pulso(t,(ACENTO['h'],),.12)*(1+.6*w)*sai(t,T8)*zk,-4*w+rk))
def farol(t,zk=1,rk=0):
    s=886+20*ritmo(t,T8,T9);k=lisa((t-T8-.04)/(T9-T8-.06));o=clipe('O',s,V(mix(onde('I',(500,965),885,s),onde('I',(742,985),885,s),k),mix(C0,EM,k),(1.25*(1-k)+2.6*k)*sai(t,T9)*zk,-24*k**2+rk));return o
def emblema(t,zk=1,rk=0):
    s=1014+22*ritmo(t,T9,TA);k=lisa((t-T9-.03)/(TA-T9-.05));return clipe('O',s,V(onde('J',(310,650),1012,s),mix(EM,(480,960),k),(1.62*(1-k)+1.75*k)*sai(t,TA)*zk,3*k+rk))
def motor(t,zk=1,rk=0):
    s=1398+22*ritmo(t,TA,TB);k=lisa((t-TA-.05)/(TB-TA-.07));return clipe('O',s,V(mix((520,960),(330,950),k),C0,(1.12*(1-k)+1.55*k)*sai(t,TB)*zk,4*k+rk))
def ponte(t,zk=1,rk=0):
    s=327+62.9*ritmo(t,TB,TC,(ACENTO['l'],),.5);p=onde('L',(585,875),357,s);w=lisa((t-TC+.50)/.46);c=onde('L',(560,900),357,s);return clipe('P',s,V(mix(c,p,w),mix((540,1010),C0,w),1.42*pulso(t,(ACENTO['l'],),.34)*(1+.7*w)*sai(t,TC)*zk,rk))
def parada(t,zk=1,rk=0):
    s=1459+24*ritmo(t,TC,TD);k=freia((t-TC)/.5);return clipe('O',s,V(mix(onde('N',(452,1030),1457,s),(560,1010),.6+.4*k),(540,960),(1.12+.10*k)*zk,3*k+rk))
def volta(t,zk=1,rk=0):
    """a câmera dá a volta e para exatamente no quadro do começo"""
    if t>=PARA:return reflexo(t,zk,rk,fora=cl((t-FUNDO+.19)/.22)**3.2,luz=1-lisa((t-FUNDO+.02)/.45))
    k=cl((t-TD)/(PARA-TD));s=196+32*(1-(1-k)**1.7);j=lisa(k);p=onde('K',(384,1105),228,s);e=pulso(t,(ACENTO['k1'],ACENTO['k2']),.15)/np.exp(.30);return clipe('O',min(s,228),V(mix(p,(CAR[0],AGUA),lisa((k-.55)/.45)),mix((540,1040),(540,1160),j),(1.95*(1-j)+1.36*j)*e*zk,rk))
PARA=ACENTO['k2']+.10
MZ=lambda te:float(np.exp(MERG[te][0]*MERG[te][1]))           # quanto a saída já ampliou na hora da troca
MI=lambda te:float(np.exp(-MERG[te][0]*MERG[te][2]))
# velocidade, quanto dura antes, quanto dura depois, cor da luz do objeto, força, giro (graus/s)
VM,BR,OU=(50,38,255),(255,248,235),(70,150,255)
MERG={T2:(13,.12,.030,VM,.85,0),T3:(5,.08,.040,None,0,420),T4:(5,.08,.040,None,0,520),T5:(5,.08,.042,None,0,620),T8:(13,.11,.030,BR,1.,0),T9:(7,.08,.040,None,0,-420),TA:(11,.09,.030,OU,.55,0),TB:(12,.09,.030,OU,.75,0),TC:(13,.11,.030,VM,.85,0)}
GIRA=(T6,T7,TD)
def mergulha(t,te,A,B):
    v,TO,TI,c,f,gr=MERG[te];d=t-te;x=max(0,d);zk=float(np.exp(-v*TI*np.exp(-x/TI)));rk=-gr*TI*np.exp(-x/TI);ro=gr*TO*np.exp(-max(0,-d)/TO);j=.05 if c else .022;m=lisa((d+j)/(2*j));o=0
    if m<1:o=o+A(min(t,te-1e-4),1,ro)*(1-m)
    if m>0:o=o+B(max(t,te),zk,rk)*m
    if c:Y,X=grid();h=f*np.exp(-(d/.042)**2 if d<0 else -d/.034);D=np.hypot(X-W/2,(Y-H/2)*.75)/W;R=.20+.62*np.exp(-abs(d)/.045);g=(h*np.exp(-(D/R)**2))[...,None];n=(h*np.exp(-(D/(R*.42))**2))[...,None];o=o*(1+.9*g)*(1-.55*np.clip(g,0,1))+f32(c)*g*.92+f32([170,205,255])*n*.55
    return o
def gira(t,tb,A,B,d=.16):
    p=lisa((t-tb+d)/(2*d));P=1.10*W;Y,X=grid();x=(X+p*P).astype(f32);o=A(min(t,tb-1e-4)).astype(f32);n=B(max(t,tb)).astype(f32);k=np.clip((x-W*.94)/(W*.16),0,1)[...,None];return cv2.remap(o,np.minimum(x,W-1).astype(f32),Y,1)*(1-k)+cv2.remap(n,np.maximum(x-P,0).astype(f32),Y,1)*k
def vira(t,d=.21):
    """o mundo vira de ponta-cabeça: a cena de baixo (o reflexo) passa a ser a de cima"""
    p=lisa((t-T1+d)/(2*d));g=180*p;k=1+.55*np.sin(np.pi*p)
    return reflexo(t,k,g) if p<.5 else tras(max(t,T1),k,g-180)
ATO=[(0,reflexo),(T1,tras),(T2,lanterna),(T3,volante),(T4,roda),(T5,rodovia),(T6,lado),(T7,frente),(T8,farol),(T9,emblema),(TA,motor),(TB,ponte),(TC,parada),(TD,volta)]
def cena(t):
    t=min(max(t,0),FIM-1e-4)
    if abs(t-T1)<.21:return vira(t)
    for i in range(1,len(ATO)):
        tb,B=ATO[i];A=ATO[i-1][1]
        if tb in MERG and -.24<t-tb<.22:return mergulha(t,tb,A,B)
        if tb in GIRA and abs(t-tb)<.16:return gira(t,tb,A,B)
    return [B for tb,B in ATO if t>=tb][-1](t)
RAP=[(b-.22,b+.04) for b in sorted(set(BATE.values()))]+[(T1-.22,T1+.22)]+[(b-.24,b+.20) for b in MERG]+[(b-.17,b+.17) for b in GIRA]+[(b-.09,b+.09) for b in ACENTO.values()]+[(FUNDO-.24,FUNDO+.06)]
def curva(t):return .035+.10*max(np.exp(-(t-c)/.13) if t>=c else np.clip(1+(t-c)/.14,0,1)**2 for c in[DROP]+[b for b,_ in ATO[1:]])
def frame(f):
    t=f/FPS;r=any(x<=t<=y for x,y in RAP);g=any(abs(t-b)<.17 for b in GIRA) or abs(t-T1)<.22;n=((10 if g else 5) if r else 1) if SUB>1 else ((30 if g else 14) if r else 3);o=sum(cena(t+.8/FPS*j/n) for j in range(n))/n;o=lente(o.astype(f32),curva(t));return o
if __name__=='__main__':
    x,y,p=map(int,sys.argv[1:4]);O=os.environ.get('SAIDA','out');os.makedirs(O,exist_ok=True);fs=[int(i) for i in os.environ['LISTA'].split()] if os.environ.get('LISTA') else range(x,min(y,N),p)
    for f in fs:cv2.imwrite(f'{O}/{f:05d}.png',a.e.tom(frame(f),f),[cv2.IMWRITE_PNG_COMPRESSION,1])
