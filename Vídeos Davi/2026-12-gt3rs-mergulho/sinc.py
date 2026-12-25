"""Mede no MP4 pronto: quadro de cada chegada/pancada x bumbo da música, e o som."""
import subprocess,sys,importlib.util,os,numpy as np
from scipy.signal import butter,sosfiltfilt
sp=importlib.util.spec_from_file_location('ed',os.path.join(os.path.dirname(os.path.realpath(__file__)),'edit.py'));ed=importlib.util.module_from_spec(sp);sp.loader.exec_module(ed);P=ed.P
f=sys.argv[1]
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,192,108).astype(float)
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
s=sosfiltfilt(butter(3,[30,150],'band',fs=48000,output='sos'),y);e=np.sqrt(np.convolve(s*s,np.ones(480)/480,'same'))[::48];d=np.maximum(0,e[14:]-e[:-14]);D=np.r_[0,np.abs(np.diff(v,axis=0)).mean((1,2))];m=v.mean((1,2))
print('quadros',len(v),'audio %.2f'%(len(y)/48000),'brilho min (fora o fim) %.0f'%m[:780].min(),'parados',int((D[1:780]<.02).sum()))
for p in P[1:]:
    for k in('a','d0'):
        if k not in p:continue
        a=int(p[k]*2);j=a-6+int(D[a-6:a+7].argmax());i=int(a/60*1000);w=70
        print('%-8s %-3s quadro %d  maior mudança %d  corte-som %+d ms  força %.2f'%(p['n'],k,a,j,round(i-(i-w+d[i-w:i+w].argmax()+4)),d[i-w:i+w].max()/d.max()))
