import cv2,numpy as np,subprocess
def le(p):
    v=cv2.VideoCapture(p); F=[]
    while 1:
        ok,f=v.read()
        if not ok: break
        F.append(cv2.resize(f,(180,224),interpolation=3))
    return F
D={"ref":le("../r6.mp4"),"nosso":le("mj.mp4")}
a=np.frombuffer(subprocess.run("ffmpeg -v error -i mj.mp4 -ac 1 -ar 24000 -f s16le -".split(),capture_output=True).stdout,np.int16)/32768.
h=400; n=len(a)//h; w=np.hanning(1600); S=np.array([np.abs(np.fft.rfft(np.pad(a[max(0,i*h-800):i*h+800],(0,1600))[:1600]*w)) for i in range(n)])
gr=S[:,2:10].sum(1); ag=S[:,130:].sum(1); on=np.maximum(0,np.diff(np.log1p(S),axis=0,prepend=0)).sum(1); rms=np.sqrt((S**2).mean(1))
pk=[i for i in range(3,n-3) if on[i]==on[i-3:i+4].max() and on[i]>np.percentile(on,88)]
R={}
for k,F in D.items():
    G=[cv2.cvtColor(f,6)[45:180,8:172] for f in F]; dif=np.array([0]+[np.abs(x.astype(float)-y).mean() for x,y in zip(G,G[1:])])
    fl=np.array([0]+[np.linalg.norm(cv2.calcOpticalFlowFarneback(x,y,None,.5,3,21,2,5,1.1,0),axis=2).mean() for x,y in zip(G,G[1:])])
    R[k]=dict(luz=np.array([g.mean() for g in G]),dif=dif,fl=fl,sat=np.array([cv2.cvtColor(f,40)[45:180,8:172,1].mean() for f in F]),con=np.array([g.std() for g in G]))
I=np.zeros((1250,1600,3),np.uint8)+15
def tr(k,v,c,mx):
    p=[(int(x*2),int(240+250*k-min(1,y/mx)*220)) for x,y in enumerate(v)]; cv2.polylines(I,[np.int32(p)],False,c,1,16)
for p in pk: cv2.line(I,(p*2,0),(p*2,1250),(70,70,70),1)
tr(0,on,(255,255,255),on.max()); tr(0,gr,(0,160,255),gr.max())
for j,m in enumerate(("fl","dif","luz","con")):
    M=max(np.percentile(R[k][m],97) for k in R); tr(j+1,R["ref"][m],(90,255,90),M); tr(j+1,R["nosso"][m],(90,90,255),M); cv2.putText(I,m+" verde=ref vermelho=nosso",(5,20+250*(j+1)),0,.5,(255,255,255),1)
cv2.imwrite("diag.png",I)
print("ataques",[(p,round(on[p]/on.max(),2),round(gr[p]/gr.max(),2)) for p in pk])
for s in((9,158),(160,181),(184,196),(200,238),(241,315),(319,355),(358,373),(376,394),(396,472),(475,513),(516,530),(533,625),(636,671),(678,709),(716,739)):
    print(s,{m:(round(float(np.mean(R["ref"][m][slice(*s)])),2),round(float(np.mean(R["nosso"][m][slice(*s)])),2)) for m in("fl","dif","luz","con","sat")})
