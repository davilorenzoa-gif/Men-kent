"""monta as cenas e recortes a partir das fotos ampliadas (u/*.png) e máscaras (u/*_m.png). saída b/*.npy"""
import cv2,numpy as np,os
f32=np.float32;os.makedirs('b',exist_ok=True);PAD=1700
L=lambda *p:np.int32(p).reshape(-1,2)
FORA=dict(vermF=[L(300,0,1005,0,1005,620,840,690,690,740,560,900,540,1080,300,1080),L(1830,0,2560,0,2560,1040,2210,1060,2120,820,1960,700,1840,690)],verdeF=[L(1700,540,2560,540,2560,1080,2080,1080,2075,1000,2050,880,1900,790,1870,750,1790,680),L(2060,700,2560,700,2560,1500,2066,1500)],
 brancoQ=[L(0,0,1300,0,1300,770,1290,900,1000,960,880,1040,0,1200),L(1300,0,2560,0,2560,640,1600,640,1500,680,1400,740,1300,770)],vermQ=[L(2190,800,2560,800,2560,1040,2235,1000)],azulR=[L(1455,700,2560,700,2560,1500,1440,1500,1470,1200)])
DENTRO=dict(azulF=[L(310,1030,420,1040,800,1230,1300,1290,1900,1160,2100,1100,2070,1250,1960,1400,1880,1470,1600,1490,1530,1500,1000,1470,560,1390,340,1290,310,1200)],pretoC=[L(330,60,560,0,2060,0,2260,80,2420,420,2440,900,2380,1250,1900,1400,1250,1440,700,1380,200,1230,140,800,150,400)])
PLACA=dict(verdeF=[L(1068,1288,1482,1282,1482,1372,1070,1382)],brancoF=[L(1042,1366,1518,1356,1520,1448,1046,1466)],brancoQ=[L(1040,1352,1312,1398,1312,1476,1042,1422)],pretoC=[L(890,1120,1785,1100,1785,1240,900,1290)],verdeQ2=[L(450,1378,722,1412,722,1494,452,1458)])
G=dict(pretoF=(1.25,1.0,.55),verdeF=(.74,1.22,.75),vermF=(1.10,1.45,.75),brancoF=(.98,1.1,.75),azulF=(.70,1.30,.75),azulR=(1.5,1.15,1),vermQ=(.95,1.22,1),verdeQ2=(.86,1.18,1),brancoQ=(1.0,1.1,1),pretoC=(.72,.6,1))
def le(k):
    a=cv2.imread(f'u/{k}.png');m=cv2.imread(f'u/{k}_m.png',0).astype(f32)/255
    for p in FORA.get(k,[]):cv2.fillPoly(m,[p],0)
    for p in DENTRO.get(k,[]):z=np.zeros_like(m);cv2.fillPoly(z,[p],1);m=np.maximum(m,cv2.GaussianBlur(z,(0,0),2))
    n,l,s,_=cv2.connectedComponentsWithStats((m>.5).astype(np.uint8));m*=cv2.GaussianBlur((l==1+np.argmax(s[1:,4])).astype(f32),(0,0),3)>.02 if n>1 else 1
    for p in PLACA.get(k,[]):
        z=np.zeros_like(m);cv2.fillPoly(z,[p],1);z=cv2.GaussianBlur(z,(0,0),1.5)[...,None];a=(a*(1-z)+np.linspace(26,14,a.shape[0])[:,None,None]*z).astype(np.uint8)
    if k=='verdeF':z=np.zeros_like(m);cv2.fillPoly(z,[L(860,620,1690,610,1840,835,760,840)],1);z=cv2.GaussianBlur(z,(0,0),6)[...,None];a=(a*(1-z*.80)).astype(np.uint8)
    if k=='azulF':h=cv2.cvtColor(a,40).astype(f32);w=(np.clip((h[...,1]-90)/60,0,1)*(abs(h[...,0]-100)<16));h[...,0]+=11*w;h[...,1]=np.clip(h[...,1]*(1+.35*w),0,255);h[...,2]*=1-.18*w;a=cv2.cvtColor(h.clip(0,255).astype(np.uint8),54)
    if k=='vermF':h=cv2.cvtColor(a,40).astype(f32);w=np.clip((h[...,1]-60)/60,0,1)*((h[...,0]<14)|(h[...,0]>172));h[...,0]=np.where(w>.3,(h[...,0]-3)%180,h[...,0]);h[...,1]=np.clip(h[...,1]*(1+.35*w),0,255);a=cv2.cvtColor(h.astype(np.uint8),54)
    if k=='azulR':z=np.zeros_like(m);cv2.ellipse(z,(686,1239),(158,166),0,0,360,1,-1);z=cv2.GaussianBlur(z,(0,0),2)[...,None];a=np.clip(a*(1+1.5*z)+10*z,0,255).astype(np.uint8)
    return a,m
def curva(x,c):return np.where(x<.5,.5*(2*x)**c,1-.5*(2-2*x)**c)
def carro(a,k):
    g,s,_=G[k];x=a.astype(f32)/255*g;l=(x@f32([.11,.59,.3]))[...,None];x=np.clip(l+(x-l)*s,0,1.6);x=np.where(x>.7,.7+.3*(1-np.exp(-(x-.7)/.3)),x);return curva(x,1.28)*255
def fundo(a,q=.52):
    l=(a.astype(f32)/255@f32([.11,.59,.3]))[...,None];s=a.astype(f32)/255;x=l+(s-l)*.16;x=curva(np.clip(x,0,1),1.35)*q;return x*f32([1.05,1.0,.97])*255
def limpo(a,m):
    """tira o carro: emenda cada linha pelos dois lados"""
    h=cv2.dilate((m>.04).astype(np.uint8),np.ones((41,41)));g=cv2.GaussianBlur(a.astype(f32),(0,0),12);p=a.astype(f32);W=a.shape[1]
    for y in range(a.shape[0]):
        x=np.where(h[y])[0]
        if len(x):
            i,j=x[0],x[-1];e=g[y,i-8] if i>10 else None;d=g[y,j+8] if j<W-11 else None;e=d if e is None else e;d=e if d is None else d
            if e is None:e=d=f32([40,40,40])
            t=np.linspace(0,1,j-i+1)[:,None];p[y,i:j+1]=e*(1-t)+d*t
    M=cv2.GaussianBlur(h.astype(f32),(0,0),9)[...,None];return cv2.GaussianBlur(p,(0,0),14)*M+a*(1-M),M
def estende(b,ch=None):
    """completa em cima e embaixo pra foto deitada virar vertical"""
    H,W=b.shape[:2];ch=b if ch is None else ch;o=cv2.copyMakeBorder(cv2.copyMakeBorder(ch,H-1,H-1,0,0,cv2.BORDER_REFLECT_101),max(0,PAD-H+1),max(0,PAD-H+1),0,0,1)[-(H+2*PAD):] if PAD>=H else cv2.copyMakeBorder(ch,PAD,PAD,0,0,cv2.BORDER_REFLECT_101);o[PAD+H:]=cv2.GaussianBlur(b[-24:].mean(0)[None].astype(f32),(0,0),30);o[PAD:PAD+H]=b
    s=cv2.resize(cv2.GaussianBlur(cv2.resize(o,None,fx=.25,fy=.25,interpolation=3),(0,0),16),(W,H+2*PAD),interpolation=1);y=np.arange(H+2*PAD,dtype=f32)[:,None,None];d=np.maximum(np.maximum(PAD-y,y-PAD-H),0);w=np.clip(d/300,0,1)*(y<PAD);o=o*(1-w)+s*w
    o*=np.where(y<PAD,np.exp(-np.maximum(PAD-y,0)/620),np.exp(-np.maximum(y-PAD-H,0)/900));r=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(H+2*PAD,W)).astype(f32),(0,0),1.3)[...,None];return o*(1+.35*r*w)
def salva(n,x):np.save(f'b/{n}.npy',np.clip(x+.5,0,255).astype(np.uint8))
def pre(c,m):return np.dstack([c*m[...,None],m*255])
def esc(x,q):return x if q==1 else cv2.resize(x,None,fx=q,fy=q,interpolation=3)
if __name__=='__main__':
    C={k:le(k) for k in G};lim={k:limpo(*C[k]) for k in('verdeF','vermF','brancoF','azulF')}
    CAR=dict(pretoF=(1305,850,.405),verdeF=(1275,1010,.60),vermF=(1400,935,.575),brancoF=(1280,1000,.62),azulF=(1220,930,.52))
    for k in G:
        a,m=C[k];c=carro(a,k);q=G[k][2]
        if k in CAR:
            if k=='pretoF':
                x,y,s=CAR['vermF'];X,Y,S=CAR[k];r=s/S;b=fundo(lim['vermF'][0],.46);b=cv2.warpAffine(b,f32([[-r,0,X+x*r],[0,r,Y-y*r+20]]),(a.shape[1],a.shape[0]),borderMode=cv2.BORDER_REFLECT_101)
                z=np.zeros(m.shape,f32);cv2.ellipse(z,(1290,1560),(1180,75),0,0,360,1,-1);b=b*(1-.85*cv2.GaussianBlur(z,(0,0),38)[...,None])
            else:b=fundo(lim[k][0],{'verdeF':.40,'brancoF':.44}.get(k,.50))
            e=estende(b);M=np.zeros(e.shape[:2],f32);M[PAD:PAD+m.shape[0]]=m;K=np.zeros_like(e);K[PAD:PAD+m.shape[0]]=c;e=e*(1-M[...,None])+K*M[...,None]
        else:
            b=fundo(a,{'azulR':.62,'pretoC':.30,'verdeQ2':.75}.get(k,.50));b=b*(1-m[...,None])+c*m[...,None]
            if k=='brancoQ':z=np.zeros_like(m);cv2.fillPoly(z,[L(0,0,1330,0,1330,560,1100,640,0,640)],1);z=cv2.GaussianBlur(z,(0,0),40)[...,None]*(1-m[...,None]);b=b*(1-z)+cv2.GaussianBlur(b,(0,0),70)*z
            if k=='vermQ':                                        # tira a faixa clara do estande e alisa o chão até a borda
                y,x=np.mgrid[0:a.shape[0],0:a.shape[1]].astype(f32);w=np.maximum(np.clip((y-1540)/150,0,1),np.clip((x-1640)/160,0,1)*np.clip((y-1270)/130,0,1));w=w*w*(3-2*w)*(1-m);r=cv2.GaussianBlur(np.random.default_rng(3).normal(0,1,m.shape).astype(f32),(0,0),1.3);liso=f32([49,46,45])*(1+.12*r[...,None])*(1-.55*cv2.GaussianBlur(np.roll(m,40,0),(0,0),45)[...,None]);b=b*(1-w[...,None])+liso*w[...,None]
            if k=='pretoC':b=c*m[...,None]+b*(1-m[...,None])
            e=estende(b,fundo(limpo(a,m)[0],.42) if k!='pretoC' else None)
        salva(k,esc(e,q))
        if k in CAR or k=='brancoQ':
            y,x=np.where(m>.3);x0,x1,y0,y1=max(0,x.min()-10),x.max()+10,max(0,y.min()-10),y.max()+10;salva(k+'_c',pre(c,m)[y0:y1,x0:x1] if k=='brancoQ' else cv2.resize(pre(c,m)[y0:y1,x0:x1],None,fx=1000/(x1-x0),fy=1000/(x1-x0),interpolation=3));np.save(f'b/{k}_o.npy',np.array([x0,y0,1 if k=='brancoQ' else (x1-x0)/1000]))
        print(k,e.shape,flush=True)
    # peças do carro preto (pra última montagem)
    a,m=C['pretoF'];c=carro(a,'pretoF');z=np.zeros(m.shape,np.uint8);cv2.fillPoly(z,[L(560,500,1000,470,1700,465,2180,490,2060,700,1830,900,680,900,600,720)],1);cv2.fillPoly(z,[L(0,0,2558,0,2558,520,2180,505,2150,490,1700,465,1000,470,560,500,300,520,0,520)],2)
    for n,i in(('capo',1),('teto',2),('frente',0)):salva('p_'+n,cv2.resize(pre(c,m*cv2.GaussianBlur((z==i).astype(f32),(0,0),1.5)),None,fx=.4,fy=.4,interpolation=3))
    for n in('base','meio','gaiola'):
        x=cv2.imread(f'u/ch_{n}.png',-1).astype(f32);w=x[...,3:]/255;v=x[...,:3];l=v@f32([.11,.59,.3]);v=l[...,None]+(v-l[...,None])*.75;v=curva(np.clip(v/255*1.05,0,1),1.35)*255;salva('ch_'+n,np.dstack([v*w,w*255]))
