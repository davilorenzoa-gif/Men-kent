"""python3 som.py <pasta> [musica.wav] -> efeitos.wav (sempre) e mix.wav (se vier a música; 0 s do vídeo = 12,20 s da música).
Efeitos 100% sintetizados aqui, nos tempos que a física gravou em dados.json."""
import sys,json,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf,subprocess
SR=48000;B=.64275;DUR=31;N=DUR*SR;R=np.random.default_rng(3);fx=np.zeros((N,2));J=json.load(open('dados.json'));DROP=23.14
T=lambda d:np.arange(int(d*SR))/SR
def bp(x,a,b):return sg.sosfilt(sg.butter(2,[a,b],'band',fs=SR,output='sos'),x)
def poe(x,t,db=-12,pan=0):
    i=int(t*SR);x=x[:max(0,N-i)]*10**(db/20);fx[i:i+len(x)]+=np.stack([x*min(1,1-pan),x*min(1,1+pan)],1)
nm=lambda x:x/(np.abs(x).max()+1e-9);ru=lambda d:R.normal(size=int(d*SR));fase=lambda f:2*np.pi*np.cumsum(f)/SR
def soco(f0=150,f1=45,d=.35,k=11,r=.35):x=T(d);return nm(np.sin(fase(f1+(f0-f1)*np.exp(-x*28)))*np.exp(-x*k)+bp(ru(d),200,2500)*np.exp(-x*60)*r)
def gritinho(f=900,d=.32,q=.45,v=28):                     # voz de boneco: tom que cai, com vibrato e formante
    x=T(d);f=f*(1+.35*np.sin(np.pi*np.minimum(1,x/d*1.6)))*(1-q*x/d)*(1+.04*np.sin(2*np.pi*v*x));p=fase(f);s=np.sin(p)+.5*np.sin(2*p)+.22*np.sin(3*p);return nm(s*np.minimum(1,x*90)*np.minimum(1,(d-x)*18))
def sopro(d,a,b,p=1):x=np.linspace(0,1,int(d*SR));n=ru(d);y=bp(n,a*.6,a*1.7)*(1-x)+bp(n,b*.6,b*1.7)*x;return nm(y*np.sin(np.pi*x**p)**2)
def mola():x=T(.6);return nm(np.sin(fase(170+260*x+70*np.sin(2*np.pi*(15-9*x)*x)))*np.exp(-x*5)+.3*np.sin(fase(510+700*x))*np.exp(-x*9))
def sino(f,d=.9,k=5):x=T(d);return nm(sum(a*np.sin(2*np.pi*f*m*x)*np.exp(-x*k*m**.6) for m,a in((1,1),(2,.4),(3,.16),(4.2,.08))))
def tique(f=1900):x=T(.07);return nm(np.sin(2*np.pi*f*x)*np.exp(-x*90)+.5*np.sin(2*np.pi*f*.42*x)*np.exp(-x*55))
def pof():x=T(.13);return nm(np.sin(fase(420*np.exp(-x*9)+130))*np.exp(-x*30))
# plateia pulando na batida antes de abrir e alçapão
for t0 in(.02,DROP-B):
    for i in range(7):poe(gritinho(R.uniform(800,1500),.12,.1),t0+R.uniform(0,.35),-29,R.uniform(-.5,.5))
def abre(t):
    poe(nm(soco(210,60,.3)+np.pad(tique(700),(0,int(.3*SR)-int(.07*SR)))*.6),t,-6)
abre(B)
for i in range(12):poe(gritinho(R.uniform(850,1500),R.uniform(.3,.55),.35),B+.05+R.uniform(0,.45),-25,R.uniform(-.6,.6))
# batidas dos obstáculos
for ev in((8,),(6,),(4.5,)):
    for e in ev:poe(soco(190,70,.28,14,.8),e*B,-7);poe(sopro(.22,500,1500),e*B-.06,-17)
for k in range(10,15):poe(tique(1500 if k%2 else 1900),k*B,-9);poe(soco(120,60,.2,18),k*B,-12);poe(sopro(.3,300,900),k*B,-18)
for e in(15,17,19):poe(sopro(.2,900,300),e*B-.18,-18);poe(soco(130,34,.7,6,.7),e*B,-1);poe(nm(bp(ru(.3),900,5000)*np.exp(-T(.3)*22)),e*B,-17)
a,z=19*B,22*B;d=z-a+.25;x=T(d);v=nm(bp(ru(d),260,1100)+.7*bp(ru(d),1700,3600)+.25*np.sin(fase(170+60*np.minimum(1,x*3)))*1.2);poe(v*np.minimum(1,x*7)*np.minimum(1,(d-x)*5),a,-15)
for e in(22.6,24.4,23.4,25):poe(mola(),e*B,-9,.2 if e in(23.4,25) else -.2)
# cada cliente perdido: um gritinho (o som segue a conta da física)
ult=-1
for i,m in enumerate(sorted(J['mortes'],key=lambda m:m['t'])):
    t=m['t']+R.uniform(0,.1);f=m['f'];p=R.uniform(-.7,.7);db=-20 if m['t']-ult<.05 else -14;ult=m['t']
    if f==2:poe(nm(bp(ru(.12),300,2400)*np.exp(-T(.12)*35)),t,-19,p);poe(gritinho(1500,.09,.6),t,-20,p)
    elif f==3:x=T(.3);poe(nm(np.sin(fase(500+2600*(x/.3)**2))*np.minimum(1,x*60)*np.minimum(1,(.3-x)*40)),t,-20,p);poe(pof(),t+.32,-15,p)
    else:poe(gritinho(R.uniform(750,1500),R.uniform(.25,.5),.5),t,db-2,p)
# cara no vidro
t=24*B;poe(sopro(.35,300,1400,2),t-.36,-14);poe(soco(260,70,.25,16,1.2),t,-3);x=T(1.2);poe(nm(np.sin(fase(1250-420*x+60*np.sin(2*np.pi*6*x)))*(np.sin(2*np.pi*19*x)>-.2)*np.minimum(1,x*20)*np.minimum(1,(1.2-x)*4)),t+.3,-27)
# silêncio: vento, grilo, feno, 3 passinhos
d=4.3;x=T(d);poe(nm(bp(ru(d),180,560)*(1+.7*np.sin(x*2.1)))*np.minimum(1,x*2)*np.minimum(1,(d-x)*2),16.2,-22)
for k in np.arange(16.6,20.2,.95):
    x=T(.36);poe(nm(np.sin(2*np.pi*4300*x)*(np.sin(2*np.pi*27*x)>0)*np.sin(np.pi*x/.36)),k,-25,.5)
for k in range(5):poe(nm(bp(ru(.12),900,4000)*np.exp(-T(.12)*30)),16.95+k*.62,-25,.6-k*.3)
for k,f in enumerate((260,235,205,175)):poe(gritinho(f*1.1,.2,.12,6),17.05+k*.21,-17,-.1)
poe(pof(),18.45,-12);poe(pof(),19.25,-10);poe(soco(110,50,.4,9,.2),19.25,-10)
# conserto: 5 acertos subindo + subida
poe(sopro(2.7,180,1500,2.2),20.4,-13)
for i,f in enumerate((523.3,659.3,784,1046.5,1318.5)):t=20.6+i*B*.72;poe(sino(f),t,-11,(-1)**i*.2);poe(pof(),t,-13)
x=T(2.2);poe(nm(np.sin(fase(110*2**(x*1.35)))*(x/2.2)**2*(1+.5*np.sin(2*np.pi*(4+6*x)*x))),DROP-2.2,-19)
# queda dos 100 e enchente
abre(DROP);poe(soco(140,32,.9,4.5,.4),DROP,-2);poe(sopro(2.6,1300,260,.8),DROP,-13)
for i in range(46):poe(gritinho(R.uniform(800,1650),R.uniform(.4,.9),.3,R.uniform(5,9)),DROP+.05+R.uniform(0,2.0),-24,R.uniform(-.8,.8))
for i in range(70):poe(pof(),25.45+R.beta(2,3)*1.2,-20+R.uniform(-3,3),R.uniform(-.8,.8))
for t in(25.72,26.0,26.37):poe(soco(120,34,.6,7,.4),t,-4 if t>26.3 else -9)
poe(sino(1046.5,1.4,3),26.37,-13);poe(sino(1568,1.4,3),26.37,-16)
for k,f in enumerate((420,430,520,470)):poe(gritinho(f,.17,.05,8),26.55+k*.2,-13,-.15)
for i in range(60):poe(gritinho(R.uniform(700,1500),R.uniform(.1,.22),R.uniform(-.2,.3)),26.7+R.uniform(0,4.0),-29,R.uniform(-.8,.8))
poe(pof(),28.62,-9);poe(sopro(.3,500,1400),29.1,-18);poe(pof(),29.2,-9);poe(sino(784,1.6,3),29.2,-14)
P=sys.argv[1];fx=np.tanh(fx*1.1);fim=np.ones(N);fim[-int(.12*SR):]=np.linspace(1,0,int(.12*SR));fx*=fim[:,None]
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
wf.write(P+'/efeitos.wav',SR,(fx/np.abs(fx).max()*.84).astype('f4'));print('fx',db(fx))
if len(sys.argv)>2:
    m=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss','12.203','-t',str(DUR),'-i',sys.argv[2],'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).astype(float);m=np.vstack([m,np.zeros((N,2))])[:N]
    m*=10**((-15.5-db(m))/20);m[:int(.015*SR)]*=np.linspace(0,1,int(.015*SR))[:,None]
    ts=np.arange(N)/SR;g=np.interp(ts,[0,16.0,16.2,20.3,22.9,23.1],[1,1,.8,.8,1,1]);mx=np.tanh(m*g[:,None]*.95+fx*1.0)*fim[:,None];wf.write(P+'/mix.wav',SR,(mx/np.abs(mx).max()*.84).astype('f4'))
    for a,z in((0,3),(3,16),(16,20.4),(20.4,23.1),(23.1,31)):s=slice(int(a*SR),int(z*SR));print(a,z,'mus',round(db(m[s]*g[s,None]*.95),1),'fx',round(db(fx[s]),1))
