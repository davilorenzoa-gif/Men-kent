import subprocess,numpy as np,scipy.signal as sg
R=44100;N=int(1078/60*R)
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','in.mp4','-f','f32le','-ac','2','-ar',str(R),'-'],capture_output=True).stdout,'f4').reshape(-1,2)[:N].copy().astype(float)
rng=np.random.default_rng(3);t=np.arange(N)/R;fx=np.zeros((N,2));P=.7143
def vento(fim,dur,g,cauda=.18):
    m=(t>fim-dur)&(t<fim+cauda);x=t[m]-fim;n=rng.normal(size=(m.sum(),2));o=np.zeros_like(n)
    env=np.where(x<0,np.exp(x/(dur*.28)),np.exp(-x/.06))
    for lo,hi,c in((200,700,0),(700,2200,.5),(2200,6000,1)):
        s=sg.butter(2,[lo,hi],'band',fs=R,output='sos');p=np.clip(1+x/dur,0,1);w=np.exp(-((p-c)/.45)**2);o+=sg.sosfilt(s,n,axis=0)*w[:,None]
    fx[m]+=o*env[:,None]*g
vento(2.18,1.05,.75);vento(1.12,.35,.16)
for k,g in((9,.40),(14,.40),(20,.35)):vento(2.18+k*P,.5,g)
y=a*.93+fx*.5;y=np.tanh(y*1.0)/np.tanh(1.0)*.97 if abs(y).max()>1 else y
y[-1300:]*=np.linspace(1,0,1300)[:,None]
y*=.97/abs(y).max()
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(R),'-i','-','som.wav'],input=y.astype('f4').tobytes());print(abs(y).max())
