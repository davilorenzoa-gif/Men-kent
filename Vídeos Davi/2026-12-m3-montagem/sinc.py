"""mede no MP4 pronto: hora do maior salto de imagem em cada troca x ataque da batida na faixa, quadros parados, saltos fora da grade. python3 sinc.py video.mp4"""
import cv2,sys,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt
f=sys.argv[1];c=cv2.VideoCapture(f);p=None;D=[]
while 1:
    o,a=c.read()
    if not o:break
    g=cv2.resize(a,(108,192),interpolation=cv2.INTER_AREA).astype(int);D.append(0 if p is None else np.abs(g-p).mean());p=g
D=np.array(D);y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
def env(b):
    s=sosfiltfilt(butter(2,b,'band',fs=48000,output='sos'),y);return np.sqrt(np.convolve(s*s,np.ones(240)/240,'same'))[::48]
E=[env([35,140]),env([1500,9000])];print('quadros',len(D),'parados',[i for i in range(3,len(D)-25) if D[i]<.10])
G=lambda k:1.84+.8403*k
for n,t in [('montagem %d'%i,x) for i,x in enumerate((.80,1.09,1.45,1.66))]+[('k%d'%k,G(k)) for k in range(17)]+[('meia',4.78),('meia',8.13),('meia',11.49)]:
    m=int(t*1000);r=[]
    for e in E:
        w=e[m-90:m+90];d=w[12:]-w[:-12];j=int(d.argmax());r.append('%+d (x%.1f)'%(j+6-90,w[j+12]/(w[j]+1e-4)))
    q=int(t*60);k=max(range(max(1,q-9),min(len(D),q+10)),key=lambda i:D[i]);print('%-11s %.2f s | grave %s ms, agudo %s ms | maior salto %+d ms (%.0f)'%(n,t,*r,k/60*1000-m,D[k]))
