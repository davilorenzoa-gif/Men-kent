# corte x batida: onde a troca de cena cai, quanto dura a aceleracao antes e a freada depois, e o que a luz faz no golpe
import cv2,sys,subprocess,numpy as np
p,a,b=sys.argv[1].split(':');a=float(a);b=float(b)
x=np.frombuffer(subprocess.run(f'ffmpeg -v error -ss {a} -t {b-a} -i {p} -ac 1 -ar 22050 -f f32le -',shell=True,capture_output=True).stdout,'f4')
H=110;n=1024;fr=np.lib.stride_tricks.sliding_window_view(np.pad(x,(n//2,n//2)),n)[::H]*np.hanning(n);Sx=np.log1p(30*np.abs(np.fft.rfft(fr,axis=1)))
fq=np.fft.rfftfreq(n,1/22050)
def on(l,h):
    m=Sx[:,(fq>=l)&(fq<h)];d=np.maximum(0,m[2:]-m[:-2]).mean(1);d=np.concatenate([[0],d,[0]]);return d/(np.percentile(d,99)+1e-9)
g,ag=on(30,160),on(1500,9000)
def pic(d,lim,sep=.14):
    o=[]
    for i in np.argsort(-d):
        if d[i]<lim:break
        if all(abs(i-j)*H/22050>sep for j in o):o.append(i)
    return np.array(sorted(o))*H/22050+a
K,C=pic(g,.45),pic(ag,.45)
cap=subprocess.Popen(f'ffmpeg -v error -ss {a} -t {b-a} -i {p} -vf fps=60,scale=96:96 -f rawvideo -pix_fmt gray -',shell=True,stdout=-1)
F=np.frombuffer(cap.stdout.read(),'u1').reshape(-1,96,96).astype('f4')
# troca de conteudo: histograma+imagem bem borrada, 4 quadros antes x 4 depois
G=np.array([cv2.GaussianBlur(f,(0,0),5)[::6,::6] for f in F]);N=len(F)
T=np.zeros(N)
for i in range(6,N-6):T[i]=np.abs(G[i+1:i+5].mean(0)-G[i-5:i-1].mean(0)).mean()
mv=np.concatenate([[0],np.abs(np.diff(F,axis=0)).mean((1,2))])
V=[]
for i in np.argsort(-T):
    if T[i]<22:break
    if all(abs(i-j)>16 for j in V):V.append(i)
V=sorted(V)
print(p[:19],'graves',np.round(K,2)[:60].tolist());print('   agudos',np.round(C,2)[:60].tolist())
B=np.sort(np.concatenate([K,C]))
res=[]
for i in V:
    w=slice(max(0,i-6),i+7);j=w.start+int(np.argmax(mv[w]));t=j/60+a;k=B[np.argmin(abs(B-t))];res.append(t-k)
    print(f'  troca {t:6.2f} golpe {k:6.2f} dif {1000*(t-k):+5.0f}ms',['grave' if k in K else 'agudo'][0],'| mov -12..+24:',mv[max(0,j-12):j+25:3].round().astype(int).tolist(),'| luz:',F.mean((1,2))[max(0,j-6):j+13:3].round().astype(int).tolist())
r=np.array(res);print('  |dif|<50ms:',(abs(r)<.05).mean().round(2),'mediana',np.median(r).round(3),'trocas',len(r),'em',b-a,'s')
