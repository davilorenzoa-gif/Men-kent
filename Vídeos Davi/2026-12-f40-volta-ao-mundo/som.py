# música do 4º compasso antes da entrada do bumbo: batida 0 do edit = 6,371 s da faixa; som de vento sintetizado nas trocas
import numpy as np,subprocess,edit as e
from scipy.signal import butter,sosfilt
sr=48000;n=int(e.N/60*sr);raw=subprocess.run(['ffmpeg','-v','error','-ss',str(e.T0),'-i','../src2/byuz14_7644604009826880790.mp4','-vn','-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout
y=np.frombuffer(raw,np.float32).reshape(-1,2)[:n].astype(float).copy();y/=np.abs(y).max();r=np.random.default_rng(3)
def vento(t,ant,dep,g):
    a=int((t/60-ant)*sr);m=int((ant+dep)*sr);u=np.arange(m)/sr;v=np.where(u<ant,(u/ant)**2.2,np.exp(-(u-ant)/(dep*.35)));w=sosfilt(butter(2,[350,3800],'band',fs=sr,output='sos'),r.normal(0,1,m));w/=np.abs(w).max();k=np.linspace(-.5,.5,m);y[a:a+m]+=(w*v*g)[:,None]*np.stack([.7-k,.7+k],1)
for t in(e.B(7),e.B(15),e.B(17)):vento(t,.22,.25,.2)
def fogo(t):
    a=int(t/60*sr);m=int(.5*sr);u=np.arange(m)/sr;w=sosfilt(butter(2,[60,1400],'band',fs=sr,output='sos'),r.normal(0,1,m));w/=np.abs(w).max();y[a:a+m]+=(w*np.exp(-u/.07)*.45)[:,None]
fogo(e.FOGO)
f=int(.6*sr);y[-f:]*=np.linspace(1,0,f)[:,None]**1.3;y[:480]*=np.linspace(0,1,480)[:,None]
y.astype(np.float32).tofile('som.f32')
