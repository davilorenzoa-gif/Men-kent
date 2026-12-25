"""Som da 2.0: música do vídeo de referência + vento em cada troca + grave nas pancadas fortes + estalo de encaixe na montagem (tudo sintetizado).
python3 som2.py ref.mp4 sai.wav"""
import subprocess as sp,numpy as np,sys
from scipy.signal import butter,sosfilt,fftconvolve
R=48000;a=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
n=int(16.35*R);a=a[:n];t=np.arange(n)/R;G=lambda k:1.84+.8403*k;r=np.random.default_rng(7)
mus=a*(np.clip((16.30-t)/.55,0,1)**1.4)[:,None];fx=np.zeros((n,2));duck=np.ones(n)
def poe(x,t0,g,pan=None):
    i=int(t0*R);j=max(0,-i);i=max(0,i);m=min(len(x)-j,n-i);p=np.linspace(*(pan or (0,0)),len(x))[j:j+m];y=x[j:j+m]*g;fx[i:i+m,0]+=y*np.sqrt((1-p)/2);fx[i:i+m,1]+=y*np.sqrt((1+p)/2)
def vento(d,pico,f0,f1):
    """ruído que abre até o pico (na troca) e fecha"""
    m=int(d*R);u=np.arange(m)/m;x=r.normal(0,1,m);o=np.zeros(m);S=np.zeros((2,2));B=960
    for k in range(0,m,B):
        q=u[k];f=f0+(f1-f0)*np.exp(-((q-pico)/.22)**2);s=butter(2,[f*.6,f*1.6],'band',fs=R,output='sos');z=np.zeros((s.shape[0],2)) if k==0 else z;o[k:k+B],z=sosfilt(s,x[k:k+B],zi=z)
    e=np.where(u<pico,(u/pico)**2.6,np.exp(-(u-pico)/.13));return o/np.abs(o).max()*e*np.clip((1-u)/.05,0,1)
def grave(d=.75):
    u=np.arange(int(d*R))/R;f=36+58*np.exp(-u/.07);return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/R))*np.exp(-u/.24)*np.clip(u/.004,0,1)
def clique(f):u=np.arange(int(.16*R))/R;return (sum(np.sin(2*np.pi*f*k*u)*np.exp(-u/(.035/k)) for k in(1,1.52,2.33,3.1))/3+r.normal(0,1,len(u))*np.exp(-u/.006)*.6)
for k,g,l in [(0,1,0),(1,.8,0),(2,.75,1),(3,.75,1),(4,.7,1),(6,1,0),(7,.75,1),(8,.6,-1),(9,.7,1),(10,.8,0),(12,1,0),(13,.75,1),(14,.7,1),(15,.7,1),(16,1,0)]:poe(vento(.80,.56,350,2600 if l==0 else 1900),G(k)-.45,.50*g,(.7*l,-.7*l) if l else None)
poe(vento(.6,.6,300,2200),G(11.5)-.36,.4);poe(vento(.62,.55,250,1500),0,.35)
for k,g in [(0,.85),(2,.45),(4,.45),(6,.95),(9,.45),(12,.95),(14,.5),(16,1.1)]:
    poe(grave(1.0 if k==16 else .7),G(k),.62*g);duck*=1-.30*g/1.1*np.exp(-np.maximum(t-G(k),0)/.14)*(t>=G(k)-.004)
for b,f in((.74,620),(1.09,760),(1.45,540),(1.66,430)):poe(clique(f),b,.30);poe(grave(.3),b,.26)
y=mus*.80*duck[:,None]+fx;print('pico',np.abs(y).max());sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','pcm_f32le',sys.argv[2]],input=y.astype(np.float32).tobytes())
