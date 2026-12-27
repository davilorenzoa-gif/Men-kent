"""Efeitos sonoros sintetizados (nenhum arquivo de terceiro) + musica, tudo no tempo das transicoes.
som.py <config.json>  ->  public/<nome>/mix.wav e public/<nome>/efeitos.wav (so os efeitos)"""
import sys,os,json,re,subprocess,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
AQ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));C=json.load(open(sys.argv[1]));M=json.load(open(f"{AQ}/public/{C['marcadores']}"));SR=48000;N=int(C['fim']*SR);g=np.random.default_rng(7);V=C.get('som',{})
seg=lambda p,s='':M['fase']+p['b'+s]*60/M['bpm'] if 'b'+s in p else p['t'+s]
t=lambda d:np.arange(int(d*SR))/SR
def filtro(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),x)
def varre(d,f0,f1,q=.55,curva=1.):                       # ruido com filtro que anda: base de todo whoosh
    n=t(d);x=g.normal(0,1,len(n));o=np.zeros(len(n));B=960;w=np.hanning(2*B)
    for i in range(0,len(n)-2*B,B):
        f=f0*(f1/f0)**((i/len(n))**curva);o[i:i+2*B]+=filtro(x[i:i+2*B]*1.,max(30,f*(1-q)),min(21000,f*(1+q)))*w
    return o/(np.abs(o).max()+1e-9)
def sub(d,f0,f1,k):n=t(d);f=f1+(f0-f1)*np.exp(-n/k);return np.sin(2*np.pi*np.cumsum(f)/SR)
env=lambda d,a,k:np.minimum(t(d)/a,1)*np.exp(-t(d)/k)
def pan(x,a,b):p=np.linspace(a,b,len(x));return np.stack([x*np.cos((p+1)*np.pi/4),x*np.sin((p+1)*np.pi/4)],1)
def sino(d):n=t(d);return np.minimum(n/d/.55,1)**2.2*np.minimum((d-n)/d/.45,1)**1.3
ANTES=.035                                               # o sopro chega antes, o ataque e da musica
# (som, onde no som fica o impacto em s)
def impacto():d=.7;x=sub(d,150,48,.03)*env(d,.001,.10)+.5*filtro(g.normal(0,1,int(d*SR)),700,6000)*env(d,.001,.03);return pan(np.tanh(x*1.6),0,0),0.
def whoosh():d=.46;return pan(varre(d,350,2600)*sino(d),-.3,.3),d*.55+ANTES
def rapido():d=.30;s=g.choice([-1,1]);return pan(varre(d,700,6500)*sino(d),-.9*s,.9*s),d*.55+ANTES
def reverso():d=.62;return pan(varre(d,500,5200,.7,1.6)*(t(d)/d)**3.2,-.4,.2),d
def glitch():
    d=.26;x=np.zeros(int(d*SR))
    for _ in range(9):i=int(g.random()*.85*len(x));n=int(g.uniform(.006,.03)*SR);k=min(n,len(x)-i);x[i:i+k]+=np.sign(np.sin(2*np.pi*g.uniform(200,3800)*np.arange(k)/SR))*g.uniform(.2,.6)
    return pan(np.round(x*6)/6,-.5,.5),d*.45
def camera():
    d=.16;x=np.zeros(int(d*SR))
    for a,f in((0,3400),(.055,2100)):i=int(a*SR);k=len(x)-i;x[i:]+=filtro(g.normal(0,1,k),f*.6,min(f*2.6,20000))*np.exp(-np.arange(k)/SR/.009)
    return pan(x,0,.1),.0
def drop():d=2.4;x=1.25*sub(d,170,41,.045)*env(d,.001,.20)+.55*filtro(g.normal(0,1,int(d*SR)),120,9000)*env(d,.001,.10)+.10*filtro(g.normal(0,1,int(d*SR)),2500,12000)*env(d,.002,.5);return pan(np.tanh(x*1.7),0,0),0.
def subida(d):n=t(d);u=n/d;f=60*2**(u*2.6);x=.55*varre(d,250,7500,.6,1.4)*u**2.4+.22*np.sin(2*np.pi*np.cumsum(f)/SR)*u**2;x*=1-.45*(np.sin(2*np.pi*np.cumsum(4+13*u**2)/SR)>0)*u**1.5;x[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR));return pan(x,-.2,.2),d
FAZ=dict(impacto=impacto,whoosh=whoosh,whooshRapido=rapido,reverso=reverso,glitch=glitch,camera=camera,drop=drop);G=dict(impacto=.34,whoosh=.20,whooshRapido=.22,reverso=.20,glitch=.13,camera=.26,drop=.62,subida=.26);G.update(V.get('volumes',{}))
E=np.zeros((N,2))
def poe(x,onde,ganho):
    i=int(onde*SR);a=max(0,-i);b=min(len(x),N-i)
    if b>a:E[i+a:i+b]+=x[a:b]/(np.abs(x).max()+1e-9)*ganho
ts=open(AQ+'/src/transicoes/index.ts').read();SOM=dict(re.findall(r"^\s{2}(\w+): \{(?:(?!^\s{2}\w+: \{).)*?som: '(\w+)'",ts,re.S|re.M))
for p in C['planos']:
    s=SOM.get(p.get('entra',''))
    if s:x,k=FAZ[s]();poe(x,seg(p)-k,G[s]*p.get('volume',1));print(f"{seg(p):6.2f} {p['entra']:14s} {s}")
    if s=='drop':x,k=subida(V.get('subida',2.1));poe(x,seg(p)-k,G['subida'])
    if p.get('tipo')=='assinatura':
        d=C['fim']-seg(p);T1=d*.40;x,_=drop();poe(x,seg(p),.30);x,_=glitch();poe(x,seg(p)+T1-.12,.16);x,_=impacto();poe(x,seg(p)+T1,.36)
        n=t(d);z=(np.sin(2*np.pi*49*n)+.6*np.sin(2*np.pi*73.4*n)+.25*np.sin(2*np.pi*98.3*n))*np.minimum(n/.8,1)*np.minimum((d-n)/.7,1);poe(pan(z,0,0),seg(p),.09)
r=subprocess.run(['ffmpeg','-v','error','-i',f"{AQ}/public/{C['musica']}",'-vn','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout;m=np.frombuffer(r,'f4').reshape(-1,2).astype(float)
m0=int(C.get('musica_de',0)*SR);m=m[m0:m0+N];f=int(.12*SR);m=m.copy();m[-f:]*=np.linspace(1,0,f)[:,None];mu=np.zeros((N,2));mu[:len(m)]=m*V.get('musica',.86)
e=np.abs(E).max(1);k=int(.012*SR);e=np.convolve(e,np.ones(k)/k,'same');mix=mu*(1-.28*np.minimum(e/.5,1))[:,None]+E          # a musica cede um pouco so no golpe
pk=np.abs(mix).max();mix*=.80;lim=.80;mix=np.where(np.abs(mix)>.62,np.sign(mix)*(.62+(lim-.62)*np.tanh((np.abs(mix)-.62)/(lim-.62))),mix);print('pico antes',round(pk,2),'depois',round(np.abs(mix).max(),2))
for n,x in(('mix',mix),('efeitos',E)):wavfile.write(f"{AQ}/public/{C['nome']}/{n}.wav",SR,(np.clip(x,-1,1)*32767).astype('i2'))
