"""python3 som.py <musica inteira.wav 48k> <pasta_sfx> <saida> -> musica/efeitos/mix.wav
Emenda: o filme começa no 1,79 s da música; no 28,9 pula pro 42,33 (32 batidas exatas, dentro da pausa) e vai até o fim.
Efeitos reais: Mixkit (id = assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3) + HyperFrames (passa-reto)."""
import sys,subprocess,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000;BT,O=.41958,1.512;T=lambda b:O+BT*b;NQ=round(24*T(107));N=int(NQ/24*SR);SX='../../passa-reto/film/assets/sfx/';MK=sys.argv[2]+'/'
def ler(f):
    f=SX+f+'.mp3' if isinstance(f,str) and '/' not in f else MK+f'{f}.mp3' if not isinstance(f,str) else f
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).astype(float)
flt=lambda x,f,t:sg.sosfiltfilt(sg.butter(3,f,t,fs=SR,output='sos'),x,axis=0);nm=lambda x:x/np.abs(x).max();t=np.arange(N)/SR
M0=ler(sys.argv[1]);A0,B=1.796,61;c=int((T(B)-.012)*SR);pu=int(32*BT*SR);m=np.zeros((N,2));a=M0[int(A0*SR):];m[:c]=a[:c];q=a[c+pu:][:N-c];m[c:c+len(q)]=q;x=int(.012*SR);k=np.linspace(0,1,x)[:,None];m[c:c+x]=a[c:c+x]*(1-k)+a[c+pu:c+pu+x]*k
fx=np.zeros((N,2));C={}
def poe(k,b,db,ini=0,dur=None,pico=False,fi=.01,fo=.25,pan=0,lp=None,vel=1):
    if k not in C:C[k]=nm(ler(k))
    x=C[k][int(ini*SR):][:int(dur*SR) if dur else None].copy()
    if vel!=1:x=sg.resample(x,int(len(x)/vel))
    if lp:x=nm(flt(x,lp,'low'))
    n=len(x);a=int(min(fi*SR,n/2));z=int(min(fo*SR,n/2));x[:a]*=np.linspace(0,1,a)[:,None];x[n-z:]*=np.linspace(1,0,z)[:,None]
    i=int(T(b)*SR)-(int(np.argmax(np.abs(x).max(1))) if pico else 0);j=max(0,-i);i=max(0,i);x=x[j:j+N-i]*10**(db/20)*np.array([1-max(0,pan),1+min(0,pan)]);fx[i:i+len(x)]+=x
# --- abertura (igual ao "Acorda lá em cima")
poe(2678,-3.6,-24,20,3.6,fi=.05,fo=1.2);poe(2585,0,-7,pico=True);poe('impact-bass-1',0,-6,pico=True);poe(2602,.0,-19,dur=1.2)
poe(200,-3.35,-13,dur=.5,fo=.1);poe(201,-2.3,-7,pico=True);poe('impact-bass-1',-2.3,-8,pico=True);poe(1891,-2.1,-14,pico=True);poe(200,2.5,-12,fo=.4)
poe(1296,2.4,-10,0,3.2,fi=.8,fo=1.2,lp=900);poe(403,3.5,-17,dur=2);poe(1703,5,-4,pico=True,dur=6,fo=2);poe('impact-bass-2',5,-4,pico=True);poe(400,5.5,-12);poe(403,6.4,-13,dur=3);poe(1721,5.2,-15,0,4,fi=.5,fo=1.5)
poe(2604,8.5,-9,pico=True);poe(1267,8.5,-13,2,3.2,fi=.4,fo=.8);poe(2408,11.9,-9,pico=True);poe('riser',9,-15,dur=1.7,fi=.6,fo=.03);poe('impact-bass-2',13,-3,pico=True);poe(1286,13,-9,pico=True,fo=1.5);poe(1492,13.05,-10,pico=True)
# --- cama de vento
poe(1267,13.5,-20,6,18,fi=1.5,fo=2);poe(1267,45,-22,4,6.6,fi=1,fo=.2);poe(1267,64,-19,2,14,fi=.1,fo=2);poe(1267,95,-21,8,5,fi=.4,fo=1.5)
# --- os "vum": um ar diferente em cada parede de nuvem, alternando os lados
AR=(2408,1492,2604,1168,1490,2608,1474,1489,2623 if 0 else 1493,1465)
for i,b in enumerate((17,18,19,20)):poe(AR[(i+2)%10],b,-9 if i else -6,pico=True,pan=(-.5,.5)[i%2],dur=1.6)
G=[21+4*i for i in range(10)]
for i,b in enumerate(G+[70,77,94.5]):
    l=(-.45,.45)[i%2];poe(AR[i%10],b,-5,pico=True,pan=l,dur=2.4);poe(3024 if i%2 else 2408,b-.05,-12,pico=True,pan=-l,dur=2.5,lp=1800);poe('impact-bass-1',b,-9,pico=True)
for i in range(10):poe(1491 if i%2 else 1490,23+4*i,-15,pico=True,pan=(.6,-.6)[i%2],dur=1.2);poe(1489,24.55+4*i,-13,pico=True,pan=(-.4,.4)[i%2],dur=1.5)
# --- cada mundo
a=21;poe(1311,a+.95,-8,pico=True);poe(1198,a+2.1,-9,pico=True);poe(156,a+1,-19,0,1.0)
a=25;[poe(400,a+j,-15,dur=1.0,pan=p,pico=True) for j,p in((1,-.3),(2,.3),(3,0))];poe(1348,a+.2,-17,pico=True)
a=29;poe(2364,a+2,-4,pico=True);poe('impact-bass-1',a+2,-12,pico=True);poe(3181,a+2.05,-10,.6,1.0,fo=.5)
a=33;[poe(1974,a+j,-7,.0,.8,pico=True,fo=.3) or poe('impact-bass-2',a+j,-11,pico=True) for j in(1,2,3)]
a=37;poe(1063,a+.1,-14,dur=1.6);poe(1049,a+1,-8,pico=True);poe(1064,a+1.5,-11);poe(1049,a+3,-7,pico=True);poe(1485 if 0 else 1064,a+2.7,-12)
a=41;[poe(535,a+j-.1,-13,.35*j,.28,fo=.08) for j in(0,1,2,3)];poe(729,a+.4,-13,0,1.4,fo=.3);[poe(2925,a+j,-13,pico=True,pan=p) for j,p in((.7,-.5),(1.6,.5),(2.4,-.2),(3.1,.4))]
a=45;poe(1311,a+1.05,-8,pico=True,vel=1.15);poe(1198,a+2.05,-8,pico=True);poe(3000,a+.5,-14)
a=49;poe(1703,a+1,-10,dur=1.4,pico=True,fo=.7);poe(759,a+1.05,-12,pico=True,dur=1.2);poe(2350,a+1.7,-14,dur=1.2,fo=.6);poe(871,a+3,-14)
a=53;[poe(2182,a+.55+i*.17+.45,-15+i*.5,pico=True,pan=(-.4,.4)[i%2],vel=.9+.05*i) for i in range(10)];poe(2182,a+2.4,-6,pico=True,vel=.75)
a=57;[poe(1331,a+j,-12,.4,.5,fi=.03,fo=.3,pan=p) for j,p in((0,0),(1,-.3),(2,.3),(3,0))]
# --- pausa: o fone fecha
poe('impact-bass-2',61,-7,pico=True,lp=500);poe(2472,61.1,-25,8,1.1,fi=.2,fo=.2);poe('riser',62.0,-15,dur=.85,fi=.4,fo=.02)
# --- túnel, tornado
poe('impact-bass-2',64,-2,pico=True);poe(1286,64,-8,pico=True,fo=1.5);poe(1486,64,-10,pico=True)
for i,b in enumerate((66,68)):poe(2408,b,-6,pico=True,pan=(-.3,.3)[i]);poe('impact-bass-1',b,-9,pico=True)
for i in range(11):poe(1491,64.6+i*.5,-18,pico=True,pan=(-.8,.8)[i%2],dur=.6)
for i,b in enumerate((70.8,72,74)):poe(1493,b,-11,pico=True,pan=(-.4,.4)[i%2])
poe('impact-bass-2',70,-5,pico=True);poe('riser',75.7-3.2,-19,dur=1.3,fi=.4,fo=.02)
# --- lojas: campainha de balcão e giro
for i,b in enumerate((77,79,81,83,85,87,89)):
    poe(1493 if i%2 else 1490,b,-8,pico=True,pan=(-.4,.4)[i%2]);poe('impact-bass-1',b,-8,pico=True);poe(931,b+.25,-19,pan=(.2,-.2)[i%2],vel=1+.04*(i%3))
poe(2585,92.4,-9,pico=True);poe(2585,94.2,-11,pico=True)
# --- logo
poe('impact-bass-2',94.5,-2,pico=True);poe(1286,94.5,-7,pico=True,fo=2);poe(1482,94.6,-12,pico=True);poe('impact-bass-1',101.2,-7,pico=True);poe(2585,101.2,-12,pico=True)
for i in range(10):poe(2925,95+i*.31,-20,pico=True,pan=(-.6,.6)[i%2])
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);g=np.ones(N)
for b,d in((5,.35),(13,.2),(64,.2),(94.5,.25)):x=t-T(b);g*=1-d*np.exp(-np.maximum(x,0)*4)*(x>=0)
mus=m*g[:,None]*10**((-14.5-rms(m[t<42]))/20);fx*=10**((-19-rms(fx))/20);mx=mus+fx;k=10**(-1.6/20)/max(1e-9,np.abs(np.tanh(mx*1.1)/1.1).max());f=lambda x:np.tanh(x*1.1)/1.1*min(k,1.4)
fim=np.ones(N);fim[-int(.7*SR):]=np.linspace(1,0,int(.7*SR));D=sys.argv[3]
for n,x in(('musica',mus),('efeitos',fx*1.6),('mix',mx)):wf.write(f'{D}/{n}.wav',SR,(f(x)*fim[:,None]).astype('f4'))
for a,z,n in((-3.6,5,'rua'),(5,13,'sobe'),(13,21,'céu'),*[(b,b+4,'mundo') for b in G],(61,64,'pausa'),(64,70,'túnel'),(70,77,'tornado'),(77,92.4,'lojas'),(92.4,94.5,'pausa2'),(94.5,107,'logo')):
    s=slice(max(0,int(T(a)*SR)),int(T(z)*SR));print(f'{n:8s}{a:5.1f} mus {rms(mus[s]):6.1f} fx {rms(fx[s]):6.1f} mix {rms(f(mx[s])):6.1f}')
