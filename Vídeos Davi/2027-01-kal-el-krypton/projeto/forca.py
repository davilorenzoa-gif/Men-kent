import subprocess,numpy as np
x=np.frombuffer(subprocess.run('ffmpeg -v error -i ref/orig.mp4 -ac 1 -ar 22050 -f f32le -',shell=True,capture_output=True).stdout,'f4'); n=1024;H=110
fr=np.lib.stride_tricks.sliding_window_view(np.pad(x,(n//2,n//2)),n)[::H]*np.hanning(n); P=np.abs(np.fft.rfft(fr,axis=1))**2; fq=np.fft.rfftfreq(n,1/22050)
def e(l,h): return np.sqrt(P[:,(fq>=l)&(fq<h)].sum(1))
E=[e(30,130),e(150,400),e(1500,4000),e(5000,10000)]; r=lambda t:int(t*22050/H)
M=[np.percentile(v[r(14.5):r(29)],98) for v in E]
print('tempo | subida grave, medio-grave(caixa), medio, agudo | atraso do pico ms')
for q in range(0,66):
    t=14.42+q*.9165/4
    if t>29.4: break
    o=[];
    for v,m in zip(E,M):
        o.append((v[r(t-.03):r(t+.09)].max()-v[r(t-.09):r(t-.03)].mean())/m)
    print(f'{q/4:5.2f} {t:6.2f}',' '.join('%5.2f'%z for z in o),'#'*int(max(0,sum(o))*8))
