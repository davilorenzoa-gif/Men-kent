import subprocess,numpy as np,edit
from scipy.signal import butter,sosfiltfilt
f='rs6-na-batida.mp4'
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=54:96','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout,np.uint8).reshape(-1,96,54).astype(float)
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32)
z=sosfiltfilt(butter(3,[30,130],'band',fs=44100,output='sos'),y);w=176;e=np.sqrt(np.convolve(z*z,np.ones(w)/w,'same'))[::44];d=np.maximum(0,e[12:]-e[:-12])
D=np.abs(np.diff(v,axis=0)).mean((1,2))
print('quadros',len(v),'pico audio',abs(y).max().round(2))
for i in edit.INI[1:]:
    j=i-6+int(np.argmax(D[i-7:i+6]));tv=j/60;c=int(tv*1000/ .9977);s=d[max(0,c-120):c+120];ta=(max(0,c-120)+np.argmax(s)+4)*44/44100
    print(f'corte {tv:6.3f}  bumbo {ta:6.3f}  dif {1000*(tv-ta):+5.0f} ms  forca {s.max()/np.percentile(d,99.9):.2f}')
