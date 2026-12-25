"""Som do edit: a faixa do vídeo de referência (@akaryu.media, 0 a 15,3 s) + cauda. python3 som.py ref.mp4 sai.wav"""
import subprocess as sp,numpy as np,sys
a=np.frombuffer(sp.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
n=int(16.35*48000);a=a[:n];t=np.arange(len(a))/48000;e=np.clip((16.30-t)/.55,0,1)**1.4
print('pico',abs(a).max(),[round(float(np.sqrt((a[int(x*48000):int((x+.1)*48000)]**2).mean())),3) for x in np.arange(15,16.3,.1)]);a*=e[:,None]
sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','pcm_f32le',sys.argv[2]],input=a.astype(np.float32).tobytes())
