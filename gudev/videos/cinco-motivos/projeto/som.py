"""python3 som.py <borderline.wav começando no 1º segundo do filme> <pasta>  -> musica.wav efeitos.wav mix.wav (48 kHz)
Tempo n da música cai em 0,109 + 0,6123·n s. Efeitos: Pixabay (../../passa-reto/film/assets/sfx) + síntese."""
import sys,subprocess,json,re,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000;B,O=.6123,.109;T=lambda b:O+B*b;DUR=44.4;N=int(DUR*SR);SX='../../passa-reto/film/assets/sfx/'
def ler(f):
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).astype(float)
def bp(x,lo,hi):return sg.sosfiltfilt(sg.butter(2,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,f):return sg.sosfiltfilt(sg.butter(3,f,fs=SR,output='sos'),x,axis=0)
rng=np.random.default_rng(5);t=np.arange(N)/SR;b=(t-O)/B
env=lambda pts:np.interp(b,*zip(*pts))[:,None]
m=ler(sys.argv[1]);m=np.vstack([m,np.zeros((N,2))])[:N]
# música: aberta -> abafada na espera (motivo 4) -> aberta no vizinho -> bem abafada em "ele pediu lá" -> rebobina -> aberta
ab=env([(0,0),(24.5,0),(26,1),(31,1),(33,0),(39.4,0),(40,1),(43.9,1),(44,1),(46,0),(99,0)])
g=env([(0,.9),(24.5,.9),(26,.62),(31,.62),(33,.95),(39.4,.95),(40,.5),(43.8,.5),(44,0),(45.95,0),(46.05,1),(63,1),(70,.85),(72.2,0),(99,0)])
mus=(m*(1-ab)+lp(m,420)*ab*1.25)*g
i0,i1=int(T(44)*SR),int(T(46)*SR);n=i1-i0;src=m[int(T(28)*SR):int(T(44)*SR)][::-1]
q=np.linspace(0,1,n);cur=np.where(q<.5,2*q*q,1-2*(1-q)**2)*(len(src)-2);fita=np.stack([np.interp(cur,np.arange(len(src)),src[:,c]) for c in(0,1)],1)
mus[i0:i1]+=bp(fita,250,9000)*.5*np.minimum(1,np.minimum(q,1-q)*25)[:,None]
fx=np.zeros((N,2))
def poe(x,tt,db=0,pan=0,pico=False):
    if x.ndim==1:x=np.stack([x,x],1)
    if pico:tt-=np.argmax(np.abs(x).max(1))/SR
    i=int(tt*SR);j=max(0,-i);i=max(0,i);x=x[j:j+N-i]*10**(db/20);x=x*np.array([1-max(0,pan),1+min(0,pan)]);fx[i:i+len(x)]+=x
nm=lambda x:x/np.abs(x).max()
clk,pop,imp,imp2=[nm(ler(SX+f+'.mp3')) for f in('click-soft','pop','impact-bass-1','impact-bass-2')]
def sopro(d,f0,f1):
    k=int(d*SR);z=rng.normal(size=(k,2));q=np.linspace(0,1,k)[:,None];a=bp(z,f0*.6,f0*1.6);c=bp(z,f1*.6,f1*1.6);return nm((a*(1-q)+c*q)*np.sin(np.pi*q**.7)**2)
def nota(f,d,dec):
    x=np.arange(int(d*SR))/SR;return(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)+.12*np.sin(6*np.pi*f*x))*np.exp(-x*dec)*np.minimum(1,x*300)
html=open('film.html').read();site=json.loads(open('assets/site.js').read().split('=',1)[1])
arr=lambda n:json.loads(re.search(r'const '+n+r'=(\[\[.*?\]\]);',html,re.S).group(1).replace('[-9,1','[-9,1').replace(',.',',0.').replace('-.','-0.'))
CAM=arr('CAM');TAP=arr('TAP')+[x for s in site.values() for x in s['taps']]
for x in TAP:poe(clk,T(x[0]),-7,pico=True)
for k in CAM[1:]:
    d=k[1]*B+.25;entra=k[2]>1.05;poe(sopro(d,350 if entra else 900,1100 if entra else 300),T(k[0])-.06,-15 if 44<=k[0]<46 or k[0]>63 else -17)
for i in range(19):poe(clk,T(4.2*i/19)+rng.uniform(-.015,.015),-20+rng.uniform(-3,2),rng.uniform(-.3,.3),True)
for i,x in enumerate([8.3,15,20.3,27,34]):
    poe(imp,T(x),-11,pico=True);poe(nota([311.1,293.7,261.6,233.1,196][i],.5,9),T(x),-19)       # desce a cada motivo
for i,x in enumerate([48.3,52.6,55.2,59.6,60.6]):
    poe(pop,T(x),-10,pico=True);poe(nota([523.3,622.3,784,932.3,1046.5][i],.9,6),T(x),-19)      # sobe a cada acerto
for x in(3,46.2):poe(pop,T(x),-12,pico=True)
for x in np.arange(25.3,26.8,.125):poe(clk,T(x),-13,.25*(-1)**int(x*4),True)                       # relógio
for x in(24.7,28.6,59.5):poe(sopro(.16,900,2400),T(x),-16);poe(nota(880,.12,30),T(x)+.05,-20)
poe(nota(784,.7,7),T(38.95),-15);poe(nota(1174.7,.9,6),T(38.95)+.11,-15)                            # pedido do vizinho
poe(nota(1174.7,.5,9),T(60.6)+.1,-20)
poe(imp2,T(40),-6,pico=True);poe(imp,T(42),-10,pico=True);poe(imp,T(64),-9,pico=True)
for i in range(5):poe(pop,T(65+i*.5),-17,pico=True)
poe(pop,T(68),-9,pico=True)
P=sys.argv[2];rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);mus*=10**((-15-rms(mus))/20);fx*=10**((-23.5-rms(fx))/20)
mx=mus+fx;k=.89/np.abs(mx).max();k=min(k,1.6)
for n_,x in(('musica',mus),('efeitos',fx),('mix',mx)):wf.write(f'{P}/{n_}.wav',SR,(np.clip(x*k,-1,1)).astype('f4'))
print('k',k,'mus',rms(mus),'fx',rms(fx))
