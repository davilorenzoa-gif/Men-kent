import cv2,numpy as np,subprocess
S='/tmp/claude-0/s/511899159780/scratchpad/'
c=cv2.VideoCapture(S+'entrega/clark-igual.mp4'); F=[];H=[];P=[]
while True:
    ok,f=c.read()
    if not ok: break
    f=cv2.resize(f,(90,90),interpolation=3); F.append(np.float32(f)); H.append(cv2.cvtColor(f,cv2.COLOR_BGR2HSV)[...,1].mean()); g=F[-1].mean(2); P.append(np.percentile(g,[5,50,95]))
F=np.array(F); d=np.abs(np.diff(F,axis=0)).mean((1,2,3)); P=np.array(P); H=np.array(H)
C=[0,1338,1430,1487,1535,1579,1614,1625,1637,1671,1715,1757,1794,1819,1852,1900,1944,1979,1990,2002,2036,2080,2122,2160,2184,2214,2467]
for a,b in zip(C,C[1:]):
    n=b-a; m=d[a:b-1]; t=lambda x,y:round(float(m[int(n*x):max(int(n*y),int(n*x)+1)].mean()),1); print(a,round(a/60,2),'dur',round(n/60,2),'mov ini/meio/fim',t(0,.2),t(.35,.65),t(.8,1),'luz p5/50/95',P[a:b].mean(0).round().astype(int).tolist(),'sat',int(H[a:b].mean()))
print('cortes na fala',[i+1 for i in range(1337) if d[i]>18])
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',S+'entrega/clark-igual.mp4','-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32)
h=220; E=np.array([np.abs(np.fft.rfft(a[i:i+1024]*np.hanning(1024)))[:200] for i in range(0,len(a)-1024,h)]); o=np.maximum(np.diff(np.log1p(E),axis=0),0).sum(1); fr=22050/h
for x,y in ((0,22),(22.3,36.9)):
    s=o[int(x*fr):int(y*fr)]; s=s-s.mean(); ac=np.correlate(s,s,'full')[len(s)-1:]; L=np.arange(int(fr*60/200),int(fr*60/60)); k=L[np.argsort(-ac[L])[:5]]; print(x,y,'bpm candidatos',[round(60*fr/v,1) for v in k])
low=E[:,:7].sum(1); pk=[i for i in range(3,len(low)-3) if low[i]==low[i-3:i+4].max() and low[i]>np.percentile(low,93)]; print('graves',[round(i/fr*60) for i in pk if i/fr>22][:60])
