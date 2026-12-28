"""Acha BPM, batidas, golpes, bumbo, caixa e mudancas de intensidade. Escreve marcadores.json e um grafico pra conferir.
musica.py <musica ou video> <saida.json> [fase_s bpm]   (fase e bpm na mao, se o automatico errar)"""
import sys,json,subprocess,numpy as np,librosa,cv2
arq,sai=sys.argv[1:3];SR=22050;H=256
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',arq,'-vn','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,'f4')
S=np.abs(librosa.stft(x,n_fft=2048,hop_length=H));fr=librosa.fft_frequencies(sr=SR,n_fft=2048);t=lambda f:librosa.frames_to_time(f,sr=SR,hop_length=H)
def picos(a,b,d=1.2,w=.12):
    e=np.log1p(S[(fr>=a)&(fr<b)]).mean(0);o=np.maximum(np.r_[0,np.diff(e)],0);o/=o.std()+1e-9;k=int(w*SR/H)
    p=librosa.util.peak_pick(o,pre_max=k,post_max=k,pre_avg=4*k,post_avg=4*k,delta=d,wait=k);return [[round(float(t(i)),3),round(float(o[i]),2)] for i in p]
env=librosa.onset.onset_strength(y=x,sr=SR,hop_length=H)
if len(sys.argv)>4:fase,bpm=float(sys.argv[3]),float(sys.argv[4])
else:
    bpm=float(np.atleast_1d(librosa.beat.beat_track(onset_envelope=env,sr=SR,hop_length=H)[0])[0])
    best=(-1,0,0);T=np.arange(len(env))*H/SR
    for b in np.arange(bpm*.97,bpm*1.03,.05):
        for f in np.arange(0,60/b,.01):
            v=np.interp(np.arange(f,len(x)/SR,60/b),T,env).mean()
            if v>best[0]:best=(v,b,f)
    _,bpm,fase=best
rms=librosa.feature.rms(y=x,frame_length=2048,hop_length=H)[0];n=int(.5*SR/H);m=np.array([rms[i:i+n].mean() for i in range(len(rms)-n)])
r=np.log((m[n:]+1e-4)/(m[:-n]+1e-4));vi=librosa.util.peak_pick(np.abs(r),pre_max=n,post_max=n,pre_avg=n,post_avg=n,delta=.15,wait=n)
P=60/bpm;J=dict(bpm=round(float(bpm),2),fase=round(float(fase),3),duracao=round(len(x)/SR,3),batidas=[round(float(z),3) for z in np.arange(fase%P,len(x)/SR,P)],
 golpes=[[round(float(t(i)),3),round(float(env[i]),2)] for i in librosa.onset.onset_detect(onset_envelope=env,sr=SR,hop_length=H)],
 bumbo=picos(30,130),caixa=picos(1500,6000),mudancas=[[round(float(t(i+n)),2),round(float(r[i]),2)] for i in vi])
json.dump(J,open(sai,'w'),indent=1)
W=1600;im=np.full((300,W,3),18,'u1');X=lambda s:int(s/J['duracao']*(W-1))
for i,v in enumerate(rms):cv2.line(im,(X(t(i)),290),(X(t(i)),int(290-v/rms.max()*170)),(90,90,90),1)
for b in J['batidas']:cv2.line(im,(X(b),20),(X(b),300),(60,120,255),1)
for k,c,y in(('bumbo',(80,255,120),40),('caixa',(255,200,60),60),('golpes',(255,255,255),80)):
    for s,_ in J[k]:cv2.circle(im,(X(s),y),4,c,-1)
cv2.imwrite(sai.replace('.json','.jpg'),im);print('bpm',J['bpm'],'fase',J['fase'],'dur',J['duracao'],'\nmudancas',J['mudancas'],'\nbumbo',[a for a,_ in J['bumbo']])
