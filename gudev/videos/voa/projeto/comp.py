"""python3 comp.py <exr> <png> [quadros,separados] [n/resto] : render + céu filmado (Mixkit) + névoa + cor + texto -> 1080x1920"""
import os;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import OpenEXR,cv2,sys,json,math,subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
E_,S_=sys.argv[1:3];W,H=1080,1920;BT,O=.41958,1.512;fr=lambda b:(O+BT*b)*24;be=lambda f:(f/24-O)/BT
CORTES=dict(S1=(-3.6,5),S2=(5,8.5),S3=(8.5,13),S4=(13,17),S5=(17,21),S6=(21,29),S7=(29,41),S8=(41,45),S9=(45,58.6))
FX={k:(max(0,round(fr(a))),round(fr(b))-1) for k,(a,b) in CORTES.items()};N=FX['S9'][1]+1
cl=lambda x:max(0.,min(1.,x));io=lambda x:x*x*(3-2*x);out=lambda x:1-(1-x)**3
lin=lambda x:np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4).astype('f4')
srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.power(np.maximum(x,1e-6),1/2.4)-.055).astype('f4')
# ---- céu: arquivo, instante inicial, velocidade, escala, desloc. x, horizonte da filmagem (0-1), cor, ganho
CEU=dict(S3=('44690',2,1.0),S4=('10095',7,1.2),S5=('10095',1,1.2),S6=('10095',12,1.0),S7=('10095',4,1.0),S8=('6805',1,3.0),S9=('10095',14,1.0))
_c={}
def quadro(id_,t):
    if id_ not in _c:c=cv2.VideoCapture(f'mk/{id_}.mp4');_c[id_]=[c,c.get(5),int(c.get(7)),{},-1]
    c,fps,n,q,u=_c[id_];x=min(n-2.01,t*fps);i=int(x)
    def g(k):
        if k not in q:
            if not(_c[id_][4]<k<=_c[id_][4]+40):c.set(1,k);_c[id_][4]=k-1
            while _c[id_][4]<k:ok,im=c.read();_c[id_][4]+=1
            if len(q)>4:q.clear()
            q[k]=im
        return q[k]
    a,b=g(i),g(i+1);return cv2.addWeighted(a,1-(x-i),b,x-i,0)[...,::-1].astype('f4')/255
rn=np.random.default_rng(3)
def fbm(w,h,s,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),'f4');k=1.;t=0
    for o in range(6):
        g=r.random((max(2,int(h/s*2**o))+3,max(2,int(w/s*2**o))+3)).astype('f4');a+=k*cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC);t+=k;k*=.52
    return a/t
NEV=[fbm(1600,2400,620,i) for i in(1,2,3)]
def nevoa(f,k,vx,vy,z=1.0):
    n=NEV[k];cx=800+vx*f;cy=1200+vy*f;M=np.float32([[1/z,0,cx-W/2/z],[0,1/z,cy-H/2/z]])
    x=cv2.warpAffine(n,M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REFLECT);return x
YY=np.linspace(0,1,H,dtype='f4')[:,None];XX=np.linspace(0,1,W,dtype='f4')[None]
def fundo(p,f,cam):
    b=be(f);a,_=FX[p];t=(f-a)/24;id_,t0,v=CEU[p];im=lin(quadro(id_,t0+t*v));h,w=im.shape[:2]
    if p=='S3':                                              # cidade de cima, afastando
        k=1.72-.55*io(cl((b-8.5)/4.5));s=H/h*k;M=np.float32([[s,0,W/2-w/2*s],[0,s,H/2-h*.52*s]]);c=cv2.GaussianBlur(im,(0,0),1.2/ k);g=cv2.warpAffine(c,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT);return g*np.float32([1.35,1.15,1.05])*1.5
    pitch,yaw,roll,lens=cam;fp=H*lens/36;hz=dict(S8=.215).get(p,.215)
    s={'S4':2.45,'S5':2.9,'S6':2.35,'S7':3.1,'S8':2.6,'S9':2.4}[p];s*=1+.012*t;s*=1.5 if h<=720 else 1/1
    yh=H/2+fp*math.tan(pitch)*(.55 if p!='S7' else 1)
    x0={'S4':.42,'S5':.50,'S6':.40,'S7':.36,'S8':.5,'S9':.37}[p]*w;dx=-fp*math.tan(yaw)*(.30 if p in('S5',) else .5)
    ys=min(yh-hz*h*s,0 if p=='S8' else 1e9)
    s=max(s,(H-ys)/h);tx=W/2-x0*s+dx;tx=min(0,max(W-w*s,tx))
    # céu acima do quadro: continua o gradiente do topo
    top=cv2.GaussianBlur(im[:26].mean(0,keepdims=True),(0,0),60);M=np.float32([[s,0,tx],[0,s,ys]])
    g=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if ys>1:
        lt=cv2.warpAffine(np.repeat(top,4,0),np.float32([[s,0,tx],[0,1,0]]),(W,4),borderMode=cv2.BORDER_REPLICATE)[:1]
        y=np.arange(H,dtype='f4')[:,None,None];q=np.clip((ys+90-y)/150,0,1);q=q*q*(3-2*q);esc=np.clip((ys-y)/max(ys,700),0,1)
        cima=lt*(1-esc*np.float32([.62,.46,.26]));g=g*(1-q)+cima*q
    return g*{'S8':np.float32([1.12,.86,.66])}.get(p,np.float32([1.10,.93,.80]))
FA='img/Archivo.ttf';_f={}
def fonte(t):
    if t not in _f:
        x=ImageFont.truetype(FA,t)
        try:x.set_variation_by_axes([125,820] if x.get_variation_axes()[0]['name'] in(b'Width','Width') else [820,125])
        except Exception:pass
        _f[t]=x
    return _f[t]
# texto: b0,b1,linhas,tamanho,y,modo
TX=[(-4.6,-.05,['Sua loja','fecha.'],150,250,'n'),(0,4.85,['Seu site','não.'],190,230,'h'),
 (5.1,8.4,['Seu negócio','não nasceu'],124,240,'n'),(8.6,11.6,['pra ficar','no chão.'],150,240,'n'),
 (13.05,16.9,['Acorda lá','em cima.'],158,215,'h'),
 (21.1,24.9,['Enquanto','você dorme,'],140,215,'n'),(25,28.9,['seu site','trabalha.'],150,215,'h'),
 (29.05,32.9,['Ele mostra.'],138,170,'h'),(33,36.9,['Ele explica.'],138,170,'h'),(37,40.9,['Ele vende.'],138,170,'h'),
 (41.2,44.8,['Só falta','o seu.'],180,240,'h'),(51,99,['Sites que vendem.'],92,1390,'n'),(52.6,99,['@gudev.ofc'],58,1500,'n')]
def camada(f):
    b=be(f);A=np.zeros((H,W),'f4')
    for b0,b1,ls,tm,y,m in TX:
        if not b0<=b<b1:continue
        for i,l in enumerate(ls):
            x=(b-b0-i*.42)/(.75 if m=='n' else .42)
            if x<0:continue
            e=out(cl(x));z=(1+.16*(1-e)) if m=='h' else 1;F=fonte(int(tm));w=F.getlength(l);k=min(1,(W-130)/w)
            im=Image.new('L',(W,int(tm*1.5)));ImageDraw.Draw(im).text((W/2,tm*.75),l,font=F,fill=255,anchor='mm');g=np.asarray(im,'f4')/255;h=g.shape[0]
            yy=y+i*tm*k*1.02+h/2+(1-e)*(46 if m=='n' else 0);s=k*z*(1+.010*(b-b0));M=np.float32([[s,0,W/2-W/2*s],[0,s,yy-h/2*s]])
            al=e*(1 if b1>90 else cl((b1-b)/.35));A=np.maximum(A,cv2.warpAffine(g,M,(W,H),flags=cv2.INTER_LINEAR)*al)
    return A
def aces(x):x=x*.80;return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
CJ={}
def faz(f):
    p=next(k for k,(a,z) in FX.items() if a<=f<=z);b=be(f);t=f/24
    if p not in CJ:CJ[p]=json.load(open(f'{E_}/{p}.json'))
    cam=CJ[p][str(f)];r=np.ascontiguousarray(OpenEXR.File(f'{E_}/{p}_{f:04d}.exr').channels()['RGBA'].pixels.astype('f4'));r=np.nan_to_num(np.clip(r,0,200))
    r=cv2.resize(r,(W,H),interpolation=cv2.INTER_CUBIC);r=np.maximum(r,0);d=cv2.GaussianBlur(r,(0,0),1.6);r=np.maximum(0,r+(r-d)*.55);al=np.clip(r[...,3:],0,1);c=r[...,:3]
    if p in('S1','S2'):
        g=c*1.55
        if p=='S1':g=g*(1+.0*b)
        # poeira em volta da luz
        n=np.clip(nevoa(f,0,2,1.2,1.1)-.42,0,1)*2;L=cv2.GaussianBlur(cv2.resize(g,(W//8,H//8)),(0,0),16);L=cv2.resize(L,(W,H));k=.35*cl(b/1)+(.9*cl((b-3)/2) if p=='S1' else 1.1);g=g+L*(n[...,None]*k+.10)
    else:
        q=fundo(p,f,cam)
        if p=='S3':
            g=q*(1-al)+c*1.7
        else:
            luzc=cv2.resize(cv2.GaussianBlur(cv2.resize(q,(W//10,H//10)),(0,0),7),(W,H));inv=cv2.GaussianBlur(1-al[...,0],(0,0),9)[...,None]      # luz do céu invade a borda
            ex={'S7':1.0,'S9':1.0}.get(p,.92)
            if p=='S9':q=q*(.40+.60*cl(1-(b-45)/3.5));luzc=luzc*.6
            cc=c*ex+al*luzc*inv*(.08 if p=='S7' else .28);g=q*(1-al)+cc
        # nuvem na frente da base
        def frente(y0,y1,ganho,cor,k,vx,vy,z,corte=.44):
            n=np.clip((nevoa(f,k,vx,vy,z)-corte)*3.6,0,1);m=np.clip((YY-y0)/(y1-y0),0,1);return np.clip(n*m*1.35+np.clip(m-.72,0,1)*1.6,0,1)[...,None]*ganho,np.float32(cor)
        if p in('S4','S5','S6','S9','S7'):
            y0={'S4':.62,'S5':.80,'S6':.70,'S7':.80,'S9':.64}[p];m,co=frente(y0,1.02,.93,(1.05,.70,.46),1,-1.6,-.6,1.25)
            som=.72+.55*nevoa(f,2,-1.6,-.6,.8)[...,None];g=g*(1-m)+co*som*m
        if p=='S3':                                         # entra na nuvem
            k=cl((b-10.3)/2.1);n=nevoa(f,1,3,-34,1.3+.9*k);m=np.clip((n-(.86-.95*k))*3.2,0,1)[...,None]*min(1,k*3);cor=np.float32([.16,.17,.26])*(1-k)+np.float32([1.35,.86,.52])*k**1.6;g=g*(1-m)+cor*(.6+.8*nevoa(f,2,2,-30,1.1)[...,None])*m
        if p=='S4':                                         # sai da nuvem
            k=cl(1-(b-13)/1.5)**1.4;n=nevoa(f,1,3,-40,1.8-.5*k);m=np.clip((n-(.95-.95*k))*3.0,0,1)[...,None]*min(1,k*4);g=g*(1-m)+np.float32([1.5,1.0,.64])*(.65+.7*nevoa(f,2,2,-30,1.0)[...,None])*m
        if p=='S8':                                         # fiapos passando rápido
            for i,ph in enumerate((41.5,42.7,43.9)):
                x=(b-ph)/.5
                if abs(x)<1:n=np.clip((nevoa(f*1,i,0,0,1.2+2.2*(x+1))-.47)*3,0,1)[...,None]*(1-x*x)*.75;g=g*(1-n)+np.float32([1.15,.86,.64])*n
    # clarão nas pancadas
    for h,fo in((0,.35),(5,.6),(13,.9),(17,.35),(21,.3),(29,.35),(33,.35),(37,.35),(41,.45),(45,.6),(50.6,.30)):
        if b>=h-.02:g=g*(1+fo*math.exp(-(b-h)*2.4))
    lo=cv2.resize(g,(W//4,H//4),interpolation=cv2.INTER_AREA);br=np.minimum(np.maximum(lo-.95,0),6);bl=cv2.GaussianBlur(br,(0,0),5)*.45+cv2.GaussianBlur(br,(0,0),22)*.40;an=cv2.GaussianBlur(br,(0,0),sigmaX=60,sigmaY=1.2)*np.float32([1,.55,.35])*.5
    g=g+cv2.resize(bl+an,(W,H));vi=1-.30*(((XX-.5)*1.25)**2+((YY-.5)*1.15)**2)*2;g=g*vi[...,None]
    if b>56.4:g*=1-.0*cl((b-56.4)/2)
    im=srgb(aces(g));lu=im.mean(2,keepdims=True);im=lu+(im-lu)*1.10
    A=camada(f)[...,None]
    if A.max()>0:
        s=cv2.GaussianBlur(A[...,0],(0,0),26)[...,None];im=im*(1-.42*np.clip(s*1.15,0,1));im=im*(1-A)+np.float32([1,.985,.95])*A
    # tremor curto da pancada
    im=im+np.random.default_rng(f).normal(0,.013,(H,W,1)).astype('f4');im=np.clip(im*255,0,255).astype('u1')
    cv2.imwrite(f'{S_}/{f:04d}.png',im[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1])
if __name__=='__main__':
    os.makedirs(S_,exist_ok=True);L=list(range(N)) if len(sys.argv)<4 or sys.argv[3]=='-' else [round(fr(float(x))) for x in sys.argv[3].split(',')]
    if len(sys.argv)>4:n,q=map(int,sys.argv[4].split('/'));L=[f for f in L if f%n==q]
    for f in L:faz(f)
