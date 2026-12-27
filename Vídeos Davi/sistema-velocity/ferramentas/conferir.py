"""Confere o video pronto contra a edicao. conferir.py <config.json> <video.mp4>"""
import sys,os,json,subprocess,numpy as np
AQ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));C=json.load(open(sys.argv[1]));M=json.load(open(f"{AQ}/public/{C['marcadores']}"));v=sys.argv[2]
seg=lambda p:p['t'] if 't' in p else M['fase']+p['b']*60/M['bpm']
i=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',v],capture_output=True).stdout);s=i['streams'][0];a,b=map(int,s['r_frame_rate'].split('/'));fps=a/b
for z in i['streams']:print(z['codec_name'],z.get('width',''),z.get('height',''),z['r_frame_rate'],f"{int(z.get('bit_rate',0))/1e6:.2f} Mbps",z['duration'])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vf','scale=96:96','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,'u1').reshape(-1,96,96).astype(float)
d=np.r_[0,np.abs(np.diff(x,axis=0)).mean((1,2))];L=x.mean((1,2));print(len(x),'quadros | parados',[int(k) for k in np.where(d[1:]<.02)[0]+1 if k/fps<C['fim']-.4],'| pretos antes da assinatura',[round(k/fps,2) for k in np.where(L<3)[0] if k/fps<seg(C['planos'][-1])-.05])
# ataque REAL da musica (nao a grade): maior subida de energia perto de cada corte
from scipy.signal import butter,sosfiltfilt
H=96;mu=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f"{AQ}/public/{C['musica']}",'-vn','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)[int(C.get('musica_de',0)*48000):]
def sobe(a,b):e=np.sqrt(np.convolve(np.add.reduceat(sosfiltfilt(butter(3,[a,b],'band',fs=48000,output='sos'),mu)**2,np.arange(0,len(mu),H))/H,np.ones(5)/5,'same'));l=np.log(e+1e-4);return np.r_[np.zeros(4),np.maximum(l[8:]-l[:-8],0),np.zeros(4)]
U=sobe(35,130)+sobe(200,1500)+sobe(3000,12000);TU=np.arange(len(U))*H/48000+.001;G=[]
for p in C['planos'][1:]:
    t=seg(p);i=(TU>t-.09)&(TU<t+.09);at=TU[i][U[i].argmax()] if i.any() else t;n=int(round(t*fps));w=range(max(1,n-6),min(len(d),n+7));k=max(w,key=lambda q:d[q]);z=next((j for j in range(k,min(len(d),k+25)) if d[j]<.25*d[k]),k+25);dif=(k/fps-at)*1000;G.append(dif)
    print(f"{t:6.2f} {p['id']:9s} {p.get('entra',''):14s} imagem {dif:+4.0f} ms do ataque | limpa {(z/fps-at)*1000:4.0f} ms depois")
print(f'media {np.mean(G):+.0f} ms (negativo = imagem antes do som)')
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vn','-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2);pico=np.abs(y).max();y=y.mean(1)
from scipy.io import wavfile
r,z=wavfile.read(f"{AQ}/public/{C['audio']}");z=z.mean(1)/32768;n=min(len(y),len(z))-4000;q=max(range(-3000,3001,8),key=lambda k:np.dot(y[4000:n-4000:7],z[4000+k:n-4000+k:7]));print(f'audio: atraso {-q/48:.1f} ms, pico {pico:.2f}')
