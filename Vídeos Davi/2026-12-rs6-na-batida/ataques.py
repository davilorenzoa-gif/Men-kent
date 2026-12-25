import sys,numpy as np,librosa,subprocess
f=sys.argv[1];subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-vn','-ar','44100',sys.argv[2]])
y,sr=librosa.load(sys.argv[2],sr=44100);print(sys.argv[2],'dur',len(y)/sr,'pico',abs(y).max())
from scipy.signal import butter,sosfiltfilt
for n,lo,hi in(('grave',30,130),('caixa',900,4000),('agudo',6000,14000)):
    z=sosfiltfilt(butter(3,[lo,hi],'band',fs=sr,output='sos'),y);w=int(sr*.004)
    e=np.sqrt(np.convolve(z*z,np.ones(w)/w,'same'))[::44];d=np.maximum(0,e[12:]-e[:-12]);d/=np.percentile(d,99.9);out=[];t=0
    while t<len(d):
        if d[t]>.28:
            j=t+int(np.argmax(d[t:t+90]));out.append((round((j+4)*44/sr,3),round(float(min(d[j],9)),1)));t=j+110
        else:t+=1
    print(n,' '.join(f'{a:.2f}:{b:.1f}' for a,b in out))
