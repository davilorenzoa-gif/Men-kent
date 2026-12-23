"""python3 som.py <borderline.wav começando no 1º segundo do filme> <pasta> -> musica.wav efeitos.wav mix.wav (48 kHz)
Tempo n da música cai em 0,109 + 0,6123·n s. Efeitos: Pixabay (../../passa-reto/film/assets/sfx) + síntese."""
import sys,subprocess,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000;B,O=.6123,.109;T=lambda b:O+B*b;DUR=1050/24;N=int(DUR*SR);SX='../../passa-reto/film/assets/sfx/'
def ler(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).astype(float)
def bp(x,lo,hi):return sg.sosfiltfilt(sg.butter(2,[lo,hi],'band',fs=SR,output='sos'),x,axis=0)
def lp(x,f):return sg.sosfiltfilt(sg.butter(3,f,fs=SR,output='sos'),x,axis=0)
rng=np.random.default_rng(5);t=np.arange(N)/SR;b=(t-O)/B
env=lambda pts:np.interp(b,*zip(*pts))[:,None]
m=ler(sys.argv[1]);m=np.vstack([m,np.zeros((N,2))])[:N]
# aberta no gancho; some quando a luz apaga (7); abafa no museu e na noite do deserto; fita volta (43-46); abre de vez no 49
ab=env([(0,0),(6.95,0),(7,1),(7.95,1),(8,0),(16.9,0),(17,1),(18.4,1),(18.5,0),(21.9,0),(22,1),(25.4,1),(25.5,0),(32,0),(32.6,1),(35.95,1),(36,0),(42.9,0),(43,1),(47,1),(48.9,.6),(49,0),(99,0)])
g=env([(0,.95),(6.95,.95),(7,.5),(7.95,.5),(8,.95),(16.95,.95),(17,.55),(18.4,.6),(18.5,.95),(21.95,.95),(22,.7),(25.4,.7),(25.5,.95),(32,.95),(32.6,.6),(35.9,.6),(36,1),(42.95,1),(43,0),(45.95,0),(46.05,.45),(47,.6),(48.95,.8),(49,1.05),(66,1.05),(70,.8),(71,0),(99,0)])
mus=(m*(1-ab)+lp(m,430)*ab*1.25)*g
i0,i1=int(T(43)*SR),int(T(46)*SR);n=i1-i0;src=m[int(T(27)*SR):int(T(43)*SR)][::-1];q=np.linspace(0,1,n);cur=(q*.35+.65*q**2.2)*(len(src)-2)
mus[i0:i1]+=bp(np.stack([np.interp(cur,np.arange(len(src)),src[:,c]) for c in(0,1)],1),250,9000)*.5*np.minimum(1,np.minimum(q,1-q)*25)[:,None]
fx=np.zeros((N,2))
def poe(x,tt,db=0,pan=0,pico=False):
    if x.ndim==1:x=np.stack([x,x],1)
    if pico:tt-=np.argmax(np.abs(x).max(1))/SR
    i=int(tt*SR);j=max(0,-i);i=max(0,i);x=x[j:j+N-i]*10**(db/20);x=x*np.array([1-max(0,pan),1+min(0,pan)]);fx[i:i+len(x)]+=x
nm=lambda x:x/np.abs(x).max()
clk,pop,imp,imp2,ris,wci=[nm(ler(SX+f+'.mp3')) for f in('click-soft','pop','impact-bass-1','impact-bass-2','riser','whoosh-cinematic')]
def sopro(d,f0,f1,p=.7):
    k=int(d*SR);z=rng.normal(size=(k,2));q=np.linspace(0,1,k)[:,None];a=bp(z,f0*.6,f0*1.6);c=bp(z,f1*.6,f1*1.6);return nm((a*(1-q)+c*q)*np.sin(np.pi*q**p)**2)
def nota(f,d,dec):
    x=np.arange(int(d*SR))/SR;return(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)+.12*np.sin(6*np.pi*f*x))*np.exp(-x*dec)*np.minimum(1,x*300)
def cama(x,a,z,db,f=.15):                                     # som contínuo entre dois tempos
    e=np.minimum(np.clip((b-a)/f,0,1),np.clip((z-b)/f,0,1))[:,None];fx[:]+=nm(x)*e*10**(db/20)
def chapa(d,n,ac=1):                                           # porta de aço: ripas batendo
    y=np.zeros((int(d*SR),2))
    for i in range(n):
        k=int(((i/n)**(1/ac))*(d-.12)*SR);L=int(.09*SR);x=np.arange(L)/SR;s=sum(np.sin(2*np.pi*f*x*rng.uniform(.97,1.03)+rng.uniform(0,6))*np.exp(-x*rng.uniform(40,90)) for f in(410,980,1730,2650,3900));s=s+rng.normal(size=L)*np.exp(-x*120)*1.6;p=rng.uniform(.35,.65);y[k:k+L]+=np.stack([s*p,s*(1-p)],1)*rng.uniform(.6,1)
    return nm(y)
ru=rng.normal(size=(N,2))
chuva=bp(ru,1400,9000)+bp(ru,300,900)*.4;vento=bp(ru,140,520)*(1+.6*np.sin(b*1.7)+.3*np.sin(b*4.1))[:,None];zum=np.sign(np.sin(2*np.pi*120*t))*.5+np.sin(2*np.pi*240*t)*.4;zum=lp(np.stack([zum,zum],1),2600);esp=bp(ru,50,150)
# gancho: camadas passando e montando
for k in(.5,1.5,2.5,3.4):poe(sopro(.55,500,1100),T(k)-.25,-15,.3*(-1)**int(k))
for i in range(9):poe(pop,T(4.35+i*.075),-15+i*.4,.2*(-1)**i,True)
poe(imp,T(5),-5,pico=True);poe(clk,T(6.55),-14,pico=True);poe(clk,T(6.8),-13,pico=True);poe(clk,T(7.02),-5,pico=True);poe(nota(70,.9,5),T(7.02),-12)
# 1 Terra
cama(esp,8,15,-19,.5);w=wci;poe(sopro(2.4,220,900,1.6),T(8),-9)
for i in range(26):poe(pop,T(8.9+i*.095),-24+rng.uniform(-3,3),rng.uniform(-.6,.6),True)
poe(imp2,T(11.5),-10,pico=True)
for k in(12,12.15,12.38,12.62,12.85):poe(clk,T(k),-15,pico=True)
x=np.arange(int(1.1*SR))/SR;poe(np.sin(2*np.pi*(420*x-150*x*x))*np.exp(-x*2.5)*np.minimum(1,x*100),T(12.95),-19)
# 2 rua: chuva, porta despenca no 17, neon falhando
cama(chuva,15,22,-22,.3);cama(chuva,39.5,43,-25,.3);cama(chuva,56,58,-25,.2);cama(chuva,36,39.5,-29,.3)
poe(chapa(.8*B,26,1.9),T(16.2),-10);poe(imp2,T(17),-3,pico=True);poe(chapa(.35,8),T(17.03),-13)
zz=zum*np.where((b<20)|((b*15).astype(int)%4<2),1,.05)[:,None];cama(zz,18.5,21.05,-23,.05);cama(zum,17,18.5,-32,.05)
for k in(20,20.27,20.53,20.8):poe(clk,T(k),-16,pico=True)
poe(clk,T(21.06),-8,pico=True)
# 3 museu: eco, lasers
for k in(22.4,22.9):poe(clk,T(k),-20,.3,True)
for i,k in enumerate((23,23.5,24)):
    x=np.arange(int(.5*SR))/SR;poe(np.sin(2*np.pi*(180*x+2200*np.exp(-x*14)/14*-1))*np.exp(-x*7),T(k),-15,.5*(i-1));poe(clk,T(k),-14,pico=True)
lz=np.sin(2*np.pi*98*t)+.5*np.sin(2*np.pi*196.7*t)+.3*np.sin(2*np.pi*294*t);cama(np.stack([lz,lz],1),23,29,-31,.2);poe(sopro(.9,1000,350),T(25.4),-13);poe(nota(196,.9,6),T(27),-17);poe(imp,T(27),-14,pico=True)
# 4 deserto: vento, tempo passando
cama(vento,29,36,-17,.4)
for i,k in enumerate(np.arange(29.5,32.5,.25)):poe(clk,T(k),-20,.3*(-1)**i,True)
poe(nota(880,.12,30),T(29.3),-19);poe(nota(174.6,1.6,2.5),T(32.5),-17)
# 5 vizinho: clientes passando
for i in range(16):poe(sopro(rng.uniform(.4,.7),rng.uniform(300,700),rng.uniform(900,1900)),T(36+i*.42),-17+rng.uniform(-3,2),.7 if i%3 else -.5)
poe(nota(784,.7,7),T(39.5),-15);poe(nota(1174.7,.9,6),T(39.5)+.11,-15)
poe(imp2,T(43),-7,pico=True)
# virada
poe(ris,T(47)-len(ris)/SR,-15);poe(sopro(1.4,250,900,1.5),T(45.9),-13);poe(imp,T(47),-7,pico=True);poe(nota(523.3,1.4,3),T(47),-16);poe(clk,T(48),-9,pico=True);poe(clk,T(50.2),-13,pico=True);poe(clk,T(51.6),-10,pico=True);poe(clk,T(53),-9,pico=True)
for i in range(9):poe(sopro(.38,500,1700),T(49.5+i*.22)-.08,-18,.25*(-1)**i);poe(nota(392*2**([0,2,4,7,9,12,14,16,19][i]/12),.35,11),T(49.55+i*.22),-23)
poe(imp,T(53),-6,pico=True)
# acertos: nota que sobe
for i,k in enumerate((54.4,56.1,58.7,60.65,62.05)):poe(nota([523.3,622.3,784,932.3,1046.5][i],.9,5),T(k),-15);poe(pop,T(k),-12,pico=True)
for k in range(3):poe(sopro(.7,300,1500),T(54.45+k*.35),-17)
poe(chapa(.75*B,20,.8),T(56.05),-14);poe(sopro(.6,300,900),T(56.05),-14)
poe(sopro(.6,500,1300),T(58),-14)
for k in(58.35,58.48,58.63):poe(clk,T(k),-15,pico=True)
cama(vento,60,62,-22,.15);poe(sopro(.55,1500,300,1.6),T(60),-11);poe(imp2,T(60.65),-4,pico=True)
for i in range(7):poe(sopro(.5,400,1600),T(62+i*.25),-16,.6*(-1)**i)
poe(sopro(.8,250,1200,1.7),T(64)-.72,-10);poe(imp,T(64),-4,pico=True);poe(nota(1046.5,2,2),T(64),-20);poe(sopro(1.6,600,2400),T(64.3),-22)
for k in(64.9,66.2,66.7,67.4):poe(pop,T(k),-20,pico=True)
Pp=sys.argv[2];rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);mus*=10**((-15.5-rms(mus))/20);fx*=10**((-21-rms(fx))/20)
mx=np.tanh((mus+fx)*1.05)/1.05;mx[-int(.3*SR):]*=np.linspace(1,0,int(.3*SR))[:,None];k=min(.89/np.abs(mx).max(),1.8)*.76
for n_,x in(('musica',mus),('efeitos',fx),('mix',mx)):wf.write(f'{Pp}/{n_}.wav',SR,(np.clip(x*k,-1,1)).astype('f4'))
print('k',k,'mus',rms(mus),'fx',rms(fx),'pico',np.abs(mx).max());
for a,z,n_ in((0,7,'gancho'),(7,8,'escuro'),(8,15,'1'),(15,22,'2'),(22,29,'3'),(29,36,'4'),(36,43,'5'),(43,46,'fita'),(46,49,'celular'),(49,54,'monta'),(54,64,'acertos'),(64,70,'logo')):
    s=slice(int(T(a)*SR) if a else 0,int(T(z)*SR));print(f'{n_:8s} mus {rms(mus[s]*k):6.1f} fx {rms(fx[s]*k):6.1f} mix {rms(mx[s]*k):6.1f}')
