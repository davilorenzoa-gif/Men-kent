# brain.py : base limpa do plano do Brainiac (q 574..1341), cores da captura; rosto/jaqueta = captura HD, boca/piscada/mao/fundo descoberto = video limpo
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from campo import *; from look import aplica_lut; import camadas
from marcos import LAB,TROCA; from clark import interp2,mapas as _mapas,cola,poros,camada
FUS=7; K=json.load(open(S+'src/brain/K.json')); NK={k:n for k,n,q in K}; CX={int(k):v for k,v in json.load(open(S+'src/brain/caixas.json')).items()}
TX=np.load(S+'src/brain/tx.npy'); Z=1.5012
def tx(q): return float(np.interp(q,np.arange(574,1346),TX))
def kq(q): return (q-591.5)/2.5
def mapas(i,q):
    """pessoa (N,N,2) e fundo, em deslocamento captura - referencia"""
    if i=='27971062' and q<600 and os.path.isdir(S+'mov2/brainR'):
        r=_mapas('brainR',i,min(q,598),passo=2,ini=574,fmt='05d'); 
        if q<=590: return r
        w=(q-590)/10; m=_mapas('brain',i,max(kq(q),0),passo=2,ini=0,fmt='04d'); return [a*(1-w)+b*w for a,b in zip(r,m)]
    return _mapas('brain',i,min(max(kq(q),0),282),passo=2,ini=0,fmt='04d')
@functools.lru_cache(3)
def Mq(k): return cv2.imread(S+f'src/brain/M/{NK[k]:05d}.jpg')
@functools.lru_cache(3)
def Bq(k): return cv2.imread(S+f'src/brain/B/{k:04d}.png')
_LM=None
def lutM():
    global _LM
    if _LM is None: _LM=np.load(S+'src/brain/lutM.npy') if os.path.exists(S+'src/brain/lutM.npy') else 0
    return _LM
def _fr(k,q,W,rosto):
    """quadro k do video limpo na grade da saida do instante q; devolve imagem uint8 e peso do rosto ampliado"""
    s=W/1080; t=tx(q); A=np.float64([[Z*s,0,t*s+.5*s-.5],[0,Z*s,-1.7*s+.5*s-.5]]); m=Mq(k); 
    o=cv2.warpAffine(m,A,(W,W),flags=cv2.INTER_CUBIC if Z*s>=1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    if not rosto or not os.path.exists(S+f'src/brain/B/{k:04d}.png'): return o,np.zeros((W,W),np.float32)
    b=Bq(k); x0,y0,x1,y1=CX[k][:4]; zz=Z*s/2; B=b if zz>.8 else cv2.GaussianBlur(b,(0,0),.42/zz); A2=np.float64([[zz,0,(x0-.25)*Z*s+t*s+.5*s-.5],[0,zz,(y0-.25)*Z*s-1.7*s+.5*s-.5]]); p=cv2.warpAffine(B,A2,(W,W),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    w=np.zeros((W,W),np.float32); a,c,d,e=[int(round(v)) for v in ((x0*Z+t)*s,(y0*Z-1.7)*s,(x1*Z+t)*s,(y1*Z-1.7)*s)]; f=max(2,int(9*s)); a2=a+f if a>1 else a-9*f; c2=c+f if c>1 else c-9*f; d2=d-f if d<W-1 else d+9*f; e2=e-f if e<W-1 else e+9*f
    cv2.rectangle(w,(a2,c2),(d2,e2),1.,-1); w=cv2.GaussianBlur(w,(0,0),f*.45); return p,w
def video(q,W):
    """video limpo no instante q (interpolado), cor da captura: (quadro inteiro float, peso onde ha rosto ampliado)"""
    u=max(kq(q),0); k=min(int(u),len(K)-2); u=min(u-k,1.); a,wa=_fr(k,q,W,True); b,wb=_fr(k+1,q,W,True); fa,_=_fr(k,q,W,False); fb,_=_fr(k+1,q,W,False)
    a=np.clip(a*wa[...,None]+fa*(1-wa[...,None]),0,255).astype(np.uint8) if wa.any() else fa; b=np.clip(b*wb[...,None]+fb*(1-wb[...,None]),0,255).astype(np.uint8) if wb.any() else fb
    o=interp2(a,b,float(u)); L=lutM(); o=aplica_lut(o,L) if not isinstance(L,int) else o; return o,np.minimum(wa,wb)
def nl(x,s=6.):
    m=cv2.GaussianBlur(x,(0,0),s); return (x-m)/(np.sqrt(np.maximum(cv2.GaussianBlur(x*x,(0,0),s)-m*m,0))+5)
def sm(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
@functools.lru_cache(8)
def _V(i): a=camadas.alfa(i,1); D=camadas.dist(a,1); return sm(D,7,12).astype(np.float32)
@functools.lru_cache(8)
def mat(i): return cv2.imread(S+f'fc/mt/{i}.png',0).astype(np.float32)/255
@functools.lru_cache(8)
def mlab(i,dx,dy,bl):
    m=np.zeros((1080,1920),np.float32); x,y,h=LAB[i]; cv2.ellipse(m,((x,y),(2*(h+dx),2*(h*.42+dy)),0),1.,-1); return cv2.GaussianBlur(m,(0,0),bl)
def base(q,W,pessoa=False,info=False):
    if q>=1297: O,_=video(q,W); return (O,np.ones((W,W),np.float32)) if pessoa else O
    L=[]
    for j,(i,a,b) in enumerate(TROCA):
        w=1.
        if j>0 and q<a+FUS: w=min(w,np.clip((q-(a-FUS))/(2*FUS),0,1))
        if j<len(TROCA)-1 and q>b-FUS: w=min(w,np.clip(((b+FUS)-q)/(2*FUS),0,1))
        if (a-FUS if j else 0)<q<(b+FUS if j<len(TROCA)-1 else 9999) and w>0: L.append((i,w*w*(3-2*w)))
    s=sum(w for _,w in L); tem=q>=591.5; M,_=video(q,W) if tem else (None,None); O=0; mb=0; lb=0; P=0
    for i,w in L:
        f,b=mapas(i,q); k,(F,B,A)=camada(i,W); X=desenha(F,f,W,k).astype(np.float32); Y=desenha(B,b,W,k).astype(np.float32); al=np.clip(desenha(A,f,W,k).astype(np.float32)/255,0,1)[...,None]; v=np.clip(desenha(_V(i),b,W,1),0,1)
        # fora da captura
        mp=b+np.stack([Xg/K5,Yg/K5],-1); fora=((mp[...,0]<1)|(mp[...,0]>1918)|(mp[...,1]<1)|(mp[...,1]>1078)).astype(np.float32); v=v*(1-cv2.resize(cv2.GaussianBlur(fora,(0,0),1.5),(W,W)))
        if tem: Y=Y*v[...,None]+M*(1-v[...,None])
        O=O+(X*al+Y*(1-al))*(w/s); mb=mb+desenha(mlab(i,34,24,7),f,W,1)*(w/s); lb=lb+desenha(mlab(i,10,4,4),f,W,1)*(w/s); P=P+np.clip(desenha(mat(i),f,W,1),0,1)*(w/s)
    if tem:
        n=360; g1=cv2.resize(O,(n,n),interpolation=cv2.INTER_AREA); g2=cv2.resize(M,(n,n),interpolation=cv2.INTER_AREA); l=lambda z:cv2.GaussianBlur(z[...,0]*.114+z[...,1]*.587+z[...,2]*.299,(0,0),.9); e=cv2.GaussianBlur(np.abs(nl(l(g1))-nl(l(g2))),(0,0),2.2); d=cv2.GaussianBlur(np.abs(g1-g2).max(2),(0,0),2.2); me=np.maximum(sm(e,.42,.72)*sm(d,7,18),sm(d,26,48)); me=cv2.GaussianBlur(cv2.dilate(me,np.ones((5,5),np.uint8)),(0,0),2.)
        if q>1283: me=np.maximum(me,np.clip((q-1283)/12,0,1))
        me=cv2.resize(me.astype(np.float32),(W,W),interpolation=cv2.INTER_LINEAR); m=np.maximum(np.clip(mb,0,1),me); O=cola(O,poros(O,M,np.maximum(lb,me),W),m) if q<1180 else O*(1-m[...,None])+M*m[...,None]
        if info: return O,P,me,M
    if info: return O,P,np.zeros((W,W),np.float32),O
    return (O,P) if pessoa else O
_L=None
def base_cor(q,W):
    global _L
    if _L is None: _L=np.load(S+'src/brain/lut.npy')
    O,P=base(q,W,pessoa=True); return aplica_lut(O,_L),P
def livre_q(q): return livre(q)
