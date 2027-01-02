import json,math,struct,gzip,base64,numpy as np,cv2
R='/home/user/Men-kent/sites/quentura/'
src=open('cidade.py').read().split('best=None')[0];exec(src)
rt,L,nomes=json.load(open('rota.json'));rt=np.array(rt)
# ponto a cada 25 m pra medir distancia
pts=[];
for a,b in zip(rt,rt[1:]):
    n=max(1,int(math.dist(a,b)/25));pts+=[a+(b-a)*i/n for i in range(n)]
pts=np.array(pts);C=(rt.min(0)+rt.max(0))/2
dist=lambda c:np.hypot(*(pts-c).T).min()
Q=5 # 20 cm
out=bytearray();nb=0;nv=0
def simp(p,t):
    c=cv2.approxPolyDP(np.array(p,np.float32).reshape(-1,1,2),t,True)[:,0];return c
L2=[]
for e in preds:
    p=[P(g) for g in e['geometry']][:-1]
    if len(p)<3: continue
    c=np.mean(p,0);D=dist(c);h=HH(e);A=abs(cv2.contourArea(np.array(p,np.float32)))
    if not(D<330 and A>14 or D<620 and A>45 or D<1000 and(A>120 or h>20)): continue
    s=simp(p,.35 if D<150 else .9)
    if len(s)<3 or len(s)>60: continue
    L2.append((D,s-C,h))
L2.sort(key=lambda x:x[0])
cnt=bytearray();hs=bytearray();vs=[]
for D,s,h in L2:
    cnt.append(len(s));hs+=struct.pack('<H',int(h*10));vs.append(np.round(s*Q).astype('<i2'))
v=np.concatenate(vs)
# delta por predio comprime melhor
dl=v.copy();i=0;prev=np.zeros(2,'<i2')
for s in vs:
    dl[i]=s[0]-prev;dl[i+1:i+len(s)]=s[1:]-s[:-1];prev=s[0];i+=len(s)
print('predios',len(vs),'vert',len(v))
# ruas
W={'trunk':16,'primary':14,'secondary':12,'tertiary':10,'residential':7.5,'living_street':6}
rs=[];rc=bytearray()
for e in ruas:
    p=np.array([P(g) for g in e['geometry']])
    if min(dist(q) for q in p)>900: continue
    t=e['tags']['highway'].replace('_link','')
    for k0 in range(0,len(p),200):
        q=p[k0:k0+201]
        if len(q)<2: continue
        rc+=bytes([len(q),int(W.get(t,7)*10)]);rs.append(np.round((q-C)*Q).astype('<i2'))
rv=np.concatenate(rs)
b=lambda x:base64.b64encode(gzip.compress(bytes(x),9)).decode()
m=np.load('moto.npz');pp=np.round(m['P']*32000).astype('<i2');I=m['I'].astype('<u2')
js={'n':len(vs),'cnt':b(cnt),'alt':b(hs),'v':b(dl.tobytes()),'rc':b(rc),'rv':b(rv.tobytes()),'rota':[[round(float(x),1),round(float(z),1)] for x,z in rt-C],'km':round(L/1000,2),'moto':{'p':b(pp.T.tobytes()),'i':b(I.tobytes())}}
s='window.CIDADE='+json.dumps(js)+';';open(R+'dados/cidade.js','w').write(s);print(len(s)/1e3,'KB',nomes)
from PIL import Image
for n,nm in {'1628840042765':'brava','1595854341625':'margherita','1593560708920':'folha','1604382354936':'dacasa','1552539618':'horta','1594007654729':'napolitana'}.items():
    a=Image.open(f'cut/p_{n}.png');
    if nm=='dacasa': a.resize((1400,1400),3).save(R+'img/heroi.webp',quality=82,method=6)
    a.resize((860,860),3).save(R+f'img/{nm}.webp',quality=80,method=6)
# papelao: fibra + canelado, tudo gerado
r=np.random.default_rng(4);S=768
def ru(sx,sy): x=cv2.GaussianBlur(np.tile(r.normal(size=(S,S)),(2,2)).astype(np.float32),(0,0),sigmaX=sx,sigmaY=sy)[S//2:S//2+S,S//2:S//2+S];return x/x.std()
g=ru(7,.7)*.016+ru(1,1)*.014+ru(60,60)*.014+ru(.6,5)*.008+np.sin(np.arange(S)/S*2*np.pi*64)[:,None]*.010
sp=(ru(1.2,.6)>3.0)*-.10
c=np.array([.765,.585,.395])*(1+g+sp)[...,None]
Image.fromarray((c.clip(0,1)*255).astype('u1')).save(R+'img/papelao.webp',quality=80,method=6)
