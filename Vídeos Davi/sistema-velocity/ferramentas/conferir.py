"""Confere o video pronto contra a edicao. conferir.py <config.json> <video.mp4>"""
import sys,os,json,subprocess,numpy as np
AQ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));C=json.load(open(sys.argv[1]));M=json.load(open(f"{AQ}/public/{C['marcadores']}"));v=sys.argv[2]
seg=lambda p:p['t'] if 't' in p else M['fase']+p['b']*60/M['bpm']
i=json.loads(subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',v],capture_output=True).stdout);s=i['streams'][0];a,b=map(int,s['r_frame_rate'].split('/'));fps=a/b
for z in i['streams']:print(z['codec_name'],z.get('width',''),z.get('height',''),z['r_frame_rate'],f"{int(z.get('bit_rate',0))/1e6:.2f} Mbps",z['duration'])
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vf','scale=96:96','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout,'u1').reshape(-1,96,96).astype(float)
d=np.r_[0,np.abs(np.diff(x,axis=0)).mean((1,2))];L=x.mean((1,2));print(len(x),'quadros | parados',[int(k) for k in np.where(d[1:]<.02)[0]+1 if k/fps<C['fim']-.4],'| pretos antes da assinatura',[round(k/fps,2) for k in np.where(L<3)[0] if k/fps<seg(C['planos'][-1])-.05])
B=np.array([M['fase']+k*30/M['bpm'] for k in range(-12,200)])
for p in C['planos'][1:]:
    t=seg(p);n=int(np.ceil(t*fps-3e-3));w=range(max(1,n-5),min(len(d),n+6));k=max(w,key=lambda q:d[q]);print(f"{t:6.2f} {p['id']:9s} {p.get('entra',''):14s} pico de mudanca {k-n:+d} q | meia batida mais perto {(t-B[np.abs(B-t).argmin()])*1000:+.0f} ms | luz {L[max(0,n-1)]:.0f}->{L[n]:.0f}")
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',v,'-vn','-ac','2','-ar','48000','-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2);pico=np.abs(y).max();y=y.mean(1)
from scipy.io import wavfile
r,z=wavfile.read(f"{AQ}/public/{C['audio']}");z=z.mean(1)/32768;n=min(len(y),len(z))-4000;q=max(range(-3000,3001,8),key=lambda k:np.dot(y[4000:n-4000:7],z[4000+k:n-4000+k:7]));print(f'audio: atraso {-q/48:.1f} ms, pico {pico:.2f}')
