import subprocess,sys,numpy as np
sr,hop,win=22050,256,1024
a=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",sys.argv[1],"-vn","-ac","1","-ar",str(sr),"-f","f32le","-"],capture_output=True).stdout,np.float32)
F=np.array([np.abs(np.fft.rfft(a[i:i+win]*np.hanning(win)))[:60] for i in range(0,len(a)-win,hop)])  # graves (<1.3kHz)
fl=np.maximum(0,np.diff(np.log1p(F),axis=0)).sum(1); fr=sr/hop
best=None
for bpm in np.arange(142.0,148.0,0.02):
  P=60/bpm
  for ph in np.arange(0,P,0.005):
    t=np.arange(ph,59,P); idx=(t*fr).astype(int); s=fl[idx].sum()
    if best is None or s>best[0]: best=(s,bpm,ph)
print('bpm %.2f fase %.3f'%best[1:])
bpm,ph=best[1],best[2];P=60/bpm
# força por posição no compasso (4 batidas) e por colcheia
t=np.arange(ph,59,P/2); idx=(t*fr).astype(int); v=fl[idx]
print('força por colcheia no compasso:',[round(float(v[k::8].mean()),1) for k in range(8)])
# RMS por meia batida pra ver seções
r=[float(np.sqrt((a[int(x*sr):int((x+P)*sr)]**2).mean())) for x in np.arange(ph,59,P)]
for k in range(0,len(r),8): print('%5.2fs'%(ph+k*P),' '.join('%3d'%(x*1000) for x in r[k:k+8]))
