import subprocess,numpy as np
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
a=np.frombuffer(subprocess.run('ffmpeg -v error -i in.mp4 -ac 1 -ar 44100 -f f32le -'.split(),capture_output=True).stdout,'f4');sr=44100;n=441
w=np.hanning(2048);S=np.array([np.abs(np.fft.rfft(a[i:i+2048]*w)) for i in range(0,len(a)-2048,n)]);f=np.fft.rfftfreq(2048,1/sr);t=(np.arange(len(S))*n+1024)/sr
fig,ax=plt.subplots(6,1,figsize=(28,20),sharex=True)
ax[0].plot(np.arange(len(a))[::20]/sr,a[::20],lw=.4)
E={}
for i,(lo,hi,nm) in enumerate(((30,140,'grave'),(140,1200,'medio-grave'),(1200,5000,'voz/palma'),(5000,15000,'agudo'))):
    e=20*np.log10(S[:,(f>=lo)&(f<hi)].mean(1)+1e-3);E[nm]=e;ax[i+1].plot(t,e);ax[i+1].set_title(nm);ax[i+1].set_ylim(e.max()-40,e.max()+2)
ax[5].imshow(20*np.log10(S[:,:240].T+1e-2),origin='lower',aspect='auto',extent=[t[0],t[-1],0,f[240]],vmin=-20,vmax=45)
for x in ax:
    x.set_xticks(np.arange(0,18.3,.5));x.set_xlim(0,18.3)
    for k in range(-3,23):x.axvline(2.18+k*.7143,color='r' if k%4==0 else 'orange',lw=1.2 if k%4==0 else .6)
plt.tight_layout();plt.savefig('mus.png',dpi=65)
print('compasso: grave/medio/voz/agudo (dB medios por batida)')
for k in range(-3,23):
    s=(t>=2.18+k*.7143)&(t<2.18+(k+1)*.7143)
    if s.any():print(k,'%.2f'%(2.18+k*.7143),*['%5.1f'%v[s].mean() for v in E.values()])
