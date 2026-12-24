"""python3 som.py <musica.wav desde o 0 s do filme> <pasta_sfx> <saida> -> musica/efeitos/mix.wav (48 kHz)
Efeitos reais: Mixkit (número = id em assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3) + HyperFrames (passa-reto/film/assets/sfx)."""
import sys,subprocess,numpy as np,scipy.signal as sg,scipy.io.wavfile as wf
SR=48000;BT,O=.41958,1.512;T=lambda b:O+BT*b;NQ=round(24*T(58.6));N=int(NQ/24*SR);SX='../../passa-reto/film/assets/sfx/';MK=sys.argv[2]+'/'
def ler(f):
    f=SX+f+'.mp3' if isinstance(f,str) and '/' not in f else MK+f'{f}.mp3' if not isinstance(f,str) else f
    return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','48000','-ac','2','-f','f32le','-'],capture_output=True,check=True).stdout,'f4').reshape(-1,2).astype(float)
flt=lambda x,f,t:sg.sosfiltfilt(sg.butter(3,f,t,fs=SR,output='sos'),x,axis=0)
nm=lambda x:x/np.abs(x).max()
t=np.arange(N)/SR;m=ler(sys.argv[1]);m=np.vstack([m,np.zeros((N,2))])[:N];fx=np.zeros((N,2))
def poe(k,b,db,ini=0,dur=None,pico=False,fi=.01,fo=.25,pan=0,lp=None):
    """efeito k no tempo b; pico=True alinha o pico do som com a imagem"""
    x=nm(ler(k));x=x[int(ini*SR):][:int(dur*SR) if dur else None].copy()
    if lp:x=nm(flt(x,lp,'low'))
    n=len(x);a=int(min(fi*SR,n/2));z=int(min(fo*SR,n/2));x[:a]*=np.linspace(0,1,a)[:,None];x[n-z:]*=np.linspace(1,0,z)[:,None]
    i=int(T(b)*SR)-(int(np.argmax(np.abs(x).max(1))) if pico else 0);j=max(0,-i);i=max(0,i);x=x[j:j+N-i]*10**(db/20)*np.array([1-max(0,pan),1+min(0,pan)]);fx[i:i+len(x)]+=x
# rua à noite, luz, porta
poe(2678,-3.6,-24,20,3.6,fi=.05,fo=1.2);poe(2585,0,-7,pico=True);poe('impact-bass-1',0,-6,pico=True);poe(2602,.0,-19,dur=1.2)
poe(200,-3.35,-13,dur=.5,fo=.1);poe(201,-2.3,-7,pico=True);poe('impact-bass-1',-2.3,-8,pico=True);poe(1891,-2.1,-14,pico=True)
poe(200,2.5,-12,fo=.4)
poe(1296,2.4,-10,0,3.2,fi=.8,fo=1.2,lp=900);poe(403,3.5,-17,dur=2)
# arranca do chão
poe(1703,5,-4,pico=True,dur=6,fo=2);poe('impact-bass-2',5,-4,pico=True);poe(400,5.5,-12);poe(403,6.4,-13,dur=3)
poe(1721,5.2,-15,0,4,fi=.5,fo=1.5)
# cidade embaixo, vento crescendo até a nuvem
poe(2604,8.5,-9,pico=True);poe(1267,8.5,-13,2,3.2,fi=.4,fo=.8);poe(2408,11.9,-9,pico=True);poe('riser',13-4.0/1,-15,dur=1.7,fi=.6,fo=.03)
# acorda no céu
poe('impact-bass-2',13,-3,pico=True);poe(1286,13,-9,pico=True,fo=1.5);poe(1492,13.05,-10,pico=True)
poe(1267,13.5,-19,6,20,fi=1.5,fo=2);poe(2472,17,-29,8,8,fi=1.5,fo=2)
poe(1168,17,-14,pico=True)
for b,p in((21,-.4),(23,.4),(25,-.2)):poe('impact-bass-1',b,-11,pico=True,pan=p);poe(2604,b-.1,-13,pico=True,pan=p);poe(400,b+.1,-22,dur=2,pan=p)
# celulares
for i,b in enumerate((29,33,37)):poe(1492,b,-11,pico=True,pan=(-.3,.3,0)[i])
from json import load
for i,n in enumerate(('katraka','andrade','pecai')):
    d=load(open(f'img/telas/{n}/meta.json'))
    for q in d['taps']:
        s=(q['t']-d['t0'])/2.0;b=29+4*i+(s-4/24)/BT
        if 0<s<1.9:poe('click-soft',b,-11,pico=True)
# lojas passando por cima da câmera
for b,p in((41.0,-.5),(42.2,.5),(43.3,-.5),(44.4,0)):poe((2408,2604,1168,3024)[int(b)%4],b,-8,pico=True,pan=p)
# logo
poe('impact-bass-2',45,-4,pico=True);poe(1482,45,-13,pico=True);poe(1286,45.1,-13,pico=True,fo=2)
poe('impact-bass-1',50.6,-7,pico=True);poe(2585,50.6,-11,pico=True);poe(1267,50,-15,12,6,fi=1.2,fo=1.6)
# música sai da frente nas pancadas grandes e respira de volta
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9);at=t<23.4
g=np.ones(N)
for b,d in((5,.35),(13,.2)):x=t-T(b);g*=1-d*np.exp(-np.maximum(x,0)*4)*(x>=0)
mus=m*g[:,None]*10**((-14.5-rms(m[at]))/20);fx*=10**((-21-rms(fx))/20)
mx=mus+fx;k=10**((-1.6)/20)/max(1e-9,np.abs(np.tanh(mx*1.1)/1.1).max());f=lambda x:np.tanh(x*1.1)/1.1*min(k,1.4)
fim=np.ones(N);fim[-int(.5*SR):]=np.linspace(1,0,int(.5*SR));D=sys.argv[3]
for n,x in(('musica',mus),('efeitos',fx*1.6),('mix',mx)):wf.write(f'{D}/{n}.wav',SR,(f(x)*fim[:,None]).astype('f4'))
for a,z,n in((-3.6,0,'rua'),(0,5,'luz'),(5,8.5,'arranca'),(8.5,13,'sobe'),(13,17,'céu'),(17,21,'volta'),(21,29,'lojas'),(29,41,'celular'),(41,45,'voo'),(45,53,'logo'),(53,58.6,'fim')):
    s=slice(max(0,int(T(a)*SR)),int(T(z)*SR));print(f'{n:8s} mus {rms(mus[s]):6.1f} fx {rms(fx[s]):6.1f} mix {rms(f(mx[s])):6.1f}')
