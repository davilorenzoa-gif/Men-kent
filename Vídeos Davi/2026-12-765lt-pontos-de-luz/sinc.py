import subprocess,numpy as np
from scipy.ndimage import uniform_filter1d
f='fim/mclaren-765lt-pontos-de-luz.mp4'
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=108:192','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,192,108).astype(float)
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32)
w=np.sqrt(np.convolve(y*y,np.ones(240)/240,'same'))[::48];D=np.abs(np.diff(v,axis=0)).mean((1,2));print('quadros',len(v),'audio',len(y)/48000,'pico',abs(y).max())
o=[]
for k in range(15):
    i=181+45*k;j=i-5+int(D[i-6:i+4].argmax())+0;tv=j/60*1000
    s=np.maximum.accumulate(w[int(tv)-90:int(tv)+110]);b=w[int(tv)-90:int(tv)-50].max();a=int(tv)-90+np.flatnonzero(s>max(1.5*b,.3*s.max()))[0]
    o.append((j-i,round(tv-a)))
print('(quadro fora da grade, ms entre imagem e som):',o)
