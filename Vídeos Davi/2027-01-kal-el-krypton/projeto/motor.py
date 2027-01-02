# motor.py : monta cada quadro do edit (camera com obturador, passagens, cor, luz e letras)
import sys,os,cv2,numpy as np,functools
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from roteiro import *
from roteiro import k
from scipy.interpolate import PchipInterpolator as PC
from PIL import Image,ImageDraw,ImageFont
B='/tmp/claude-0/s/218957107609/scratchpad'; R=float(os.environ.get('R','1')); W=int(round(1080*R)); IT=f'{B}/it{int(R*100)}'; MA=f'{B}/ma{int(R*100)}'
cv2.setNumThreads(1); f32=np.float32
LUM=f32([.114,.587,.299])
sm=lambda x:(lambda c:c*c*(3-2*c))(np.clip(x,0,1)); s5=lambda x:(lambda c:c**3*(c*(6*c-15)+10))(np.clip(x,0,1))
@functools.lru_cache(24)
def _ler(p,g=False): 
    im=cv2.imread(p,0 if g else 1)
    if im is None: raise RuntimeError('falta '+p)
    return im
def src(s,t,mate=False):
    t=min(max(t,s['t0']),s['t1']); n=f"{s['n']}_{qf(s,t):.3f}"
    return _ler(f'{MA}/{n}.png',True) if mate else _ler(f'{IT}/{n}.jpg')
SS={s['n']:s for s in S}
for s in S:
    c=np.array(s['cam'],float); s['pc']=PC(c[:,0],c[:,1:]) ; s['x0']=faixa(s)[0]
FORTE={0:1,4:.7,9:.6,13:.8,15:.5,15.25:.9}
# gesto: (dx,dy em telas | giro saida, giro entrada em graus | zoom saida, zoom entrada em ln). A imagem corre para dx,dy e a nova chega no mesmo embalo
G={'varreE':(-1.15,.10,-9,-12,.10,.12),'varreE2':(-1.2,-.12,8,12,.12,.15),'varreD':(1.15,.14,10,16,.10,.12),'varreC':(.06,-1.1,-6,-8,.15,.10),'varreC2':(-.05,1.15,7,9,.10,.12),
'mergulho':(0,0,16,20,1.25,-.50),'mergulho2':(.10,0,-18,-22,1.15,-.45),'giro':(0,0,62,88,.30,.22),'giro-':(0,0,-58,-95,.20,.22),'giro-2':(0,0,-85,-62,.35,.30),
'luz':(.25,0,-12,-14,.55,-.30),'partida':(.12,0,9,-11,.55,.45),'blocos':(.18,0,-6,10,.30,.30),'palma':(0,0,10,12,1.45,.22),'corpo':(0,0,-8,-10,.15,.25),
'anel':(0,0,7,-16,.35,.55),'vermelho':(0,0,0,-10,.16,.0),'cilindro':(0,0,0,0,.0,.12),'derrete':(0,0,0,5,.10,.10),'recorte':(0,0,-7,0,1.25,.0),'apaga':(0,0,0,0,0,0)}
G['sinal']=(0,0,0,0,0,0)
TO,TI=.30,.52
VAI=lambda x:np.clip(x,0,1)**3.0; VEM=lambda x:np.clip(1-x,0,1)**4.0
def cam(s,t):
    u=(t-s['t0'])/s['d']; cx,cy,z=s['pc'](np.clip(u,0,1)); roll=(2.2 if s['i']%2 else -2.2)*(1-2*np.clip(u,0,1))
    if s['n'] in('grua','fala','dor'): roll*=1.31
    return cx,cy,z,roll
# ---- metodo do Marcin (medido quadro a quadro): cada troca tem UM gesto; ele acelera ate o corte e a cena nova segue no MESMO sentido, freando
# velocidade por quadro de 1/60 s. zoom em ln, deslocamento em telas, giro em graus
DER=.0042                                       # deriva do meio do plano
# (zoom, dx, dy, giro): cada troca mistura movimentos; a cena sai por um lado, a nova volta pelo outro e o giro continua no mesmo sentido
SAI={'Zg':(1,0,0,.38),'parafuso':(.95,0,0,-.85),'Dt':(.15,1,.05,.12),'arcoE':(.40,-.62,.12,-.80),'Cg':(.25,.22,.95,.42),'Zr':(-1,0,0,-.50),'giro':(.45,.38,0,1.25),'Et':(.15,-1,-.05,-.14),
'partida':(.8,0,0,.15),'arcoE2':(.30,-.70,-.25,-.62),'Zg2':(.85,.22,0,.58),'Dt2':(.15,1,-.05,.14),'palma':(1.25,0,0,-.22),'anel':(.55,0,0,.15),'recorte':(0,0,0,0),'apaga':(0,0,0,0),'vermelho':(0,0,0,0)}
ZO=lambda j:.105/(1+j/3)*np.clip(1-j/24,0,1); ZI=lambda j:.085/(1+j/3)*np.clip(1-j/30,0,1)
DO=lambda j:.155*np.clip(1-j/17,0,1)**2.6;     DI=lambda j:.135*np.exp(-j/4.2)*np.clip(1-j/26,0,1)
RO=lambda j:8.2*np.clip(1-j/22,0,1)**2.1        # giro: comeca cedo e devagar, passa um tico do ponto e volta
RI=lambda j:7.6*np.exp(-j/6.5)*np.cos(np.minimum(j,44)*np.pi/2/15)*np.clip((48-j)/20,0,1)
def _curva(s):
    n=int(s['d']*240)+1; x=np.arange(n)/4; f=s['d']*60-x; f=np.maximum(f,0); a=SAI[s['sai']]; b=SAI[S[s['i']-1]['sai']]; u=x/x[-1]
    di=np.sign(b[0]) or np.sign(a[0]) or 1; do=np.sign(a[0]) or 1
    if s['sai']=='recorte': do=1
    vz=DER*(di*(1-_sm(u))+do*_sm(u))+b[0]*ZI(x)+a[0]*ZO(f)
    c=lambda v:np.concatenate([[0],np.cumsum((v[1:]+v[:-1])/8)]); z=c(vz); m=(x>11)&(f>7); z-=z[m].min()
    dx=c(b[1]*DI(x)); dy=c(b[2]*DI(x)); ro=c(b[3]*RI(x)); w=2*(b[3]!=0)
    dx=dx-dx[-1]+c(a[1]*DO(f)); dy=dy-dy[-1]+c(a[2]*DO(f)); ro=ro-ro[-1]+c(a[3]*RO(f)); z=z+.62*(abs(dx)+abs(dy))+.16*np.sin(np.deg2rad(np.clip(abs(ro),0,45))*2); return x/60,dx,dy,ro,z
_sm=lambda x:x*x*(3-2*x)
SEG={k(n)+.20:(f,g) for n,f,g in((2,.7,1),(4,.8,-1),(6,.8,1),(8,.7,-1),(10,1,1),(12,1,-1))}   # o segundo bumbo, medido
_cv={}
def gesto(s,t):
    if s['i']>=3 and s['n']!='nome': import ref5; return ref5.gesto(s,t)
    return gesto_calmo(s,t)
    if s['n'] not in _cv: _cv[s['n']]=_curva(s)
    c=_cv[s['n']]; x=t-s['t0']; dx,dy,ro,z=[float(np.interp(x,c[0],v)) for v in c[1:]]
    if s['sai']=='recorte': e=float(VAI((t-s['t1']+TO)/TO)); z+=1.25*e; ro-=7*e
    for q,(f,sg) in SEG.items():                # segundo bumbo: empurrao curto com um tranco de giro, e volta
        y=t-q
        if -.05<y<.6 and s['t0']+.1<q<s['t1']-.15: v=f*float(sm((y+.035)/.05))*np.exp(-max(0,y)/.13); z+=.20*v; ro+=6.5*sg*v
    if s['n']=='cristal':                       # unico golpe no meio de um plano: a musica bate duas vezes ali
        y=t-k(15.25); z+=.16*float(sm((y+.03)/.045))*np.exp(-max(0,y)/.16) if y>-.03 else 0
    return dx,dy,ro,z
def gesto_calmo(s,t):                                # movimento de tela por cima da camera: entra embalado, assenta, sai embalado
    i=s['i']; dx=dy=ro=zl=0.
    if s['sai'] in G:
        g=G[s['sai']]; to=min(TO,s['d']*.62); e=float(VAI((t-s['t1']+to)/to)); dx+=g[0]*e; dy+=g[1]*e; ro+=g[2]*e; zl+=g[4]*e
    if i:
        g=G[S[i-1]['sai']]; ti=min(TI,s['d']*.95); e=float(VEM((t-s['t0'])/ti)); e2=e**1.7; dx-=g[0]*e2; dy-=g[1]*e2; ro-=g[3]*e; zl+=g[5]*e+.42*max(abs(g[0]),abs(g[1]))*e**.8*(1-e)*2
    b=0
    for kk in [0,.5]+[q/2 for q in range(2,32)]:  # solavanco na batida que cai no meio do plano
        x=t-k(kk)
        if -.05<x<.45 and s['t0']>14 and s['n'] not in('olho','raio','decola','terra','radar','porta') and k(kk)-s['t0']>.3 and s['t1']-k(kk)>.3: b+=(.17 if kk%1 else .22)*float(sm((x+.05)/.06))*np.exp(-max(0,x)/.085)
    for q in range(13):                          # parte calma: a camera respira de leve no bumbo
        x=t-(.68+.9165*q-A)
        if 0<=x+.03<.6 and s['t0']<14: v=float(sm((x+.03)/.07))*np.exp(-max(0,x)/.19); b+=.075*v; ro+=(1.5 if q%2 else -1.5)*v
    return dx,dy,ro+b*16*(1 if s['i']%2 else -1)*(s['t0']>14),zl+b
def matriz(s,t):
    cx,cy,z,ro=cam(s,t); th=np.deg2rad(ro); c,q=abs(np.cos(th)),abs(np.sin(th)); m=540*(c+q)
    larg=faixa(s)[1]-s['x0']
    z=max(z,m/536,m/(larg/2-4)); h=m/z; cy=np.clip(cy,h+2,1078-h); cx=np.clip(cx,s['x0']+h+2,s['x0']+larg-2-h)
    co,si=np.cos(th)*z,np.sin(th)*z
    M=np.array([[co,-si,540-co*cx+si*cy],[si,co,540-si*cx-co*cy]])
    dx,dy,r2,zl=gesto(s,t); px,py=(690,540) if s['sai']=='palma' and t>s['t1']-.3 else (720,620) if s['sai']=='recorte' and t>s['t1']-.3 else (None,None)
    fx,fy=540,540
    if px: p=M@[px,py,1]; w=float(sm((t-s['t1']+.3)/.25)); fx,fy=540+(p[0]-540)*w,540+(p[1]-540)*w
    a=np.deg2rad(r2); e=np.exp(zl); C,Q=np.cos(a)*e,np.sin(a)*e
    N_=np.array([[C,-Q,540-C*fx+Q*fy+dx*1080],[Q,C,540-Q*fx-C*fy+dy*1080],[0,0,1]]); return (N_@np.vstack([M,[0,0,1]]))[:2]
def warp(im,s,M,fl=cv2.INTER_CUBIC,bd=cv2.BORDER_REFLECT_101):
    M=M.copy(); M[:,2]+=M[:,:2]@[s['x0'],0]; M[:,2]*=R
    return cv2.warpAffine(im,M,(W,W),flags=fl,borderMode=bd)
OBT=1.25                                        # obturador aberto: borrao comprido como o da referencia
def _subs(s,t):
    a,b=matriz(s,t-OBT/2/FPS),matriz(s,t+OBT/2/FPS); q=np.array([[0,0,1],[1080,0,1],[0,1080,1],[1080,1080,1],[540,540,1]]).T
    inv=cv2.invertAffineTransform(a); p=inv@q; d=np.abs(b@np.vstack([p,np.ones(5)])-q[:2]).max()
    return int(np.clip(np.ceil(d*R/4),1,64))
def plano(s,t,mate=False):
    im=src(s,t,mate); n=_subs(s,t); bd=cv2.BORDER_CONSTANT if mate else cv2.BORDER_REFLECT_101
    if n==1: return f32(warp(im,s,matriz(s,t),bd=bd))
    o=0
    for j in range(n): o=o+f32(warp(im,s,matriz(s,t+((j+.5)/n-.5)*OBT/FPS),cv2.INTER_LINEAR,bd))
    return o/n
# ---------- cor ----------
def _s(x,c): return x+c*(x-.5)*(1-np.clip(abs(2*x-1),0,1))*1.0
COR={
'fala':(.028,.86,.84,.50,.74,(.008,0,0),(.96,1.0,1.0)),
'nuvem':(.05,.78,1.02,.75,.80,(.020,.004,-.008),(1.05,1.0,.96)), # ponto preto, branco, gama, contraste, saturacao, sombra(bgr), luz(bgr)
'brasa':(.028,.72,.82,.50,.80,(.004,-.002,.004),(.88,.98,1.04)),
'ouro': (.030,.90,.96,.50,.86,(.004,-.002,.002),(.90,1.0,1.05)),
'ouro2':(.06,.95,1.12,.60,.75,(-.01,-.005,.01),(.70,.98,1.16)),
'aco':  (.16,1.0,1.28,.75,.80,(.020,.004,-.010),(1.08,1.0,.93)),
'gelo': (.03,.72,.95,.55,.55,(.02,.008,-.01),(1.20,1.06,.84)),
'roxo': (.05,.92,1.02,.55,.90,(.030,-.008,.010),(1.10,.90,1.02)),
'verm': (.06,.90,1.10,.60,1.10,(-.008,-.010,.012),(.86,.92,1.12)),
'poeira':(.05,.84,1.02,.55,.90,(.012,0,.004),(.96,.98,1.06)),
'silh': (.10,1.0,1.30,.80,.95,(-.01,-.006,.012),(.62,.90,1.18)),
'noite':(.012,.66,.96,.45,1.0,(.018,0,-.004),(1.12,1.0,.95)),
'terra':(.02,.95,1.05,.60,1.0,(.018,0,-.004),(1.06,1.0,.96)),
'verde':(.05,.82,1.05,.55,1.0,(.004,.012,-.01),(.80,1.15,.75)),
'azul': (.045,.93,1.0,.55,.95,(.022,.002,-.008),(1.06,1.0,.98)),
}
def cor(o,n):
    bp,wp,ga,c,sa,so,lu=COR[n]; x=np.clip((o/255-bp)/(wp-bp),0,1.15)**ga; x=_s(x,c)
    l=(x@LUM)[...,None]; x=l+(x-l)*sa; lc=np.clip(l,0,1); x=x*(1+(f32(lu)-1)*lc**.7)+f32(so)*(1-lc)**2
    return np.clip(x,0,1.3).astype(f32)*255
yy,xx=np.mgrid[0:W,0:W].astype(f32); _c=(W-1)/2; rx,ry=xx-_c,yy-_c; rr=np.hypot(rx,ry)/_c
VIN=(1-.30*np.clip((rr-.55)/.85,0,1)**1.6)[...,None].astype(f32)
def arco(o,amt):                               # borrao radial com arco-iris, o meio fica nitido
    if amt<.02: return o
    N_=12; O=np.zeros_like(o); T=np.zeros(3)
    for j in range(N_):
        u=j/(N_-1); w=np.array([np.exp(-((u-.85)/.3)**2),np.exp(-((u-.5)/.28)**2),np.exp(-((u-.12)/.28)**2)]); q=1/(1+.16*amt*u*np.minimum(rr,1.3)**2)
        O+=cv2.remap(o,f32(rx*q+_c),f32(ry*q+_c),1,borderMode=cv2.BORDER_REPLICATE)*w.astype(f32); T+=w
    e=(np.clip((rr-.28)/.5,0,1)*min(1,amt*1.5)*.85)[...,None]; return o*(1-e)+O/T.astype(f32)*e
def brilho(o,a=.22,t=165):
    q=cv2.resize(o,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA); l=np.clip((q@LUM-t)/90,0,1)[...,None]*q
    g=cv2.GaussianBlur(l,(0,0),9*R)*.6+cv2.GaussianBlur(l,(0,0),26*R)*.7; return o+cv2.resize(g,(W,W))*a
# ---------- letras ----------
SA=f'{B}/fo/Saira%5Bwdth,wght%5D.ttf'; SE='/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
def fonte_tt(p,sz,ax=None):
    f=ImageFont.truetype(p,sz)
    if ax: f.set_variation_by_axes(ax)
    return f
@functools.lru_cache(40)
def arcotexto(txt,cx,cy,raio,ang,sz,esp):      # texto em arco (centro/raio/angulo do meio, graus, 0=direita, -90=cima)
    w=W; c=Image.new('L',(w,w)); f=fonte_tt(SE,int(sz*R)); ad=[f.getlength(ch)+esp*R for ch in txt]; tot=sum(ad); r=raio*R
    sg=-1 if ang>0 else 1; a=np.deg2rad(ang)-sg*tot/2/r         # arco de baixo: letra em pe, lendo da esquerda
    for ch,d in zip(txt,ad):
        m=a+sg*d/2/r; g=Image.new('L',(int(sz*R*2.4),)*2); ImageDraw.Draw(g).text((g.width/2,g.width/2),ch,font=f,fill=255,anchor='ms')
        g=g.rotate(-np.rad2deg(m)-90*sg,resample=Image.BICUBIC); c.paste(255,(int(round(cx*R+r*np.cos(m)-g.width/2)),int(round(cy*R+r*np.sin(m)-g.width/2))),g); a+=sg*d/r
    return f32(c)/255
def aceso(o,m,corl,forca,occ=None):            # letra acesa: miolo claro + halo colorido, atras da mascara occ
    if forca<=.01: return o
    h=cv2.GaussianBlur(m,(0,0),5*R)*.75+cv2.GaussianBlur(m,(0,0),16*R)*1.1+cv2.GaussianBlur(m,(0,0),44*R)*1.1
    k=1 if occ is None else (1-occ); c=f32(corl)
    o=o*(1-(np.clip(cv2.GaussianBlur(m,(0,0),22*R)*1.3,0,.42)*k*min(1,forca))[...,None])   # escurece um tico atras pra letra ler
    o=o+(h*k*forca)[...,None]*c*.55; a=(m*k*min(1,forca))[...,None]; return o*(1-a)+(c*.25+f32([255,255,255])*.80)*a
@functools.lru_cache(4)
def gigante(txt='KAL-EL',alvo=1010,alt=560):
    f=fonte_tt(SA,400,[900,50]); b=f.getbbox(txt); im=Image.new('L',(b[2]-b[0]+20,b[3]-b[1]+20)); ImageDraw.Draw(im).text((10-b[0],10-b[1]),txt,font=f,fill=255)
    return cv2.resize(f32(im)/255,(int(alvo*R),int(alt*R)),interpolation=cv2.INTER_AREA)
@functools.lru_cache(1)
def ruido():
    g=np.random.default_rng(5); n=sum(cv2.resize(g.random((q,q)).astype(f32),(W,W),interpolation=cv2.INTER_CUBIC)*p for q,p in((9,.4),(36,.35),(140,.25))); return (n-n.min())/(n.max()-n.min())
def L_dor(o,t):
    a=sm((t-1.2)/.5); e=sm((t-2.5)/.9)
    if a<=0 or e>=1: return o
    m=arcotexto('C L A R K   K E N T',540,-400,1400,90,58,2)
    return aceso(o,m*np.clip((ruido()-e*1.1+.08)/.08,0,1),(150,200,255),a*(1-.25*e)*(.93+.07*np.sin(t*9)))
def L_fala(o,t,s):
    if t<12.45: return o
    occ=np.clip((f32(plano(s,t,True))/255-.12)/.76,0,1); e=float(sm((t-12.45)/.55)); bg=cv2.GaussianBlur(o,(0,0),3*R)
    o=o*occ[...,None]+(1-occ)[...,None]*(o*(1-e)+e*(np.minimum(bg,235)*f32([.30,.19,.15])))     # o mundo escurece, so ele fica
    M=matriz(s,t); fx=PC([610,630,655,680],[700,668,742,770])(np.clip(fonte(s,t),610,680)); cx,cy=(M@[fx,470,1])
    cx,cy=round(float(cx)/3)*3,round(float(cy)/3)*3
    for txt,ti,r,ang,sz,c in FALA:
        x=t-ti
        if x<0: continue
        o=aceso(o,arcotexto(txt,cx,cy,r,ang,sz,3),c,(1+1.1*np.exp(-x/.10))*sm(x/.05+.35)*(1-sm((t-13.06)/.09) if txt=='I AM' else 1),occ)
    return o
FALA=[('I AM',12.90,440,-44,80,(120,200,255)),('KAL-EL',13.14,440,-42,98,(60,60,255)),('OF KRYPTON',13.56,545,-30,56,(255,190,120))]
def L_voo(o,t,s):
    x=t-s['t0']; g=gigante(); e=1+.16*2**(-10*x/.30)+.05*x; h,w=int(g.shape[0]*e),int(g.shape[1]*e); g=cv2.resize(g,(w,h)); cy=int((330+26*x)*R)
    m=np.zeros((W,W),f32); X,Y=(W-w)//2,cy-h//2; a0,b0=max(0,X),max(0,Y); a1,b1=min(W,X+w),min(W,Y+h); m[b0:b1,a0:a1]=g[b0-Y:b1-Y,a0-X:a1-X]
    _,_,ro,zl=gesto(s,t); e0=gesto(s,s['t0']+s['d']*.5)[3]
    if s['t1']-t<.45: m=cv2.warpAffine(m,cv2.getRotationMatrix2D((_c,_c),-ro,float(np.exp(max(0,zl-e0)))),(W,W))
    occ=f32(plano(s,t,True))/255; occ=np.clip((occ-.25)/.5,0,1); k=(1-occ); hh=cv2.GaussianBlur(m,(0,0),12*R)*.6+cv2.GaussianBlur(m,(0,0),46*R)*.8
    o=o*(1-.55*(hh*k)[...,None].clip(0,1))+(hh*k)[...,None]*f32([18,10,190])*(.8+1.4*np.exp(-x/.12))
    br=(.80+.45*np.exp(-((xx/W+.35*yy/W-(-.3+1.9*x))/.16)**2)+1.2*np.exp(-x/.07))*(1.12-.45*yy/(700*R)).clip(.6,1.2)   # faixa de luz correndo
    c=f32([26,14,232])[None,None]*br[...,None]+(np.clip(br-1.05,0,2)*150)[...,None]; a=(m*k)[...,None]; return o*(1-a)+c*a
def L_nome(t,s):
    x=t-s['t0']; o=(np.exp(-(rr/(.035+.25*min(1,x/.16)))**2)*max(0,1-x/.24)**1.5)[...,None]*f32([120,150,255])*1.3
    g=gigante('KAL-EL',300,112); m=np.zeros((W,W),f32); h,w=g.shape; y=int(540*R-h/2); X=(W-w)//2; m[y:y+h,X:X+w]=g
    a=sm((x-.16)/.10)*(1-sm((x-1.30)/.30)); pis=1-.75*(abs(x-.30)<.018)-.5*(abs(x-.36)<.012); var=.42+1.1*np.exp(-((xx/W-(.25+.62*(x-.16)))/.07)**2)+.9*np.exp(-max(0,x-.2)/.12)
    hh=cv2.GaussianBlur(m,(0,0),7*R)*.6+cv2.GaussianBlur(m,(0,0),34*R)*1.0
    o=o+((hh*var)[...,None]*f32([30,18,215])*.8+(m*var)[...,None]*f32([70,55,255])+(m*np.clip(var-.9,0,1))[...,None]*f32([200,190,60]))*a*pis
    return o
def _desl(o,dx,dy): return cv2.warpAffine(f32(o),f32([[1,0,dx],[0,1,dy]]),(W,W),flags=1,borderMode=cv2.BORDER_CONSTANT)
# ---------- montagem ----------
VARRE=('varreE','Dt','Et','Dt2')
def onda(o,s,t):                               # a imagem ondula enquanto corre
    i=s['i']; v=0
    if s['sai'] in VARRE: v=max(v,float(VAI((t-s['t1']+TO)/TO)))
    if i and S[i-1]['sai'] in VARRE: v=max(v,float(VEM((t-s['t0'])/TI)))
    if v<.03: return o
    h=(S[i-1]['sai'] if t-s['t0']<s['t1']-t and i else s['sai']); am=(46 if h[0]=='v' else 20)*R*v
    if 0: return cv2.remap(o,f32(xx+am*np.sin(yy/W*7+t*20)),yy,1,borderMode=cv2.BORDER_REFLECT_101)
    return cv2.remap(o,xx,f32(yy+am*np.sin(xx/W*7+t*20)),1,borderMode=cv2.BORDER_REFLECT_101)
def risco(o,t,s):                              # fio de luz que contorna o Clark por tras
    x=(t-s['t0']-.10)/.62
    if not 0<x<1.25: return o
    M=matriz(s,t); c=M@[815,520,1]; n=90; a=np.linspace(0,1,n); cab=float(sm(x/.85)); rabo=float(sm((x-.35)/.85)); m=np.zeros((W,W),np.uint8)
    for j in range(n-1):
        if rabo<=a[j]<cab:
            q=[(int((c[0]+430*np.cos(-2.6+5.9*v)*(1+.12*v))*R*16),int((c[1]+40+250*np.sin(-2.6+5.9*v)-160*v)*R*16)) for v in(a[j],a[j+1])]; cv2.line(m,q[0],q[1],int(255*min(1,(a[j]-rabo)*6+.15)),max(1,int(7*R)),cv2.LINE_AA,4)
    m=f32(m)/255; oc=1-np.clip((f32(plano(s,t,True))/255-.2)/.5,0,1)
    h=(cv2.GaussianBlur(m,(0,0),6*R)*1.2+cv2.GaussianBlur(m,(0,0),26*R)*1.6)*oc; return o+h[...,None]*f32([255,95,30])*.9+(m*oc)[...,None]*f32([255,235,220])
def tela(s,t):
    if s['n']=='nome': return L_nome(max(t,s['t0']),s)
    o=onda(cor(plano(s,t),s['cor']),s,t)
    if s['n']=='dor': o=L_dor(o,t)
    if s['n']=='fala': o=L_fala(o,t,s)
    if s['n']=='voo': o=L_voo(o,t,s)
    if s['n']=='espaco': o=risco(o,t,s)
    return o
def derrete(a,b,t,tc):
    x=(t-(tc-.34))/.50; A_,B_=tela(a,min(t,a['t1'])),tela(b,max(t,tc)); l=cv2.GaussianBlur(A_@LUM,(0,0),5*R)/255; am=sm(x)**1.5; r=ruido()
    d=am*(90+380*l+150*(r-.5))*R; wob=am*70*R*(cv2.GaussianBlur(r,(0,0),6*R)-.5)
    Q=cv2.remap(A_,f32(xx+wob),f32(yy-d),1,borderMode=cv2.BORDER_REFLECT_101); lq=cv2.GaussianBlur(Q@LUM,(0,0),3*R)/255
    lim=.30*np.clip(cv2.GaussianBlur(l,(0,0),34*R)*1.5,0,1)+.50*yy/W+.45*(cv2.GaussianBlur(r,(0,0),30*R)-.3); c=np.clip((x*1.25-.12-lim)/.16,0,1); bd=np.exp(-((x*1.25-.12-lim)/.05)**2)*sm(x*5)*sm((1-x)*5)
    return Q*(1-c[...,None])+B_*c[...,None]+bd[...,None]*f32([40,110,230])*.55
def anel(o,t,tc,px=.5,py=.5):                  # ponto de luz vira anel, estoura no branco e a cena nova abre em iris
    x=(t-tc+.27)/.27; r=np.hypot(xx/W-px,yy/W-py)*2
    if x<1:
        ra=.03+1.5*max(0,x)**2.3; di=ra*.86*float(sm((x-.30)/.45)); la=.028+.05*x
        m=np.exp(-((r-ra)/la)**2)+np.clip((di-r)/.05+.5,0,1); h=np.exp(-np.maximum(0,r-ra)/(.10+.25*x))*.55
        m=np.clip(m+h*(r>ra)+.25*(r<ra)*sm(x*2),0,1)*sm(x/.12)+sm((x-.86)/.14); return o*(1-np.clip(m,0,1)[...,None])+250*np.clip(m,0,1)[...,None]
    y=(t-tc)/.30; ra=1.75*float(sm(y*.92+.06)); fora=np.clip((r-ra)/.035+.5,0,1)*(1-.25*sm(y*1.5)); rim=np.exp(-((r-ra+.05)/.045)**2)*(1-sm(y-.25))+.5*np.exp(-np.maximum(0,ra-r)/.14)*(1-sm(y))
    m=np.clip(fora+rim,0,1)[...,None]; return o*(1-m)+250*m
def cilindro(a,b,t,tc):                         # a cena enrola num tubo que gira no escuro e desenrola na outra
    D=.34; x=(t-tc)/D; e=1-abs(x); q=float(sm(e*1.15)); o=0
    for j in range(5):
        tt=t+((j+.5)/5-.5)*1.2/FPS; xj=(tt-tc)/D; la=1-.62*q; gi=float(s5((xj+1)/2)); vis=tela_c(a,min(t,tc-1e-4)) if xj<0 else tela_c(b,max(t,tc))
        u=(xx-_c)/(_c*la); d=np.clip(np.abs(u),0,1); ang=np.arcsin(np.clip(u,-1,1))/(np.pi/2); ux=u*(1-q)+ang*q; de=(gi-(0 if xj<0 else 1))*2.1
        al=1-.20*q*(1-np.sqrt(1-d**2))-.16*q; mx=f32(_c+(ux+de*q*1.0)*_c); my=f32(_c+(yy-_c)/al); w=cv2.remap(vis,mx,my,1,borderMode=cv2.BORDER_REFLECT_101)
        som=(1-q)+q*np.sqrt(np.clip(1-d**2,0,1))**.7; f=(np.abs(u)<1)*np.clip((_c*al-np.abs(yy-_c))/(6*R)+.5,0,1); bor=np.exp(-((_c*al-np.abs(yy-_c))/(7*R))**2)*(np.abs(u)<1)*q
        o=o+w*(som*f)[...,None]+bor[...,None]*f32([30,20,230])*.9
    return o/5
_tc={}
def tela_c(s,t):
    c=(s['n'],round(t,5))
    if c not in _tc: _tc.clear(); _tc[c]=tela(s,t)
    return _tc[c]
def blocos(o,o2,t,tc):                         # quebra em blocos com barras claras
    x=1-abs(t-tc)/.15
    if x<=0: return o
    g=np.random.default_rng(int(t*FPS/2)); o=o.copy()
    for _ in range(int(7+34*x)):
        h=int(g.integers(14,120)*R); w=int(g.integers(160,1080)*R); y=int(g.integers(0,W-h)); X=int(g.integers(-100*R,W-80*R)); X0,X1=max(0,X),min(W,X+w); d=int(g.normal(0,190)*R*x); f=o2 if g.random()<.45*x else o
        q=np.clip(np.arange(X0,X1)+d,0,W-1); v=f[y:y+h][:,q]
        if g.random()<.16: v=v*.2+235
        elif g.random()<.3: v=np.repeat(v[:,:1],X1-X0,1)
        o[y:y+h,X0:X1]=v
    k_=int(12*R*x)+1; o[...,0]=np.roll(o[...,0],k_,1); o[...,2]=np.roll(o[...,2],-k_,1); return o
# tarja do Marcin, medida: so no chicote lateral; 1 3 5 8 10 12 14 15% ate o corte, 14 12 9 6 4 1 depois
TAC=[(k(2),.15,1.7),(k(10),.15,1.7)]; TAP=PC([-.45,-.35,-.25,-.15,-.05,0,.06,.16,.26,.36,.45],[0,.10,.34,.66,.93,1,.97,.74,.36,.07,0])
TAR=[(I0+.3,12.3,.085,-1.6,1.6)]                  # a da fala, que ele aprovou
def _faixa(o,al,an,v,c):
    d1=yy-(al+an*(xx-_c)); d2=(W-al+an*(xx-_c)*.8)-yy; d=np.minimum(d1,d2); m=np.clip(d/(2.5*R)+.5,0,1); bo=np.exp(-(d/(3*R))**2)+.35*np.exp(-np.abs(d)/(12*R))
    return o*m[...,None]+(bo*min(1,v*2))[...,None]*c
def tarjas(o,t):
    for c,h,i in TAC:
        if abs(t-c)<.45: v=float(TAP(t-c)); o=_faixa(o,(h*v-(1-min(1,v*6))*.03)*W,np.tan(np.deg2rad(i*np.cos((t-c)/.45*np.pi/2)**1+i*(t-c)*-2)),v,f32([35,15,215]))
    for a,b,h,i0,i1 in TAR:
        if a<t<b+.3:
            v=float(sm((t-a)/.34)*(1-sm((t-b)/.30))); p=(t-a)/(b-a); an=np.tan(np.deg2rad(i0+(i1-i0)*float(sm(p)))); al=(h*v-(1-v)*.05)*W
            d1=yy-(al+an*(xx-_c)); d2=(W-al+an*(xx-_c)*.8)-yy; d=np.minimum(d1,d2); m=np.clip(d/(2.5*R)+.5,0,1); bo=np.exp(-(d/(4*R))**2)+.45*np.exp(-np.abs(d)/(15*R)); o=o*m[...,None]+(bo*v)[...,None]*(f32([60,110,190])*.35)
    return o
PULSO={}
def quadro(n):
    t=n/FPS; s=qual(t); i=s['i']
    if i>=3: import ref5; return ref5.quadro(n,t,s)
    prox=S[i+1] if i+1<len(S) else None; ant=S[i-1] if i else None; o=None; sai=s['sai']; ent=ant['sai'] if ant else ''
    dt0=t-s['t0']; dt1=s['t1']-t
    if sai=='derrete' and dt1<.34: o=derrete(s,prox,t,s['t1'])
    elif ent=='derrete' and dt0<.16: o=derrete(ant,s,t,s['t0'])
    elif sai=='cilindro' and dt1<.34: o=cilindro(s,prox,t,s['t1'])
    elif ent=='cilindro' and dt0<.34: o=cilindro(ant,s,t,s['t0'])
    if o is None: o=tela(s,t)
    if s['n']!='nome':
        am=0; ex=0
        for kk in list(range(16))+[15.25]:
            f=FORTE.get(kk,.34); x=t-k(kk)
            if x>=-1e-6: am+=f*np.exp(-x/.12); ex+=(.62+.25*f)*np.exp(-x/.10)
            elif x>-.10: ex+=.30*(1+x/.10)**2; am+=.22*(1+x/.10)**2
        for q,(f,sg) in SEG.items():
            x=t-q
            if 0<=x<.5: am+=.45*f*np.exp(-x/.09); ex+=.42*f*np.exp(-x/.08)
        if s['n'] in PULSO:                       # luz que pulsa dentro do plano
            f=np.cos((t-k(0))/.2291*2*np.pi)*.5+.5; w=PULSO[s['n']]*float(sm((dt0-.12)/.15)*sm((dt1-.05)/.12)); o=o*(1+w*(-.42+.62*f**1.4))
        if sai=='recorte' and dt1<.62:            # a silhueta da mae vira janela para o ceu do filho e a camera entra nela
            x=float(1-dt1/.62); l=cv2.GaussianBlur(np.clip(tela(s,t)@LUM,0,255),(0,0),2.5*R); m=np.clip((78-l)/34,0,1)*sm(x/.38); m=np.maximum(m,sm((x-.82)/.17))
            tb=prox['t0']+1e-4; f=cor(plano(prox,tb),prox['cor'])*(.58+.30*sm((x-.6)/.4)); bo=np.clip(cv2.GaussianBlur(f32(m),(0,0),9*R)*(1-m)*2.2,0,1)*(1-x*.6)
            o=o*(1-m[...,None])+f*m[...,None]+bo[...,None]*f32([255,190,120])*.7
        if s['t0']>14: o=arco(o,am)
        if s['t0']>14: cl=float((np.minimum(o[::8,::8],255)@LUM).mean())/255; ex*=float(np.clip(1.35-1.5*cl,.28,1))   # cena clara leva menos clarao
        for z in range(13):
            x=t-(.68+.9165*z-A)
            if 0<=x<.6: ex+=.13*np.exp(-x/.12)
        if sai=='luz': ex+=1.7*np.clip((.12-dt1)/.12,0,1)**2
        if ent=='luz': ex+=1.7*np.exp(-dt0/.05)
        if ent=='recorte': ex+=.35*np.exp(-dt0/.08)
        o=o*(1+ex); o=brilho(o,.20+.5*min(1,ex))
        if sai=='vermelho' and dt1<.46:           # lavagem vermelha ate fechar
            x=float(1-dt1/.46); l=np.clip(o@LUM,0,255)/255; v=f32([24,8,238])*(.15+1.15*l[...,None])+f32([10,2,120])*x; w=min(1,x*1.5); o=o*(1-w)+v*w; o=o*(1-x**4)+f32([12,4,232])*x**4
        if sai=='anel' and dt1<.27: o=anel(o,t,s['t1'],.47,.49)
        if ent=='anel' and dt0<.32: o=anel(o,t,s['t0'],.5,.47)
        if ent=='vermelho' and dt0<.32: o=anel(o,t,s['t0'],.5,.55)
        if sai=='partida' or ent=='partida':
            x=t-(s['t1'] if sai=='partida' and dt1<.2 else s['t0'] if ent=='partida' else 9e9); ln=yy-(_c+(xx-_c)*.10)
            if -.05<=x<0:                          # a cena nova entra primeiro na metade de cima, em negativo claro
                b_=tela(prox,prox['t0']); g_=(255-np.clip(b_,0,255))@LUM; o=np.where((ln<0)[...,None],g_[...,None]*f32([1.15,.95,.85]) if x<-.0251 else b_*1.25,o)
            elif 0<=x<.034: o=np.where((ln>0)[...,None],tela(ant,ant['t1']-1e-4)*1.15,o)   # a metade de baixo troca dois quadros depois
            if abs(x)<.05: o=o+np.exp(-(ln/(3*R))**2)[...,None]*f32([40,30,240])
        if sai=='blocos' and dt1<.15: o=blocos(o,tela(prox,s['t1']),t,s['t1'])
        if ent=='blocos' and dt0<.15: o=blocos(o,tela(ant,s['t0']-1e-4),t,s['t0'])
        if s['n']=='cristal' and abs(t-k(15.25)-.008)<.018: l=255-np.clip(o@LUM,0,255); o=l[...,None]*f32([1.1,.6,.35])
        if s['n']=='dor': o=o*sm(t/.68+.02)
        o=tarjas(o,t)
        if sai=='apaga' and dt1<.20:              # fecha em lente ate virar um ponto de luz
            x=1-dt1/.20; ra=1.55*(1-x)**1.3+.02; z=1+.9*x; q=1+.35*x*np.minimum(rr,1)**2; o=cv2.remap(f32(o),f32(rx*q*(1+.7*x)+_c),f32(ry*q*(1+.7*x)+_c),1,borderMode=cv2.BORDER_REPLICATE); o=o*np.clip((ra-rr)/.10+.5,0,1)[...,None]*(1+1.3*x**2)
        o=o*VIN
    l=(np.clip(o,0,255)@LUM)[...,None]/255
    o=o+np.random.default_rng(n).normal(0,2.2,(W,W,1)).astype(f32)*(.4+l*(1-l)*2)*(0 if s['n']=='nome' else 1)
    o=np.where(o>225,225+30*(1-np.exp(-(o-225)/30)),o)
    return np.clip(o+.5,0,255).astype(np.uint8)
