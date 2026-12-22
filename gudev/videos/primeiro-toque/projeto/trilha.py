# Trilha + efeitos de "O PRIMEIRO TOQUE". Composição original, 90 bpm, ré menor -> ré maior.
# As peças são a percussão: quanto maior a peça, mais grave e mais lento o golpe.
import numpy as np, sys
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000; DUR=976/24+1.4; N=int(SR*DUR); rng=np.random.default_rng(3)
S=lambda f:int(f/24*SR)
mus=np.zeros((N,2)); efx=np.zeros((N,2)); mrev=np.zeros((N,2)); erev=np.zeros((N,2))
def lp(x,f,o=2): return sosfilt(butter(o,min(f,SR*.45),fs=SR,output="sos"),x,axis=0)
def hp(x,f,o=2): return sosfilt(butter(o,f,btype="high",fs=SR,output="sos"),x,axis=0)
def bp(x,a,b): return sosfilt(butter(2,(a,b),btype="band",fs=SR,output="sos"),x,axis=0)
def T(s): return np.arange(int(s*SR))/SR
def poe(bus,x,f,g=1,pan=0,rev=0,rb=None):
    i=S(f); 
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    if i<0: x=x[-i:]; i=0
    m=min(len(x),N-i); 
    if m<=0: return
    bus[i:i+m]+=x[:m]*g
    if rev: (rb if rb is not None else (mrev if bus is mus else erev))[i:i+m]+=x[:m]*g*rev
mid=lambda n:440*2**((n-69)/12)
def env(n,a,r): 
    e=np.ones(n); a=min(int(a*SR),n//2); r=min(int(r*SR),n//2); e[:a]=np.sin(np.linspace(0,np.pi/2,a))**2; e[-r:]*=np.cos(np.linspace(0,np.pi/2,r))**2; return e
def varre(x,f0,f1,bl=1024):
    """passa-baixa com corte que se move (por blocos, estado contínuo)"""
    y=np.zeros_like(x); z=np.zeros(x.shape[1:]); z2=z.copy(); n=len(x)
    # 2 polos em cascata, vetorizado por bloco via lfilter com estado
    from scipy.signal import lfilter
    zi1=np.zeros((1,)+x.shape[1:]); zi2=zi1.copy()
    for i in range(0,n,bl):
        fc=f0*(f1/f0)**(i/n); a=np.exp(-2*np.pi*fc/SR); s,zi1=lfilter([1-a],[1,-a],x[i:i+bl],axis=0,zi=zi1); y[i:i+bl],zi2=lfilter([1-a],[1,-a],s,axis=0,zi=zi2)
    return y
def cordas(notas,dur,f0,f1,at=.4,rl=.6,vozes=7,det=.11):
    n=int(dur*SR); t=np.arange(n)/SR; o=np.zeros((n,2))
    for q in notas:
        for v in range(vozes):
            d=(v/(vozes-1)-.5)*2*det; vib=.0025*np.sin(2*np.pi*(4.7+.3*v)*t+v)*np.clip(t/1.2,0,1)
            ph=np.cumsum(mid(q+d)*(1+vib))/SR+rng.random(); saw=2*(ph%1)-1; p=(v/(vozes-1)-.5)*1.6
            o[:,0]+=saw*(1-p)*.5; o[:,1]+=saw*(1+p)*.5
    o=varre(o,f0,f1)/(len(notas)*vozes)**.5; return o*env(n,at,rl)[:,None]
def pluck(q,dur=1.4,br=6):
    t=T(dur); f=mid(q); x=sum(np.sin(2*np.pi*f*k*(1+.0004*k*k)*t+k)*np.exp(-t*(2.6+k*br*.55))/k**1.15 for k in range(1,9)); x+=bp(rng.normal(size=len(t)),1500,6000)*np.exp(-t*220)*.35
    return x*np.minimum(1,t*900)*.4
def peca(q,tam,dur=None):
    """choque de peça afinado: modos inarmônicos + estalo. tam 0 (miniatura) a 1 (prédio)"""
    dur=dur or .25+2.2*tam; t=T(dur); f=mid(q); dec=34*(1-tam)+5
    x=sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*dec*(1+.55*i)) for i,(r,a) in enumerate([(1,1),(2.32,.62),(4.25,.42),(6.63,.26),(9.4,.16)]))
    ck=hp(rng.normal(size=len(t)),900*(1-tam)+150)*np.exp(-t*(420-300*tam))*(.85-.2*tam)
    return np.tanh((x*.55+ck)*1.3)
def boom(f0=95,f1=34,dur=2.6,sujo=1.6,rit=9):
    t=T(dur); f=f1+(f0-f1)*np.exp(-t*rit); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.1*2.6/dur)
    r=lp(rng.normal(size=len(t)),420)*np.exp(-t*4)*1.6; k=bp(rng.normal(size=len(t)),200,3500)*np.exp(-t*45)*.6
    return np.tanh((x+r*.6+k)*sujo)*.8
def ruido(dur,a,b): return bp(rng.normal(size=(int(dur*SR),2)),a,b)

# ---------------- gancho 0–48: a gigante já está caindo ----------------
n=S(48); t=np.arange(n)/SR; u=t/t[-1]
r=varre(rng.normal(size=(n,2)),120,5200)*(u**2.6)[:,None]*1.5; poe(efx,r,0,.9,rev=.2)
ph=np.cumsum(38+90*u**2.4)/SR; poe(mus,np.tanh(np.sin(2*np.pi*ph)*2.2+.6*np.sin(4*np.pi*ph))*(.25+.75*u**1.5),0,.42)
poe(mus,cordas([38,45,50,57,62,69],2,250,4800,.02,.02)*(u**1.6)[:,None],0,.75,rev=.15)
poe(efx,boom(130,40,1.0,2.4),0,.75,rev=.4)
b=boom(150,30,2.0,3.2); poe(efx,b*np.exp(-T(2.0)*1.4),48,1.15,rev=.55)
# range metálico da queda
g=T(2.0); poe(efx,bp(np.sin(2*np.pi*np.cumsum(70+14*np.sin(2*np.pi*1.3*g)+rng.normal(size=len(g))*30)/SR)**3,120,900)*np.linspace(.2,1,len(g)),0,.28,.1,rev=.4)

# ---------------- miniatura 60–168 ----------------
for f,q,v in ((64,74,.5),(80,69,.36),(96,77,.42),(112,76,.4),(128,74,.42),(144,69,.34)): poe(mus,pluck(q,2.4,3),f,v*.62,(q-73)*.08,rev=1.0)
poe(mus,cordas([50,57],5.0,180,700,2.2,.4,5),56,.30,rev=.5)
n=S(100); t=np.arange(n)/SR; u=t/t[-1]     # bola de aço rolando
rol=bp(rng.normal(size=n),500,2600)*(.55+.45*np.sin(2*np.pi*np.cumsum(3+1.2*u)/SR))*u**1.8+.6*bp(rng.normal(size=n),90,300)*u**1.5; poe(efx,rol,60,.30,-.45,rev=.25)
poe(efx,peca(86,0,.5)+.5*np.sin(2*np.pi*3150*T(.5))*np.exp(-T(.5)*16),160,.75,0,rev=.7)

# ---------------- acordes ----------------
AC=dict(Dm=[50,57,62,65,69],Bb=[46,53,58,62,65],F=[41,53,57,60,65],C=[48,55,60,64,67],Gm=[43,50,58,62,67],A=[45,52,57,61,64],D=[50,57,62,66,69])
ESC=[74,77,81,84,86,89]
arp=[0,2,4,2,5,4,2,4]
def nota(ac,k): c=AC[ac]; return c[k%5]+12*(1+k//5)
# 168–224 pecinhas (semicolcheias): escada que desce conforme crescem
des=[93,89,86,84,81,86,81,79,77,81,77,74,72,69]
for i,q in enumerate(des): poe(efx,peca(q,.02+.012*i,.5),168+4*i,.40+.012*i,-.6+.09*i,rev=.45); poe(mus,pluck(q-12,1.2,5),168+4*i,.22,.4-.06*i,rev=.5)
poe(mus,cordas(AC["Dm"][:4],3.0,200,1100,1.2,.5),160,.42,rev=.4)
# 224–352 espiral: rufar de centenas de peças + arpejo
def rolo(f0,f1,dens,g,pan0,pan1,q=(81,96)):
    for _ in range(int(dens*(f1-f0))):
        k=rng.random(); f=f0+(f1-f0)*k; poe(efx,peca(rng.uniform(*q),0,.09),f,g*rng.uniform(.3,1)*min(1,.35+k*3,(1-k)*6+.25),pan0+(pan1-pan0)*k+rng.uniform(-.3,.3),rev=.22)
rolo(222,346,5,.11,-.6,.5)
for f0,ac in ((224,"Dm"),(288,"Bb")):
    poe(mus,cordas(AC[ac],2.95,500 if ac=="Dm" else 900,1000 if ac=="Dm" else 1900,.25,.35),f0,.52,rev=.4)
    for k in range(16): poe(mus,pluck(nota(ac,arp[k%8]),1.0,4),f0+4*k,.27+.05*(k%4==0),.55*np.sin(k*1.7),rev=.45)
    for k in range(4): poe(mus,boom(70,mid(AC[ac][0]-12),.7,1.1,16),f0+16*k,.42)
def baixo(q,dur,g,f,cut=(420,260)):
    n=int(dur*SR); t=np.arange(n)/SR; ph=mid(q)*t; x=np.stack([(2*((ph*(1+d))%1)-1) for d in (-.002,.002)],1)*.5+np.sin(2*np.pi*ph*.5)[:,None]*.0+np.sin(2*np.pi*ph)[:,None]*.8
    poe(mus,np.tanh(varre(x,*cut)*1.6)*env(n,.006,.05)[:,None],f,g)
for f0,q in ((224,38),(288,34)):
    for k in range(8): baixo(q,.30,.34,f0+8*k)
# 352–416 colcheias, 416–480 semínimas, 480–544 mínimas: cada choque é um tambor maior
for i in range(8):
    q=[65,60,57,53,60,57,53,48][i]; poe(efx,peca(q,.22+.03*i),352+8*i,.62,-.5+.13*i,rev=.4); poe(mus,boom(150,62,.8,1.4,18),352+8*i,.42+.02*i,rev=.25)
for i in range(4):
    q=[48,43,40,36][i]; poe(efx,peca(q,.5+.07*i),416+16*i,.8,-.3+.2*i,rev=.55); poe(mus,boom(125,46,1.4,1.9,12),416+16*i,.72,rev=.35)
for i,f in enumerate((480,512)):
    poe(efx,peca([31,26][i],.95,3),f,1.0,[-.2,.2][i],rev=.8); poe(mus,boom(120,35,2.6,2.6,8),f,1.0,rev=.5)
for f0,ac,c0,c1,g in ((352,"F",900,2000,.6),(416,"C",1200,2900,.68),(480,"Gm",1500,4600,.8)):
    poe(mus,cordas(AC[ac]+[AC[ac][-1]+12],2.72,c0,c1,.12,.12),f0,g,rev=.35)
    for k in range(16): poe(mus,pluck(nota(ac,arp[k%8]+(k//8)),.9,3.4),f0+4*k,.25,.6*np.sin(k*1.7),rev=.35)
    for k in range(8): baixo(AC[ac][0]-12,.31,.42,f0+8*k,(700,320))
# melodia de trompa que nasce em 352
def trompa(q,f,dur,g):
    n=int(dur*SR); t=np.arange(n)/SR; ph=np.cumsum(mid(q)*(1+.004*np.sin(2*np.pi*5*t)*np.clip(t*2,0,1)))/SR
    x=sum(np.sin(2*np.pi*ph*k)/k**1.25 for k in range(1,12)); x=varre(np.stack([x,x],1),500,1700); poe(mus,np.tanh(x*.9)*env(n,.08,.2)[:,None],f,g,rev=.5)
for q,f,d in ((69,352,1.3),(72,384,1.3),(67,416,1.3),(76,448,1.3),(74,480,2.6),(70,512,1.3)): trompa(q-12,f,d,.30)
n=S(64); poe(efx,varre(rng.normal(size=(n,2)),300,7000)*(np.linspace(0,1,n)**2.5)[:,None],480,.55)
# ---------------- 544–672 silêncio, encosto, queda ----------------
poe(mus,cordas([81,88],5.4,900,2600,1.3,.05,5,.07),544,.20,rev=.8)
for f in (552,558,572,578): poe(mus,boom(62,42,.5,1.0,20),f,.5 if f in(552,572) else .34)
poe(efx,ruido(2.4,180,700)*env(int(2.4*SR),.8,.8)[:,None],544,.10)      # vento
poe(efx,peca(29,1,3),592,.95,-.2,rev=1); poe(mus,boom(90,33,2.4,2),592,.8,rev=.6)
n=S(80); t=np.arange(n)/SR; u=t/t[-1]
rg=bp(np.sign(np.sin(2*np.pi*np.cumsum(9+26*u+6*np.sin(2*np.pi*.9*t))/SR))*rng.uniform(.4,1,n),140,1300)*(.25+u)*np.exp(-((u-.45)/.45)**2); poe(efx,rg,592,.34,.1,rev=.7)
poe(efx,varre(rng.normal(size=(n,2)),90,8500)*(u**3)[:,None],592,1.0,rev=.2)
ph=np.cumsum(55*2**(2.0*u**1.7))/SR; poe(mus,varre(np.stack([2*(ph%1)-1,2*((ph*1.006)%1)-1],1),300,6500)*(u**2)[:,None],592,.40,rev=.3)
poe(mus,cordas(AC["A"]+[69,73,76],80/24,400,6500,1.2,.02)*(.2+.8*u[:,None]**1.4) if False else cordas(AC["A"]+[69,73,76],n/SR,400,6500,1.2,.02),592,.62,rev=.25)
for k in range(12): poe(mus,boom(140,70,.35,1.6,25),640+32*(1-(1-k/12)**.75) if False else 648+k*2,.16+.03*k)
# respiro: tudo corta 3 quadros antes do impacto
for b_ in (mus,efx,mrev,erev): b_[S(669):S(672)]*=np.linspace(1,0,S(672)-S(669))[:,None]**2
# ---------------- 672 impacto + refrão ----------------
poe(efx,boom(170,27,4.2,4,5),672,1.35,rev=.9); poe(efx,peca(24,1,3.4),672,1.1,rev=1)
poe(efx,lp(ruido(3.8,30,1200),900)*np.exp(-T(3.8)*1.3)[:,None],672,1.2,rev=.5)
for k in range(140): f=676+rng.exponential(18); poe(efx,peca(rng.uniform(50,84),rng.random()*.15,.2),f,.10*np.exp(-(f-676)/40),rng.uniform(-.9,.9),rev=.5)   # cascalho
prato=hp(ruido(3.5,3000,15000),3500)*np.exp(-T(3.5)*1.5)[:,None]
poe(mus,prato,672,.42)
for f0,ac,b0 in ((672,"Bb",34),(736,"F",29),(800,"C",36)):
    c=AC[ac]; poe(mus,cordas(c+[c[2]+12,c[3]+12,c[4]+12],2.72,3800,5600,.015,.08,9,.15),f0,.98,rev=.35)
    for k in range(4): poe(mus,boom(165,48,.55,2.2,26),f0+16*k,.80)
    for k in (1,3): 
        s=bp(rng.normal(size=int(.35*SR)),300,7000)*np.exp(-T(.35)*17)+.6*np.sin(2*np.pi*190*T(.35))*np.exp(-T(.35)*22); poe(mus,np.tanh(s*1.6),f0+16*k,.42,rev=.35)
    for k in range(16):
        poe(mus,hp(rng.normal(size=int(.07*SR)),7500)*np.exp(-T(.07)*70),f0+4*k,.13+.07*(k%2==0),.3)
        poe(mus,pluck(nota(ac,arp[k%8]+1),.9,2.6),f0+4*k,.34,.7*np.sin(k*1.7),rev=.4)
    for k in range(8): baixo(b0,.30,.62,f0+8*k,(1100,380))
for q,f,d in ((74,672,1.3),(77,704,.68),(79,720,.62),(81,736,2.0),(77,784,.62),(79,800,1.3),(84,832,.68),(83,848,.62)): trompa(q-12,f,d,.50); trompa(q,f,d,.18)
rolo(718,870,9,.10,-.8,.8,(76,94))
# 864–896: esvazia; a laranja balança; 896: o último toque
poe(mus,cordas(AC["A"],1.36,2600,500,.05,.25),864,.6,rev=.5)
for k in range(8): poe(mus,pluck(nota("A",arp[k]+1),1,3),864+4*k,.30-.02*k,.5*np.sin(k*1.7),rev=.6)
n=S(26); poe(efx,varre(rng.normal(size=(n,2)),200,3000)*(np.linspace(0,1,n)**2.6)[:,None],870,.35)
poe(efx,peca(50,.55,1.6),896,.95,.25,rev=.9); poe(efx,peca(86,0,.5),896,.45,.25,rev=.8); poe(mus,boom(110,mid(26),3,1.7,8),896,.95,rev=.5)
poe(mus,cordas([38,50,57,62,66,69,74],80/24+1.3,2400,380,.02,2.4,9),896,.72,rev=.6)
for i,q in enumerate((74,78,81,86,90,93)): poe(mus,pluck(q,3,2.4),896+4*i,.34-.03*i,-.4+.16*i,rev=.9)
poe(mus,pluck(98,3,2.2),944,.2,.3,rev=1.2)

# ---------------- salas, sidechain, master ----------------
def ir(dur,bright):
    n=int(dur*SR); t=np.arange(n)/SR; x=rng.normal(size=(n,2))*np.exp(-t*6.5/dur)[:,None]; x[:int(.012*SR)]*=.2; x=hp(lp(x,bright),180); return x/np.sqrt((x**2).sum(0))
def rv(x,i): return np.stack([fftconvolve(x[:,c],i[:,c])[:N] for c in (0,1)],1)
M_=mus+rv(mrev,ir(2.8,5200))*.55; E_=efx+rv(erev,ir(3.4,6500))*.55
sc=np.ones(N)
for f in [672+16*k for k in range(12)]: 
    i=S(f); t=T(.42); sc[i:i+len(t)]=np.minimum(sc[i:i+len(t)],1-.42*np.exp(-t*9))
M_*=sc[:,None]
cort=np.ones(N); i=S(544); cort[i:i+S(5)]=np.linspace(1,.12,S(5)); 
def master(x,alvo):
    x=hp(x,26); x=x*alvo; 
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    p=np.abs(x).max(1); g=np.minimum(1,.80/np.maximum(p,1e-6)); g=uniform_filter1d(minimum_filter1d(g,480),480); return x*g[:,None]*env(N,.002,1.1)[:,None]
out=sys.argv[1]
k=.62
for nm,x in (("mix",M_*.80+E_*.75),("musica",M_*.80),("efeitos",E_*.75)): wavfile.write(f"{out}/{nm}.wav",SR,(master(x,k)*32767).astype(np.int16))
