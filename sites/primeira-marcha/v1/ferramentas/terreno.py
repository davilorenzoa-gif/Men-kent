import numpy as np,math,json,zlib
from scipy.ndimage import gaussian_filter1d,map_coordinates,gaussian_filter
from scipy.spatial import Delaunay,cKDTree
from PIL import Image
rng=np.random.default_rng(7)
LA0,LO0=-28.3965,-49.5385;kx=111320*math.cos(math.radians(LA0));kz=110800
d=np.load('dados/dem.npz');H=gaussian_filter(d['h'],.8);n=2**13
def px(x,z,n,ox,oy):
    lon=LO0+x/kx;lat=LA0-z/kz
    return ((lon+180)/360*n-ox)*256-.5,((1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*n-oy)*256-.5
def dem(x,z): a,b=px(x,z,n,d['x'],d['y']);return map_coordinates(H,[b,a],order=1,mode='nearest')
sat=np.asarray(Image.open('dados/sat.png')).astype(float)
def cor(x,z):
    a,b=px(x,z,2*n,5934,9538);return np.stack([map_coordinates(sat[...,i],[b,a],order=1,mode='nearest') for i in range(3)],-1)
r=np.load('dados/rota.npz');s0=9250;s1=r['s'][-1]-330   # para no mirante
u=np.arange(s0-60,s1,1.5);P=np.c_[np.interp(u,r['s'],r['P'][:,0]),np.interp(u,r['s'],r['P'][:,1])]
P=np.c_[gaussian_filter1d(P[:,0],3.4),gaussian_filter1d(P[:,1],3.4)]
s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];L=int(s[-1]//2)*2
S=np.arange(0,L+1,2.);P=np.c_[np.interp(S,s,P[:,0]),np.interp(S,s,P[:,1])]
a=dem(P[:,0],P[:,1]);a=gaussian_filter1d(a,110);a=np.maximum.accumulate(a+S*1e-4);a=gaussian_filter1d(a,18)
T=np.gradient(P,axis=0);T/=np.hypot(*T.T)[:,None];N=np.c_[-T[:,1],T[:,0]]  # N = direita de quem sobe (x leste, z sul)
yaw=np.unwrap(np.arctan2(T[:,1],T[:,0]));k=gaussian_filter1d(np.gradient(yaw)/2,3)
print('comprimento',L,'alt',a[0],a[-1],'rampa max',(np.gradient(a)/2).max(),'raio min',1/abs(k).max())
# curvas: trechos de mesmo sinal com giro acumulado
g=[];i=0
while i<len(k):
    j=i
    while j<len(k) and np.sign(k[j])==np.sign(k[i]): j+=1
    g.append((S[i],S[j-1],math.degrees(k[i:j].sum()*2)));i=j
cur=[q for q in g if abs(q[2])>25];coto=[q for q in g if abs(q[2])>90]
print('curvas>25',len(cur),'>90',len(coto),[ (int(q[0]),int(q[2])) for q in coto])
tree=cKDTree(P)
# lado do vale
hl=dem(*(P-N*22).T);hr=dem(*(P+N*22).T);vale=gaussian_filter1d(np.sign(hl-hr),14)  # >0 = vale na direita
lado=np.where(vale>0,1,-1)
res=a-dem(*P.T)
def alt(x,z,ruido=True):
    Q=np.c_[x,z];D,I=tree.query(Q,k=90,distance_upper_bound=130,workers=4)
    ok=np.isfinite(D);I=np.where(ok,I,0);D=np.where(ok,D,1e9)
    w=np.exp(-(D/34)**2);h=dem(x,z)+np.where(w.sum(1)>1e-9,(w*res[I]).sum(1)/np.maximum(w.sum(1),1e-9),0)*np.exp(-(D[:,0]/70)**2)
    if ruido: h+=ruidos(x,z)*np.clip((D[:,0]-9)/45,0,1)
    f=np.clip((D-5.)/17,0,1);f=f*f*(3-2*f)
    w2=1/np.maximum(D-3.6,.05)**3*(1-f);hr_=(w2*a[I]).sum(1)/np.maximum(w2.sum(1),1e-12)
    f0=f[:,0];return np.where(D[:,0]<1e8,hr_*(1-f0)+h*f0,h),D[:,0],I[:,0]
G=[rng.standard_normal((256,256)) for _ in range(3)];G=[gaussian_filter(q,1.2,mode='wrap') for q in G];G=[q/q.std() for q in G]
def ruidos(x,z):
    t=0
    for q,e,am in zip(G,(26,11,5),(3.2,1.3,.5)): t=t+am*map_coordinates(q,[z/e%256,x/e%256],order=1,mode='grid-wrap')
    return t
# pontos
pts=[]
for o in (3.5,4.6,6.6,9.5,13.5):
    st=1 if o<5 else 2 if o<8 else 3
    for sg in(-1,1):
        q=P[::st]+N[::st]*o*sg;D,_=tree.query(q);pts.append(q[D>o-.35])
pts.append(P[::3])
def grade(e,x0,x1,z0,z1,lo,hi):
    X,Z=np.meshgrid(np.arange(x0,x1,e),np.arange(z0,z1,e));q=np.c_[X.ravel(),Z.ravel()]+rng.uniform(-.38,.38,(X.size,2))*e
    D,_=tree.query(q);return q[(D>lo)&(D<=hi)]
b=(P[:,0].min(),P[:,0].max(),P[:,1].min(),P[:,1].max());print('caixa',b)
pts+=[grade(6.5,b[0]-60,b[1]+60,b[2]-60,b[3]+60,16,48),grade(13,b[0]-230,b[1]+230,b[2]-230,b[3]+230,48,200),grade(30,b[0]-900,b[1]+900,b[2]-900,b[3]+900,200,800),grade(85,-5200,5200,-4300,4300,800,9e9)]
V=np.vstack(pts);_,ii=np.unique((V*4).round().astype(int),axis=0,return_index=True);V=V[ii]
h,D,I=alt(V[:,0],V[:,1]);print('pontos',len(V))
h-=np.clip(1-(D-3.5)/1.1,0,1)*.28     # leito abaixo da pista
# canaleta/encosta: vala do lado do morro
tri=Delaunay(V).simplices;print('tri',len(tri))
# horizonte no azimute do sol (80 graus, nascente) e oclusao
def hz(az):
    dx,dz=math.sin(math.radians(az)),-math.cos(math.radians(az));m=np.full(len(V),-.2)
    for t in np.r_[np.arange(12,200,14),np.geomspace(200,3800,26)]: m=np.maximum(m,(dem(V[:,0]+dx*t,V[:,1]+dz*t)-h-1)/t)
    return m
sol=hz(80);ao=np.mean([np.arctan(np.maximum(hz(az),0)) for az in range(0,360,45)],0);ao=1-ao/(math.pi/2)*1.35
C=cor(V[:,0],V[:,1]);print('cor med',C.mean(0),'sol',np.percentile(sol,[5,50,95]),'ao',ao.min())
# ordena por morton pra comprimir
def morton(q):
    q=((q-q.min(0))/(np.ptp(q,axis=0).max())*65535).astype(np.uint64);o=0
    for i in range(16): o=o|((q[:,0]>>np.uint64(i)&np.uint64(1))<<np.uint64(2*i))|((q[:,1]>>np.uint64(i)&np.uint64(1))<<np.uint64(2*i+1))
    return o
o=np.argsort(morton(V));V,h,D,I,sol,ao,C=V[o],h[o],D[o],I[o],sol[o],ao[o],C[o]
def i16(x): return np.round(x).astype(np.int16)
def delta(x): x=x.astype(np.int16);return np.r_[x[:1],np.diff(x)].astype(np.int16)
def planos(x): b=x.view(np.uint8).reshape(-1,2);return b[:,0].tobytes()+b[:,1].tobytes()
B=b''
cols=[V[:,0]*5,V[:,1]*5,h*10]
for c in cols: B+=planos(delta(i16(c)))
for c in (np.clip((np.arctan(sol)+.2)/1.2,0,1)*255,np.clip(ao,0,1)*255,C[:,0],C[:,1],C[:,2],np.clip(D,0,255)):
    c=c.round().astype(np.uint8);B+=np.r_[c[:1],np.diff(c)].astype(np.uint8).tobytes()
B+=planos(delta(i16(S[I])))
R=b''.join(planos(delta(i16(c))) for c in (P[:,0]*20,P[:,1]*20,a*20));R+=(lado>0).astype(np.uint8).tobytes()
z=zlib.compressobj(9,zlib.DEFLATED,-15);o=z.compress(B+R)+z.flush();open('terreno.bin','wb').write(o)
m=dict(n=len(V),r=len(P),alt0=round(a[0]),alt1=round(a[-1]),curvas=len(cur),fechadas=len(coto),comp=L);json.dump(m,open('terreno.json','w'));print(m,'bytes',len(o))
g=np.array(coto);np.savez('geo.npz',V=V,h=h,tri=tri,P=P,a=a,lado=lado)
