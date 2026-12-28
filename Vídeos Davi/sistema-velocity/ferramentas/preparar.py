"""Prepara os planos: velocidade com fluxo optico, rosto rastreado, cor casada pela pele, fundo desfocado.
preparar.py <config.json> [ids separados por virgula]  ->  public/<nome>/<id>/00000.jpg + rastro.json"""
import sys,os,json,subprocess,glob,cv2,numpy as np
from functools import lru_cache
from multiprocessing import Pool
cv2.setNumThreads(1)
AQ=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));C=json.load(open(sys.argv[1]));PUB=f"{AQ}/public/{C['nome']}";M=os.environ.get('MODELOS',AQ+'/modelos')
MAR=json.load(open(f"{AQ}/public/{C['marcadores']}"));FPS=60;SOBRA=.30           # segundos a mais depois do corte, pras transicoes que mostram os dois planos
def seg(p):return p['t'] if 't' in p else MAR['fase']+p['b']*60/MAR['bpm']
PL=[p for p in C['planos'] if p.get('fonte')];INI=[seg(p) for p in C['planos']]+[C['fim']]
def dur(p):i=C['planos'].index(p);return INI[i+1]-INI[i]
# ---------- fonte: video ou pasta de quadros
def pasta(f):
    s=os.path.join(AQ,C['fontes'][f])                       # caminho relativo ao projeto, ou absoluto
    if os.path.isdir(s):return s
    d=f"{AQ}/cache/{f}"
    if not os.path.isdir(d):
        os.makedirs(d);subprocess.run(['ffmpeg','-v','error','-i',s,'-q:v','2',f'{d}/%05d.jpg'],check=True)
    return d
@lru_cache(None)
def lista(f):return sorted(glob.glob(pasta(f)+'/*.jpg'))
def le(f,i):return cv2.imread(lista(f)[int(np.clip(i,1,len(lista(f))))-1])
POEIRA=set(C.get('poeira',[]))                         # fontes com sujeira de pelicula: some o que so existe num quadro
@lru_cache(8)
def cru(f,i):
    x=le(f,i)
    if f not in POEIRA:return x
    g=cv2.cvtColor(x,6);h,w=g.shape;q=cv2.resize(g,(w//2,h//2),interpolation=3);gx,gy=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4'));V=[];D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    for k in(-3,3):
        y=le(f,i+k);z=cv2.resize(cv2.cvtColor(y,6),(w//2,h//2),interpolation=3);fl=cv2.GaussianBlur(cv2.resize(D.calc(cv2.medianBlur(q,9),cv2.medianBlur(z,9),None),(w,h))*2,(0,0),6);v=cv2.remap(y,gx+fl[...,0],gy+fl[...,1],1,borderMode=2)
        if np.abs(v.astype(int)-x).mean()<16:V.append(v.astype('f4'))                 # vizinho de outra cena nao vale
    if not V:return x
    G=[cv2.dilate(v.mean(2),np.ones((5,5))) for v in V];d=x.mean(2)-np.maximum.reduce(G);m=(d>16).astype('u1');n,L,st,_=cv2.connectedComponentsWithStats(m);ok=np.r_[0,((st[1:,4]>1)&(st[1:,4]<500))];m=cv2.GaussianBlur(cv2.dilate(ok[L].astype('f4'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))),(0,0),1.2)[...,None]
    return np.clip(x*(1-m)+sum(V)/len(V)*m,0,255).astype('u1')
def suave(x,s):r=int(3*s)+1;k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);return np.convolve(np.pad(x,r,'reflect',reflect_type='odd'),k/k.sum(),'valid')
# ---------- rosto (YuNet) -> olhos, tamanho
def alvo(p):
    """Segue qualquer coisa (roda, farol, placa) a partir de uma caixa no 1o quadro: [x,y,larg,alt] de 0 a 1.
    Pontos por Lucas-Kanade conferidos ida e volta + similaridade por RANSAC. Devolve centro, altura e giro; avisa se perdeu."""
    f,a,b=p['fonte'],p['de'],min(p.get('limite',p['ate']),len(lista(p['fonte'])));G=lambda i:cv2.cvtColor(cru(f,i),6);g=G(a);h,w=g.shape;x,y,l,al=p['alvo'];q=np.float32([[x,y],[x+l,y],[x+l,y+al],[x,y+al]])*[w,h];q=q.astype('f4')
    LK=dict(winSize=(21,21),maxLevel=4,criteria=(3,30,.01));P=None;o=[];fr=0;ultimo=0;semente=q.copy()
    def sem(g,q):
        m=np.zeros_like(g);cv2.fillConvexPoly(m,q.astype(int),255);return cv2.goodFeaturesToTrack(g,220,.006,4,mask=m)
    def linha(q):
        c=q.mean(0);e=q[1]-q[0];al=np.hypot(*(q[3]-q[0]));an=float(np.arctan2(e[1],e[0]));return[*c,al,c[0]-al*.2,c[1],c[0]+al*.2,c[1],an]
    o.append(linha(q));P=sem(g,q)
    for i in range(a+1,b+1):
        n=G(i);ok=False
        if P is not None and len(P)>=6:
            r,s,_=cv2.calcOpticalFlowPyrLK(g,n,P,None,**LK);v,s2,_=cv2.calcOpticalFlowPyrLK(n,g,r,None,**LK);bom=(s.ravel()>0)&(s2.ravel()>0)&(np.abs(v-P).reshape(-1,2).max(1)<1.)
            if bom.sum()>=6:
                M,inl=cv2.estimateAffinePartial2D(P[bom],r[bom],method=cv2.RANSAC,ransacReprojThreshold=2.5)
                if M is not None and inl.sum()>=5 and .8<np.hypot(M[0,0],M[1,0])<1.25:q=(q@M[:,:2].T+M[:,2]).astype('f4');P=r[bom][inl.ravel()>0].reshape(-1,1,2);ok=True
        if ok:ultimo=i
        else:fr+=1
        if P is None or len(P)<60 or not ok:P=sem(n,q)
        g=n;o.append(linha(q))
    if fr>.1*len(o):print(f"  AVISO {p['id']}: alvo perdido em {fr} de {len(o)} quadros (ultimo bom {ultimo}). Conferir a folha ou trocar a caixa.",flush=True)
    o=np.array(o);o[:,7]=np.unwrap(o[:,7]);return np.stack([suave(o[:,k],1.5) if len(o)>12 else o[:,k] for k in range(8)],1),False
def rosto(p):
    if 'alvo' in p:return alvo(p)
    f,a,b=p['fonte'],p['de'],p['ate'];h,w=cru(f,a).shape[:2]
    if 'olho' in p:x,y,s=p['olho'];return np.tile([x*w,y*h,s*h,x*w-s*h*.2,y*h,x*w+s*h*.2,y*h],(b-a+1,1)).astype(float),False   # ponto fixo, sem detector
    D=cv2.FaceDetectorYN.create(M+'/yunet.onnx','',(w//2,h//2),.4);I=[];V=[]
    for i in range(a,b+1,2):
        g=cv2.resize(cru(f,i),(w//2,h//2));g=np.clip(255*(g/255.)**.6,0,255).astype('u1');_,o=D.detect(g)
        if o is None:continue
        o=o[np.argmax(o[:,2]*o[:,3]*o[:,14])].astype(float)*2;I.append(i-a);V.append([(o[4]+o[6])/2,(o[5]+o[7])/2,o[3],o[4],o[5],o[6],o[7]])
    n=np.arange(b-a+1)
    if len(I)<4:return np.tile([w*.5,h*.4,h*.4,w*.42,h*.4,w*.58,h*.4],(len(n),1)).astype(float),False
    I,V=np.array(I),np.array(V);m=np.median(V,0);g=np.hypot(*(V[:,:2]-m[:2]).T)<m[2]*.6;I,V=I[g],V[g]
    return np.stack([suave(np.interp(n,I,V[:,k]),2.5) for k in range(7)],1),True
# ---------- quadro repetido na fonte vira quadro novo
def repetidos(p):
    f,a,b=p['fonte'],p['de'],p['ate'];G=[cv2.cvtColor(cv2.resize(cru(f,i),None,fx=.3,fy=.3,interpolation=3),6).astype('f4') for i in range(a,b+1)]
    d=np.array([np.abs(x-y).mean() for x,y in zip(G,G[1:])]);m=np.median(d);o=set();i=1
    while i<len(d)-1:
        j=i
        while j<len(d) and d[j]<.35*m:j+=1
        if 0<j-i<3 and j<len(d) and d[i-1]>.5*m and d[j]>.5*m:o|=set(range(i+1,j+1))
        i=max(j,i+1)
    return o
# ---------- velocidade: [[posicao 0-1, %, [x1,y1,x2,y2]?]...]; a area vira o trecho de..ate.
# O 3o valor e a curva Bezier daquele ponto ate o proximo, igual as alcas do After Effects. Sem ele, curva suave.
def bez(x1,y1,x2,y2,x):
    s=np.linspace(0,1,400);f=lambda p,q:3*(1-s)**2*s*p+3*(1-s)*s*s*q+s**3;return np.interp(x,f(x1,x2),f(y1,y2))
def curva(p):
    v=p.get('velocidade',[[0,100],[1,100]]);u=np.linspace(0,1,600);x=[a[0] for a in v];y=np.array([a[1] for a in v],float);k=np.clip(np.searchsorted(x,u,'right')-1,0,len(x)-2)
    q=np.clip((u-np.array(x)[k])/(np.array(x)[k+1]-np.array(x)[k]),0,1);s=q*q*q*(q*(6*q-15)+10)
    for i,a in enumerate(v[:-1]):
        if len(a)>2:s=np.where(k==i,bez(*a[2],q),s)
    q=s;z=np.maximum(1,y[k]+(y[k+1]-y[k])*q);c=np.r_[0,np.cumsum((z[1:]+z[:-1])/2)];return u,c/c[-1],z/z.mean()
DIS=None
@lru_cache(12)
def fluxo(f,i,j):                                      # movimento do quadro i pro j, em resolucao cheia
    global DIS
    DIS=DIS or cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);g=[cv2.resize(cv2.cvtColor(cru(f,k),6),None,fx=.5,fy=.5,interpolation=3) for k in(i,j)];h,w=cru(f,i).shape[:2];return cv2.resize(DIS.calc(g[0],g[1],None),(w,h))*2
def exposto(f,a,b,q,rep,anda,px=3.):
    """Obturador de verdade: soma varios instantes da propria filmagem (roda, asfalto, gente), nao so da camera. anda = quadros da fonte com o obturador aberto."""
    i=int(np.clip(q,0,max(0,b-a-1)));m=float(np.percentile(np.hypot(*np.moveaxis(fluxo(f,a+i,a+i+1),2,0)),97))*anda if b>a else 0;n=int(np.clip(np.ceil(m/px),1,15))
    return sum(entre(f,a,b,q+((k+.5)/n-.5)*anda,rep) for k in range(n))/n if n>1 else entre(f,a,b,q,rep)
def entre(f,a,b,q,rep):
    q=float(np.clip(q,0,b-a));i=int(q);j=min(i+1,b-a)
    while i in rep:i-=1
    while j in rep and j<b-a:j+=1
    A=cru(f,a+i)
    if j==i:return A.astype('f4')
    t=(q-i)/(j-i)
    if t<.05:return A.astype('f4')
    B=cru(f,a+j)
    if t>.95:return B.astype('f4')
    h,w=A.shape[:2];gx,gy=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4'));o=0
    for X,(m,n),s,pe in((A,(a+i,a+j),t,1-t),(B,(a+j,a+i),1-t,t)):
        fl=fluxo(f,m,n);o=o+pe*cv2.remap(X,(gx-s*fl[...,0]).astype('f4'),(gy-s*fl[...,1]).astype('f4'),1,borderMode=2).astype('f4')
    return o
# ---------- cor: a pele de todo plano chega no mesmo ponto
PELE=C.get('pele',[50,14,20])
def lab(x):return cv2.cvtColor(np.clip(x,0,255).astype('f4')/255,cv2.COLOR_BGR2LAB)
def medir(p,R,tem):
    f,a,b=p['fonte'],p['de'],p['ate'];X=[];S=[]
    for i in np.linspace(a,b,5).astype(int):
        o=lab(cru(f,i));X.append(cv2.resize(o,(80,80),interpolation=3).reshape(-1,3))
        if tem:t=R[i-a];s=int(t[2]*.35);y,x=int(t[1]+t[2]*.12),int(t[0]);S.append(o[max(0,y-s):y+s,max(0,x-s):x+s].reshape(-1,3))
    X=np.concatenate(X);lo,hi=np.percentile(X[:,0],[1.5,97]);luz,cro=p.get('casar',[1,1]);xs=[lo*.9,hi];ys=[1.,float(np.clip(hi,68,82))];k,ro=1.,0.
    if S:
        S=np.concatenate(S);g=(S[:,0]>np.percentile(S[:,0],45))&(S[:,1]>2)&(S[:,2]>2);s=np.median(S[g] if g.sum()>50 else S,0)
        if luz>0:xs.insert(1,float(s[0]));ys.insert(1,float(s[0]+(PELE[0]-s[0])*.75*luz));xs[2]=max(xs[2],xs[1]+8);ys[2]=max(ys[2],ys[1]+10)
        k=float(np.clip((np.hypot(*PELE[1:])/max(np.hypot(s[1],s[2]),1))**(.85*cro),.45,1.6));ro=float(np.clip((np.arctan2(PELE[2],PELE[1])-np.arctan2(s[2],s[1]))*.8*cro,-.5,.5))
    g=np.arange(0,101,.5);v=np.interp(np.r_[np.zeros(12),g,np.full(12,100)],np.maximum.accumulate(np.r_[0,xs,100]+np.arange(len(xs)+2)*1e-3),np.r_[0,ys,max(ys[-1],92)]);w=np.hanning(25);return np.convolve(v,w/w.sum(),'valid'),k,ro
def cor(x,m,p):
    cur,k,ro=m;o=lab(x);l=np.interp(o[...,0],np.arange(0,101,.5),cur)*p.get('luz',1.);a=(o[...,1]*np.cos(ro)-o[...,2]*np.sin(ro))*k;b=(o[...,1]*np.sin(ro)+o[...,2]*np.cos(ro))*k
    c=np.hypot(a,b)+1e-3;n=np.where(c>44,44+(c-44)*.5,c);a*=n/c;b*=n/c;return np.clip(cv2.cvtColor(np.dstack([l,a,b]).astype('f4'),cv2.COLOR_LAB2BGR),0,1)*255
# ---------- fundo desfocado pela profundidade (Depth Anything V2 Small)
def profundidade(p):
    import onnxruntime as ort
    o=ort.SessionOptions();o.intra_op_num_threads=1;s=ort.InferenceSession(M+'/dav2.onnx',o,providers=['CPUExecutionProvider']);D=[];f=p['fonte']
    for i in range(p['de'],p['ate']+4,4):
        x=cru(f,min(i,p['ate']))[...,::-1];h,w=x.shape[:2];W=max(14,round(392*w/h/14)*14);z=((cv2.resize(x,(W,392),interpolation=3)/255.-[.485,.456,.406])/[.229,.224,.225]).astype('f4').transpose(2,0,1)[None];D.append(s.run(None,{s.get_inputs()[0].name:z})[0].squeeze())
    D=np.array(D);a,b=np.percentile(D,[2,98]);return np.clip((D-a)/(b-a),0,1)
def guia(D,im,r=12,e=.0015):
    h,w=im.shape[:2];I=cv2.cvtColor(cv2.resize(im.astype('f4'),(w//2,h//2),interpolation=3),6)/255;q=cv2.resize(D.astype('f4'),(w//2,h//2));b=lambda z:cv2.blur(z,(2*r+1,)*2)
    mi,mq=b(I),b(q);a=(b(I*q)-mi*mq)/(b(I*I)-mi*mi+e);return cv2.resize(np.clip(b(a)*I+b(mq-a*mi),0,1),(w,h))
def desfoca(x,D,q,t,f):
    z=q/4;i=min(int(z),len(D)-1);d=D[i]*(1-(z-i))+D[min(i+1,len(D)-1)]*(z-i);h,w=x.shape[:2];y,c=int(np.clip(t[1]/h,0,.99)*d.shape[0]),int(np.clip(t[0]/w,0,.99)*d.shape[1]);s=float(np.median(d[max(0,y-9):y+9,max(0,c-9):c+9]))
    G=guia(d,x);m=np.clip((s*.72-G)/(s*.35+.05),0,1);m=cv2.GaussianBlur(m,(0,0),2)[...,None];r=int(f*w/110)|1;K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,)*2).astype('f4')
    y=(x/255)**2.4;pe=m+.02;B=cv2.filter2D(y*pe,-1,K)/cv2.filter2D(np.repeat(pe,3,2),-1,K);return x*(1-m)+(np.clip(B,0,1)**(1/2.4)*255)*m   # so o fundo entra na conta: sem halo do corpo
def faz(p):
    f,a,b=p['fonte'],p['de'],p['ate'];sai=f"{PUB}/{p['id']}";os.makedirs(sai,exist_ok=True)
    for z in glob.glob(sai+'/*.jpg'):os.remove(z)
    R,tem=rosto(p);rep=repetidos(p);u,c,vel=curva(p);d=dur(p);m=medir(p,R,tem);D=profundidade(p) if p.get('dof') else None;k=C['planos'].index(p);sob=.72 if C['planos'][min(k+1,len(C['planos'])-1)].get('entra')=='particulas' else SOBRA;tot=int(np.ceil((d+sob)*FPS))+1;out=[]
    fim=min(len(lista(f)),p.get('limite',b))
    for i in range(tot):
        s=i/FPS/d
        q=np.interp(s,u,c)*(b-a) if s<=1 else (b-a)+(s-1)*d*FPS*.4
        q=min(q,fim-a);x=exposto(f,a,max(b,fim),q,rep,(b-a)/d*float(np.interp(min(s,1),u,vel))/30*p['obturador']/360) if p.get('obturador') else entre(f,a,max(b,fim),q,rep);qi=min(int(q),len(R)-1);t=R[qi]+(R[min(qi+1,len(R)-1)]-R[qi])*(q-qi)   # posicao entre quadros, igual a imagem: arredondar aqui da microssalto na camera travada
       
        if D is not None:x=desfoca(x,D,min(q,b-a),t,p['dof'])
        if p.get('limpa'):                                                  # compressao da fonte aparece na sombra: alisa so o plano liso
            for r,e in((8,4.),(3,2.6)):                                         # filtro guiado por ele mesmo: segura contorno, desfaz bloco
                B=lambda z:cv2.blur(z,(2*r+1,)*2);m1=B(x);v=B(x*x)-m1*m1;k=v/(v+(e*p['limpa'])**2);x=B(k)*x+B((1-k)*m1)
        x=x+(x-cv2.GaussianBlur(x,(0,0),1.3))*p.get('nitidez',.5);cv2.imwrite(f'{sai}/{i:05d}.jpg',cor(x,m,p).astype('u1'),[1,94]);out.append([round(float(z),2) for z in t])
    h,w=x.shape[:2];json.dump(dict(w=w,h=h,n=tot,achou=tem,rosto=out),open(sai+'/rastro.json','w'));return p['id'],tot,'rosto' if tem else 'SEM ROSTO',f'camera lenta {d*FPS/(b-a):.1f}x',f'{len(rep)} repetidos'
if __name__=='__main__':
    ids=sys.argv[2].split(',') if len(sys.argv)>2 else None;[pasta(f) for f in C['fontes']]
    with Pool(4) as P:
        for r in P.imap_unordered(faz,[p for p in PL if not ids or p['id'] in ids],1):print(*r,flush=True)
    J={p['id']:json.load(open(f"{PUB}/{p['id']}/rastro.json")) for p in PL};json.dump(J,open(PUB+'/rastros.json','w'))
