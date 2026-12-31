import cv2,numpy as np,sys,subprocess
from scipy.signal import find_peaks
f,u=sys.argv[1],int(sys.argv[2]); cv2.setNumThreads(1); v=cv2.VideoCapture(f+".mp4"); fps=v.get(5); S=[]
for i in range(u):
    ok,x=v.read()
    if not ok: break
    S.append(cv2.resize(x,(64,64),interpolation=3).astype(float))
d=np.array([np.abs(a-b).mean() for a,b in zip(S,S[1:])]); c,_=find_peaks(d,height=max(22,3*np.median(d)),distance=int(fps*.12))
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",f+".mp4","-ac","1","-ar","22050","-t",str(u/fps),"-f","f32le","-"],capture_output=True).stdout,np.float32); n=512; E=np.array([np.abs(np.fft.rfft(a[i:i+1024]*np.hanning(1024))) for i in range(0,len(a)-1024,n)]); o=np.maximum(0,np.diff(np.log1p(E),axis=0)).sum(1); o-=o.mean(); r=np.correlate(o,o,"full")[len(o)-1:]; h=22050/n; L=np.arange(int(h*60/190),int(h*60/75)); b=60*h/L[np.argmax(r[L])]
g=np.array([s.mean() for s in S]); print(f,"%.1fs %dfps"%(len(S)/fps,fps),"viradas",len(c),"1a",round((c[0]+1)/fps,2) if len(c) else 0,"mediana",round(float(np.median(np.diff(c)))/fps,2) if len(c)>1 else 0,"s bpm~%d"%b,"claroes",int((g>215).sum()),"pretos",int((g<4).sum()))
