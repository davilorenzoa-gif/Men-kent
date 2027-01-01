# junta os quadros do Fusca em webp + tabela (posição no chão, caixa, profundidade)
exec(open('quadro.py').read())
import io,os
from concurrent.futures import ThreadPoolExecutor as TP
D='/home/user/Men-kent/sites/primeira-marcha/fotos/';k=json.load(open('a25-0.json'));P=k['passos'];dm=cv2.imread('d-curva.png',0)/255.
mo=np.zeros((1440,1920),'u1');cv2.fillPoly(mo,[np.array([[560,520],[640,610],[690,640],[733,688],[770,712],[820,728],[855,738],[885,757],[905,800],[700,900],[0,1000],[0,520]])],255);mo=1-cv2.GaussianBlur(mo.astype('f')/255,(0,0),1.6)
def borda(x,z,r):
    import math
    q=[];W,H=1920,1440
    for a_ in(-.95,.95):
        for b_ in(-2.2,2.2):
            for h in(0,1.6):
                for s_ in(0,-1.75):
                    if s_ and h:continue
                    t=math.radians(r);X=x+a_*math.cos(t)-b_*math.sin(t)+s_;Z=max(.8,z+a_*math.sin(t)+b_*math.cos(t));q.append((W/2+X*k['f']/Z,k['hor']+(k['alt']-h)*k['f']/Z))
    return [max(0,int(min(u[0] for u in q))-14),max(0,int(min(u[1] for u in q))-14),min(W,int(max(u[0] for u in q))+14),min(H,int(max(u[1] for u in q))+14)]
def faz(n):
    f=f'q2/a{n:03d}.exr';B=borda(*P[n])
    if not os.path.exists(f) or os.path.getsize(f)<500:return B,b''
    sh=exr(f).shape;B[2]=B[0]+sh[1];B[3]=B[1]+sh[0]  # o Blender arredonda a borda em até 1 px
    im=camada(f,k,mo if n>=34 else None,B)
    b=io.BytesIO();im.save(b,'WEBP',quality=80,alpha_quality=85,method=5);return B,b.getvalue()
with TP(3) as t:R=list(t.map(faz,range(len(P))))
o=0;pos=[]
os.makedirs(D+'fusca',exist_ok=True)
for i,(B,b) in enumerate(R):
    pos.append(int(len(b)>0));o+=len(b)
    if b:open(D+f'fusca/{i:02d}.webp','wb').write(b)
ch=[]
for x,z,r in P:
    X,Y=960+x*1920/z,665+3072/z;ch.append([round(X,1),round(Y,1),round(float(dm[min(479,int(Y/3)),int(np.clip(X/3,0,639))]),3)])
q=json.load(open('c17.json'));B=q['caixa'];d17=cv2.imread('d-mirante.png',0)/255.
open(D+'carro.js','w').write('window.CARRO='+json.dumps(dict(pos=pos,cx=[r[0] for r in R],chao=ch,mirante=[*B,round(float(d17[290,490]),3)]),separators=(',',':'))+';')
print(o//1024,'KB',sum(pos),'quadros',ch[::12])
q.update(nevoa=.10,cor_nevoa=[.78,.80,.80],desfoque=.55,corsomb=[.05,.045,.045],somb=[.05,.05,.05])
for c in('vermelho','bege','azul','verde','amarelo'):
    f=f'q/m-{c}.exr'
    if not os.path.exists(f):f='r17.exr'
    e=exr(f)
    im=camada(f,q).resize((B[2]-B[0],B[3]-B[1]),Image.LANCZOS);im.save(D+f'fusca-{c}.webp',quality=84,alpha_quality=88,method=5)
