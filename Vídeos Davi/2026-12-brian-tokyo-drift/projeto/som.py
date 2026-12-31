"""Monta som.wav a partir de mu/full.mp4: sino, 8 compassos com voz, sino de despedida (22 batidas)."""
import subprocess,numpy as np,wave
r=44100; x=np.frombuffer(subprocess.run("ffmpeg -v error -i mu/full.mp4 -t 40 -ac 2 -ar 44100 -f f32le -".split(),capture_output=True).stdout,np.float32).reshape(-1,2)
p,o=.47312,3.87; L=int(27.44*r); y=np.zeros((L,2),np.float32); X=int(.008*r); pre=int(.004*r)
def poe(t0,src,dur,g,fo=None):
    a=max(int(src*r)-pre,0); n=int(dur*r)+X; s=x[a:a+n].copy()*g; f=np.ones(len(s)); fo=fo or X
    f[:X]*=np.linspace(0,1,X); f[-fo:]*=np.linspace(1,0,fo); d=int(t0*r)-pre; k=max(-d,0); e=min(L-max(d,0),len(s)-k); y[max(d,0):max(d,0)+e]+=(s*f[:,None])[k:k+e]
g=10**(5.5/20)
poe(0,o-4*p,4*p,g); poe(4*p,o+12*p,32*p,1); poe(36*p,o+44*p,.75,.9,int(.6*r))
for t,n in((36,8),(44,8),(52,6.2)): poe(t*p,o-8*p,n*p,g)
k=int(1.6*r); y[-k:]*=np.linspace(1,0,k)[:,None]**1.5; y=np.clip(y*min(1,.97/abs(y).max()),-1,1)
w=wave.open("som.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(r); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
