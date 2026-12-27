import cv2,numpy as np,json
cv2.setNumThreads(1)
J=json.load(open('face.json'))
# nome: (pasta, 1o quadro, ultimo)
SH={}
for d in 'AB':
    c=[1]+J[d]['cuts']+[1095 if d=='A' else 1728]
    if d=='B':c=[x for x in c if x not in(1325,1328,1510)]
    n=0
    for a,b in zip(c,c[1:]):
        n+=1;SH[f'{d}{n}']=(d,a,b-1)
def med(x,k=5):
    p=np.pad(x,k//2,'edge');return np.array([np.median(p[i:i+k]) for i in range(len(x))])
def gau(x,s=2.5):
    r=int(3*s);k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum();return np.convolve(np.pad(x,r,'reflect',reflect_type='odd'),k,'valid')
def trk(n):
    d,a,b=SH[n];F=[J[d]['f'][str(i)] for i in range(a,b+1)]
    ok=[f is not None and f[14]>.5 for f in F]
    if sum(ok)<4:return None
    idx=np.array([i for i,o in enumerate(ok) if o]);V=np.array([[ (F[i][4]+F[i][6])/2,(F[i][5]+F[i][7])/2,F[i][3],np.degrees(np.arctan2(F[i][7]-F[i][5],F[i][6]-F[i][4]))] for i in idx])
    m=np.median(V,0);g=(np.hypot(*(V[:,:2]-m[:2]).T)<.5*m[2])&(abs(V[:,2]/m[2]-1)<.35);idx,V=idx[g],V[g]
    t=np.arange(b-a+1);o=np.stack([np.interp(t,idx,V[:,k]) for k in range(4)],1)
    o=np.stack([gau(med(o[:,k],7),s) for k,s in enumerate((2,2,6,5))],1);return o
T={n:trk(n) for n in SH}
def load(n,i):
    d,a,b=SH[n];return cv2.imread(f'{d}/{a+int(np.clip(i,0,b-a)):04d}.jpg')
def mat(tr,S,x,y,rot=0,lockrot=.6):
    s=S/tr[2];th=np.radians(rot-lockrot*tr[3]);c,n=np.cos(th)*s,np.sin(th)*s
    return np.array([[c,-n,x-c*tr[0]+n*tr[1]],[n,c,y-n*tr[0]-c*tr[1]]])
