"""musica inteira de uma vez: um trecho continuo do arquivo, sem emenda; so um fade no fim"""
import subprocess,numpy as np,wave
from plano import *
r=44100; t0=3.87-4*.47312; n=FIM*r//60
x=np.frombuffer(subprocess.run("ffmpeg -v error -i ../e5/mu/full.mp4 -t 40 -ac 2 -ar 44100 -f f32le -".split(),capture_output=True).stdout,np.float32).reshape(-1,2); a=int(t0*r); y=x[a:a+n].copy()
y[:441]*=np.linspace(0,1,441)[:,None]; k=int(52*.47312*r); y[k:]*=(np.cos(np.linspace(0,np.pi/2,n-k))**1.6)[:,None]
print(len(y)/r,abs(y).max()); w=wave.open("som.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(r); w.writeframes((np.clip(y,-1,1)*32767).astype(np.int16).tobytes()); w.close()
