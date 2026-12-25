"""mede no MP4 pronto: distância de cada troca até o bumbo mais perto, quadro parado, volume"""
import cv2,sys,subprocess,numpy as np,edit as e
from scipy.signal import butter,sosfilt
f=sys.argv[1];c=cv2.VideoCapture(f);p=None;D=[]
while 1:
    o,a=c.read()
    if not o:break
    g=cv2.resize(a,(108,192),interpolation=cv2.INTER_AREA).astype(int);D.append(0 if p is None else np.abs(g-p).mean());p=g
D=np.array(D);y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
s=sosfilt(butter(2,[35,160],'band',fs=48000,output='sos'),y);v=np.sqrt(np.convolve(s*s,np.ones(288)/288,'full'))[:len(s)][::48]
print('quadros',len(D),'parados',[i for i in range(3,len(D)-20) if D[i]<.12]);P=list(e.INI[1:-1])+[e.FOGO]
for t in P:
    k=max(range(max(1,t-3),t+4),key=lambda i:D[i]);m=t/60*1000;w=v[int(m)-60:int(m)+75];d=w[10:]-w[:-10];j=int(d[:100].argmax());lo=w[max(0,j-25):j+1].min();h=lo+.3*(w[j:j+35].max()-lo);z=max(0,j-15)+int((w[max(0,j-15):]>=h).argmax());q=int(m)-60+z-6;print('previsto %d  maior salto %d (%.0f)  bumbo %+d ms'%(t,k,D[k],k/60*1000-q))
