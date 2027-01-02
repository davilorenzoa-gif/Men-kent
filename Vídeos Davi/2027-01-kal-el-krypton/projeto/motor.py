# motor.py : monta cada quadro do edit (camera com obturador, passagens, cor, luz e letras)
import sys,os,cv2,numpy as np,functools
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from roteiro import *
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
DX={'giro+':.20,'giro-':.20,'mergulho':.19,'palma':.24}
DN={'giro+':.42,'giro-':.42}
ANG={('grua'):70,('olho'):115,('redemoinho'):95,('terra'):110,('radar'):150}
CH={'E':(-1,0),'D':(1,0),'C':(0,-1),'B':(0,1)}   # para onde a imagem corre
FORTE={0:1,2:.5,4:.75,6:.45,7:.3,8:.6,9:.45,11:.55,13:.9,15:.7}
def cam(s,t):
    u=(t-s['t0'])/s['d']; cx,cy,z=s['pc'](np.clip(u,0,1)); roll=0.
    if s['n']=='grua': roll=-3.5+8*float(sm(u*1.05))
    i=s['i']; ent=S[i-1]['sai'] if i else ''; sai=s['sai']
    if sai in DX:
        e=np.clip((t-(s['t1']-DX[sai]))/DX[sai],0,1)**3
        if sai in('mergulho','palma'): z=z*np.exp((1.5 if sai=='palma' else 1.0)*e)
        if sai=='palma': cx+=(690-cx)*min(1,2.2*e); cy+=(540-cy)*min(1,2.2*e)
        if sai[:4]=='giro': roll+=(1 if sai[4]=='+' else -1)*ANG[s['n']]*.46*e; z*=1+.10*e
    if t>=s['t0'] and i:
        x=(t-s['t0'])
        if ent[:4]=='giro': roll-=(1 if ent[4]=='+' else -1)*ANG[S[i-1]['n']]*.54*2**(-9*x/DN[ent])*(1 if x<DN[ent]*1.6 else 0)
        elif ent in('mergulho','palma'): z*=1+.10*(1-2**(-10*x/.34))
        elif ent in('corte','luz','negativo','fatias','corpo'): z*=1+.14*2**(-10*x/.30)
    for kk,a in FORTE.items():                # leve empurrao nas batidas que caem no meio do plano
        x=t-(K[kk]-A)
        if 0<=x<.5 and abs(K[kk]-A-s['t0'])>.05 and s['t0']>14: z*=1+.055*a*np.exp(-x/.09)*min(1,x/.017+.4)
    return cx,cy,z,roll
def matriz(s,t):
    cx,cy,z,ro=cam(s,t); th=np.deg2rad(ro); c,q=abs(np.cos(th)),abs(np.sin(th)); m=540*(c+q)
    larg=faixa(s)[1]-s['x0']
    z=max(z,m/536,m/(larg/2-4)); h=m/z; cy=np.clip(cy,h+2,1078-h); cx=np.clip(cx,s['x0']+h+2,s['x0']+larg-2-h)
    k=z; co,si=np.cos(th)*k,np.sin(th)*k
    # fonte(px da fonte)->saida(px 1080)
    M=np.array([[co,-si,540-co*cx+si*cy],[si,co,540-si*cx-co*cy]])
    return M
def warp(im,s,M,fl=cv2.INTER_CUBIC):
    M=M.copy(); M[:,2]+=M[:,:2]@[s['x0'],0]; M=M.copy(); M[:,2]*=R   # escala uniforme R
    return cv2.warpAffine(im,M,(W,W),flags=fl,borderMode=cv2.BORDER_REPLICATE)
def _subs(s,t):
    a,b=matriz(s,t-.45/FPS),matriz(s,t+.45/FPS); q=np.array([[0,0,1],[1080,0,1],[0,1080,1],[1080,1080,1],[540,540,1]]).T
    inv=cv2.invertAffineTransform(a); p=inv@q; d=np.abs(b@np.vstack([p,np.ones(5)])-q[:2]).max()
    return int(np.clip(np.ceil(d*R/5),1,16))
def plano(s,t,mate=False):
    im=src(s,t,mate); n=_subs(s,t)
    if n==1: return f32(warp(im,s,matriz(s,t)))
    o=0
    for j in range(n): o=o+f32(warp(im,s,matriz(s,t+((j+.5)/n-.5)*.9/FPS),cv2.INTER_LINEAR))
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
    occ=f32(plano(s,t,True))/255; occ=np.clip((occ-.25)/.5,0,1); k=(1-occ); hh=cv2.GaussianBlur(m,(0,0),12*R)*.6+cv2.GaussianBlur(m,(0,0),46*R)*.8
    o=o*(1-.55*(hh*k)[...,None].clip(0,1))+(hh*k)[...,None]*f32([18,10,190])*(.8+1.4*np.exp(-x/.12))
    br=(.80+.45*np.exp(-((xx/W+.35*yy/W-(-.3+1.9*x))/.16)**2)+1.2*np.exp(-x/.07))*(1.12-.45*yy/(700*R)).clip(.6,1.2)   # faixa de luz correndo
    c=f32([26,14,232])[None,None]*br[...,None]+(np.clip(br-1.05,0,2)*150)[...,None]; a=(m*k)[...,None]; return o*(1-a)+c*a
def L_nome(t,s):
    x=t-s['t0']; f=plano(S[s['i']-1],s['t0']-.001); o=cor(f,'brasa')*max(0,1-x/.30)**2*.8
    g=gigante('KAL-EL',300,112); m=np.zeros((W,W),f32); h,w=g.shape; y=int(540*R-h/2); X=(W-w)//2; m[y:y+h,X:X+w]=g
    a=sm((x-.16)/.10)*(1-sm((x-1.30)/.30)); pis=1-.75*(abs(x-.30)<.018)-.5*(abs(x-.36)<.012); var=.42+1.1*np.exp(-((xx/W-(.25+.62*(x-.16)))/.07)**2)+.9*np.exp(-max(0,x-.2)/.12)
    hh=cv2.GaussianBlur(m,(0,0),7*R)*.6+cv2.GaussianBlur(m,(0,0),34*R)*1.0
    o=o+((hh*var)[...,None]*f32([30,18,215])*.8+(m*var)[...,None]*f32([70,55,255])+(m*np.clip(var-.9,0,1))[...,None]*f32([200,190,60]))*a*pis
    return o
# ---------- montagem ----------
def tela(s,t):
    if s['n']=='nome': return L_nome(max(t,s['t0']),s)
    o=cor(plano(s,t),s['cor'])
    if s['n']=='dor': o=L_dor(o,t)
    if s['n']=='fala': o=L_fala(o,t,s)
    if s['n']=='voo': o=L_voo(o,t,s)
    return o
def _desl(o,dx,dy):
    M=f32([[1,0,dx],[0,1,dy]]); return cv2.warpAffine(o,M,(W,W),flags=1,borderMode=cv2.BORDER_CONSTANT)
def chicote(a,b,t,tc,d):                       # as duas cenas numa faixa so
    D=.13; v=CH[d]; p=lambda q:float(s5((q-tc+D)/(2*D))); A_,B_=tela(a,t),tela(b,t); o=0; n=14
    for j in range(n):
        q=p(t+((j+.5)/n-.5)*1.0/FPS)*W; o=o+_desl(A_,v[0]*q,v[1]*q)+_desl(B_,v[0]*(q-W),v[1]*(q-W))
    return o/n
def derrete(a,b,t,tc):                         # a cena escorre pela propria luz e a outra nasce por baixo
    x=(t-(tc-.30))/.42; A_,B_=tela(a,t),tela(b,max(t,tc)); l=cv2.GaussianBlur(A_@LUM,(0,0),5*R)/255; am=sm(x)**1.5; r=ruido()
    d=am*(70+330*l+150*(r-.5))*R; wob=am*60*R*(cv2.GaussianBlur(r,(0,0),6*R)-.5)
    Q=cv2.remap(A_,f32(xx+wob),f32(yy-d),1,borderMode=cv2.BORDER_REPLICATE); lq=cv2.GaussianBlur(Q@LUM,(0,0),3*R)/255
    lim=.30*np.clip(cv2.GaussianBlur(l,(0,0),34*R)*1.5,0,1)+.50*yy/W+.45*(cv2.GaussianBlur(r,(0,0),30*R)-.3); c=np.clip((x*1.25-.12-lim)/.16,0,1); bd=np.exp(-((x*1.25-.12-lim)/.05)**2)*sm(x*5)*sm((1-x)*5)
    return Q*(1-c[...,None])+B_*c[...,None]+bd[...,None]*f32([40,110,230])*.55
def fatias(o,t,tc):
    x=abs(t-tc); q=int(t*FPS); g=np.random.default_rng(q)
    if x>.075: return o
    o=o.copy(); y=0
    while y<W:
        h=int(g.integers(18,110)*R); d=int(g.normal(0,70)*R*(1-x/.09)); 
        for c,dd in((0,d+int(9*R)),(1,d),(2,d-int(9*R))): o[y:y+h,:,c]=np.roll(o[y:y+h,:,c],dd,1)
        y+=h
    return o
def quadro(n):
    t=n/FPS; s=qual(t); i=s['i']; prox=S[i+1] if i+1<len(S) else None; ant=S[i-1] if i else None; o=None
    if prox and s['sai'].startswith('chicote') and t>s['t1']-.13: o=chicote(s,prox,t,s['t1'],s['sai'][-1])
    elif ant and ant['sai'].startswith('chicote') and t<s['t0']+.13: o=chicote(ant,s,t,s['t0'],ant['sai'][-1])
    elif prox and s['sai']=='derrete' and t>s['t1']-.30: o=derrete(s,prox,t,s['t1'])
    elif ant and ant['sai']=='derrete' and t<s['t0']+.12: o=derrete(ant,s,t,s['t0'])
    if o is None: o=tela(s,t)
    if s['n']!='nome':
        am=0; ex=0
        for kk in range(0,16):
            f=FORTE.get(kk,.2); x=t-(K[kk]-A)
            if x>=-1e-6: am+=f*np.exp(-x/.11); ex+=(.28+.40*f)*np.exp(-x/.055)
        if s['t0']>14: o=arco(o,am)
        for z in range(13):                     # parte calma: so a luz respira no bumbo
            x=t-(.68+.9165*z-A)
            if 0<=x<.6: ex+=.13*np.exp(-x/.12)
        if i and ant['sai'] not in('derrete',) and 0<=t-s['t0']<.4 and s['t0']>14: ex=max(ex,.38*np.exp(-(t-s['t0'])/.05))
        if s['sai']=='luz': ex+=1.5*np.clip((t-(s['t1']-.085))/.085,0,1)**2
        if ant and ant['sai']=='luz': ex+=1.5*np.exp(-(t-s['t0'])/.04)
        o=o*(1+ex)
        if s['n']=='fala' and t>12.9: o=o*(1+.10*sm((t-12.9)/.3))
        if s['sai']=='apaga' and t>s['t1']-.05: o=o*1.15
        o=brilho(o,.20+.5*min(1,ex))
        if s['n']=='voo' and t-s['t0']<2.5/FPS: o=o*.25+f32([250,245,255])*([.95,.55,.2][min(2,int((t-s['t0'])*FPS+.01))])
        if s['sai']=='negativo' and t>s['t1']-.052:
            l=255-np.clip(o@LUM,0,255); l=np.clip((l-70)*1.55,0,255); o=l[...,None]*f32([.30,.10,1.1])
        if s['sai']=='fatias': o=fatias(o,t,s['t1'])
        if ant and ant['sai']=='fatias': o=fatias(o,t,s['t0'])
        if s['n'] in('porta','rosto') and abs(t-(K[13]-A)-.008)<.018: l=255-np.clip(o@LUM,0,255); o=l[...,None]*f32([1.1,.6,.35])
        if s['n']=='dor': o=o*sm(t/.68+.02)     # nasce do preto ate a 1a batida
        o=o*VIN
    l=(np.clip(o,0,255)@LUM)[...,None]/255
    o=o+np.random.default_rng(n).normal(0,2.2,(W,W,1)).astype(f32)*(.4+l*(1-l)*2)*(0 if s['n']=='nome' else 1)
    o=np.where(o>225,225+30*(1-np.exp(-(o-225)/30)),o)       # ombro: luz estoura sem recortar
    return np.clip(o+.5,0,255).astype(np.uint8)
