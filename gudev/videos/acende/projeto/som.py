# trilha original (120 bpm), toda sintetizada: zumbido do reator, vidro, maçarico, vento e batida. python3 som.py saida.wav
import numpy as np, sys
import wave
def fftconvolve(a,b): n=len(a)+len(b)-1; k=2**int(np.ceil(np.log2(n))); return np.fft.irfft(np.fft.rfft(a,k)*np.fft.rfft(b,k),k)[:n]
def grava(nome,x): w=wave.open(nome,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
SR=48000; D=22.6; N=int(D*SR); r=np.random.default_rng(7); M=np.zeros((N+SR*3,2)); E=np.zeros_like(M)
T=lambda d:np.arange(int(d*SR))/SR
def f(x,a,b=None,o=2):  # b vazio = passa-baixa, 0 = passa-alta, valor = faixa
    n=len(x); q=np.fft.rfftfreq(2*n,1/SR)+1e-6; lo=lambda c:1/np.sqrt(1+(q/c)**(2*o)); hi=lambda c:1/np.sqrt(1+(c/q)**(2*o)); H=lo(a) if b is None else hi(a) if b==0 else hi(a)*lo(b)
    return np.fft.irfft(np.fft.rfft(x,2*n)*H,2*n)[:n]
def poe(B,t,x,g=1,p=0):
    i=int(t*SR); x=np.asarray(x)*g; n=min(len(x),len(B)-i); a=(p+1)*np.pi/4; B[i:i+n,0]+=x[:n]*np.cos(a)*1.3; B[i:i+n,1]+=x[:n]*np.sin(a)*1.3
def env(d,a=.004,k=5): t=T(d); return np.minimum(t/a,1)*np.exp(-t*k)
def zumbe(d,g=1):  # 60 Hz da rede + harmonicos
    t=T(d); s=sum(np.sin(2*np.pi*120*h*t+h)*v for h,v in((1,.6),(2,.45),(3,.3),(5,.22),(8,.12),(13,.07))); return (s+f(np.sign(np.sin(2*np.pi*120*t))*1.,2500,0)*.12)*g
def estala(g=1): t=T(.09); n=r.standard_normal(len(t)); return f(n,1800,0)*np.exp(-t*70)*g+np.sin(2*np.pi*190*t)*np.exp(-t*45)*g*.7
def golpe(d,g=1): x=zumbe(d)*np.exp(-T(d)*2.2/d)*.5*g; e=estala(g*.7); n=min(len(e),len(x)); x[:n]+=e[:n]; k=int(.01*SR); x[-k:]*=np.linspace(1,0,k); return x
def vento(d,pico,g=1):
    t=T(d); n=r.standard_normal(len(t)); u=t/d; e=np.where(u<pico,(u/pico)**2.4,np.maximum(0,1-(u-pico)/(1-pico))**2.2); L=f(n,900); H=f(n,1200,6500); return (L*1.1+H*.5*e)*e*g
def tinge(fq,d=1.4): t=T(d); return sum(np.sin(2*np.pi*fq*m*t)*np.exp(-t*k)*v for m,k,v in((1,4,1),(2.76,7,.5),(5.4,11,.28),(8.9,16,.12)))*np.minimum(t/.001,1)
# --- efeitos na imagem ---
base=zumbe(6.0)*np.interp(T(6.0),[0,.4,5.3,5.6,6],[.0,1,1,0,0]); poe(E,0,base,.035)
for a,d,g in[(.12,.22,.9),(.5,.16,.7),(1.25,.3,1),(2.05,.12,.5),(2.75,.26,.9),(4.5,.1,.4)]: poe(E,a,golpe(d+.05),g*.42,r.uniform(-.3,.3))
poe(E,5.25,vento(.75,.98),.3)
for t in(6.0,16.22): poe(E,t,estala(),.7); poe(E,t,golpe(.5),.45); poe(E,t,zumbe(1.9)*np.interp(T(1.9),[0,.05,1.5,1.9],[0,1,1,0]),.055)
poe(E,7.1,vento(1.05,.85),.62)
for k in range(5):
    poe(E,8+k,golpe(.22),.3,(-1)**k*.3); poe(E,8+k+.42,vento(.75,.72),.55,(-1)**k*.35)
mac=f(r.standard_normal(int(2.45*SR)),500,5200)*(1+.25*f(r.standard_normal(int(2.45*SR)),9)*20)*np.interp(T(2.45),[0,.06,2.25,2.45],[0,1,1,0]); poe(E,13.08,mac,.085)
for t,q in((13.02,3100),(15.45,2350),(15.62,3520),(16.12,2790)): poe(E,t,tinge(q),.13,r.uniform(-.4,.4))
poe(E,15.4,vento(.8,.5),.22); poe(E,16.95,vento(1.1,.72),.7)
for t in(18.0,18.5,19.0): poe(E,t,golpe(.3),.5); poe(E,t,estala(),.4)
poe(E,19.5,np.concatenate([golpe(.06)for _ in range(6)]),.22)
poe(E,18,zumbe(4.25),.022); poe(E,22.25,estala(),.9); t_=T(.3); poe(E,22.25,np.sin(2*np.pi*(90-120*t_)*t_)*np.exp(-t_*14),.5)
# --- musica --- (re menor: Dm Bb F C)
no=lambda m:440*2**((m-69)/12)
def bumbo(g=1): t=T(.42); return (np.sin(2*np.pi*(48*t+ (150-48)/38*(1-np.exp(-38*t))))*np.exp(-t*7.5)+f(r.standard_normal(len(t)),2500,0)*np.exp(-t*220)*.25)*g
def palma(): t=T(.3); n=f(r.standard_normal(len(t)),900,4800); return n*(np.exp(-t*17)+.6*np.exp(-((t-.012)/.004)**2)+.6*np.exp(-((t-.024)/.004)**2))
def chim(k=60): t=T(.12); return f(r.standard_normal(len(t)),7500,0)*np.exp(-t*k)
def serra(m,d,corte,det=.007): t=T(d); s=sum(((t*no(m)*(1+q*det)+r.random())%1)*2-1 for q in(-1,0,1))/3; return f(s,corte)
B=.5; C=[(38,[62,65,69,76]),(34,[62,65,70,77]),(41,[60,65,69,72]),(36,[60,64,67,74])]
# intro: pulso que falha
for b,g in((0,.9),(1,.5),(2,.9),(4,.9),(5,.5),(6,.9),(8,.9)): poe(M,b*B,f(bumbo(),160),.55*g)
x=serra(38,5.4,240)*np.interp(T(5.4),[0,2,5,5.4],[0,.5,1,0]); poe(M,0,x,.25)
side=np.ones(len(M))
def toca(ini,fim,cheio=1):
    b=ini; i=0
    while b<fim-1e-6:
        c,ac=C[int((b-ini)//2)%4]; t0=int(b*SR)
        poe(M,b,bumbo(),.85*cheio); u=np.arange(int(.32*SR))/(.32*SR); side[t0:t0+len(u)]=.35+.65*u**1.3
        if i%2: poe(M,b,palma(),.42*cheio)
        for h in range(4): poe(M,b+h*.125,chim(35 if h==2 else 75),(.16 if h==2 else .07)*cheio,.25*(-1)**h)
        for h,o in((.25,0),(.375,12)): poe(Q,b+h,serra(c+o,.13,750)*env(.13,.004,9),.75)
        for h in range(4): q=ac[(i*4+h*3)%4]+12*(h%2); y=serra(q,.22,3200,.004)*env(.22,.002,16); poe(Q,b+h*.125,y,.28,.5*(-1)**h); poe(Q,b+h*.125+.375,y,.1,-.5*(-1)**h)
        if i%4==0:
            for q in ac: y=serra(q,2.05,1500)*np.interp(T(2.05),[0,.03,1.9,2.05],[0,1,.8,0]); poe(Q,b,y,.12,(q%5-2)/3)
        b+=B; i+=1
Q=np.zeros_like(M)
toca(6,13); 
# bancada: so acorde e pulso
for q in C[1][1]: poe(M,13,serra(q,3.2,900)*np.interp(T(3.2),[0,.5,2.6,3.2],[0,1,1,0]),.1,(q%5-2)/3)
for k in range(6): poe(M,13+k*B,f(bumbo(),140),.4); poe(M,13+k*B+.25,chim(),.06)
sobe=f(r.standard_normal(int(.9*SR)),3000,0)*(T(.9)/.9)**3; poe(M,15.35,sobe,.12)
toca(16.25,17.7,.9)
for t in(18.0,18.5,19.0): poe(M,t,bumbo(),.95)
c,ac=C[0]; toca(19.0,21.0)
for q in ac+[50]: poe(Q,21,serra(q,1.6,1300)*env(1.6,.01,2.6),.2,(q%5-2)/3)
poe(M,21,bumbo(),.9); M+=Q*side[:,None]
ir=r.standard_normal((int(1.6*SR),2))*np.exp(-T(1.6)*3.6)[:,None]; ir[:,0]=f(ir[:,0],300,5000); ir[:,1]=f(ir[:,1],300,5000); ir/=np.sqrt((ir**2).sum(0))
def sala(x,g): return x+np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in(0,1)],1)*g
M=sala(M,.16); E=sala(E,.3); X=(M*.62+E*.95)[:N]; X=np.tanh(X*1.15); X[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]; X*=.89/np.abs(X).max()
grava(sys.argv[1],X)
E2=np.tanh(E[:N]); grava(sys.argv[1].replace('.wav','-efeitos.wav'),E2*.89/np.abs(E2).max())
for a in np.arange(0,D-.5,1): print(int(a),round(20*np.log10(np.sqrt((X[int(a*SR):int((a+1)*SR)]**2).mean())+1e-9),1),end=' | ')
