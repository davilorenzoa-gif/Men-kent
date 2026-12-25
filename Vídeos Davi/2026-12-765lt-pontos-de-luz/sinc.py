"""Mede no MP4 pronto: quadro de cada corte/pancada x bumbo da música."""
import subprocess,sys,numpy as np
from scipy.signal import butter,sosfiltfilt
import edit
f=sys.argv[1]
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,192,108).astype(float)
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
s=sosfiltfilt(butter(3,[30,150],'band',fs=48000,output='sos'),y);e=np.sqrt(np.convolve(s*s,np.ones(480)/480,'same'))[::48];d=np.maximum(0,e[14:]-e[:-14]);D=np.abs(np.diff(v,axis=0)).mean((1,2))
print('quadros',len(v),'audio %.2f pico %.2f'%(len(y)/48000,abs(y).max()));m=v.mean((1,2));print('brilho médio mínimo depois da pancada: %.1f'%m[288:830].min())
for n,a,_,_,tp,_ in edit.SEG:
    j=a-4+int(D[a-5:a+4].argmax());t=(a if tp not in('corte',None) else j)/60*1000;i=int(t)
    print('%-7s %-6s grade %d medido %d  imagem-som %+d ms  forca %.2f'%(n,tp or 'pancada',a,j,round(t-(i-70+d[i-70:i+70].argmax()+4)),d[i-70:i+70].max()/d.max()))
