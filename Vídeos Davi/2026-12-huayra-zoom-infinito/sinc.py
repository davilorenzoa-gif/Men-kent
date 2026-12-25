"""Mede no MP4 pronto: a imagem para (chegada do mergulho) x bumbo da música, e o nível do som."""
import subprocess,sys,numpy as np
from scipy.signal import butter,sosfiltfilt
import edit
f=sys.argv[1]
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,192,108).astype(float)
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
s=sosfiltfilt(butter(3,[30,150],'band',fs=48000,output='sos'),y);e=np.sqrt(np.convolve(s*s,np.ones(480)/480,'same'))[::48];d=np.maximum(0,e[14:]-e[:-14]);D=np.r_[0,np.abs(np.diff(v,axis=0)).mean((1,2))];m=v.mean((1,2))
print('quadros',len(v),'audio %.2f pico %.2f'%(len(y)/48000,abs(y).max()),'brilho %.0f-%.0f'%(m.min(),m.max()),'parados',int((D[1:]<.02).sum()))
print('emenda fim->começo %.1f'%np.abs(v[-1]-v[0]).mean())
for a in edit.CH[1:]+[edit.VOLTA[1]]:
    # quadro em que o movimento despenca
    r=D[a-6:a+7];j=a-6+int(np.argmax(r[:-1]-r[1:]))+1;i=int(a/60*1000)
    print('chegada %d medido %d  imagem-som %+d ms  forca %.2f'%(a,j,round(j/60*1000-(i-70+d[i-70:i+70].argmax()+4)),d[i-70:i+70].max()/d.max()))
