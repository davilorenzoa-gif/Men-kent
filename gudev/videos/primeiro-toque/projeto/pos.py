# Finalização 4K: ampliação em luz linear, brilho, raios de sol, poeira do impacto, cor, grão e tipografia.
# python3 pos.py <pasta_exr> <saida.mp4|quadro.png> <ini> <fim> [LARGURAxALTURA]
import sys,os,json,subprocess,math
import numpy as np, cv2, OpenEXR
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1)
SRC,OUT,F0,F1=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); W,H=map(int,(sys.argv[5] if len(sys.argv)>5 else "3840x2160").split("x"))
VERT=H>W; AQ=os.path.dirname(os.path.abspath(__file__)); FT=AQ+"/../../beyond-digital/projeto/assets/fonts/"
PL=dict(A=(0,48),B=(60,168),C=(168,224),D=(224,352),E=(352,416),F=(416,480),G=(480,544),H=(544,608),I=(608,644),J=(644,720),K=(720,976))
#      ganho RGB, sombras, luzes, brilho
COR=dict(A=((.52,.37,.27),.10),B=((1.12,1.05,1.0),.07),C=((1.2,1.1,1.02),.07),D=((1.35,1.27,1.2),.06),E=((1.3,1.18,1.08),.08),F=((1.35,1.2,1.08),.08),
 G=((1.15,.94,.80),.09),H=((.62,.44,.32),.10),I=((.52,.37,.27),.10),J=((.60,.42,.31),.12),K=((1.55,1.46,1.38),.05))
def ler(f):
    c=OpenEXR.File(f).channels(); x=c.get('RGBA') or c.get('RGB'); return np.ascontiguousarray(x.pixels[...,:3].astype('f4'))
def blur(x,s): return cv2.GaussianBlur(x,(0,0),s)
def agx(x):
    M=np.array([[.842479062253094,.0784335999999992,.0792237451477643],[.0423282422610123,.878468636469772,.0791661274605434],[.0423756549057051,.0784336,.879142973793104]],'f4')
    x=np.maximum(x@M.T,1e-9); x=np.clip((np.log2(x)+12.47393)/(4.026069+12.47393),0,1); x2=x*x; x4=x2*x2
    y=15.5*x4*x2-40.14*x4*x+31.96*x4-6.868*x2*x+.4298*x2+.1191*x-.00232
    # "punchy": contraste e saturação
    l=(y@np.array([.2126,.7152,.0722],'f4'))[...,None]; y=np.maximum(l+(y-l)*1.38,0)**1.30
    Mi=np.array([[1.19687900512017,-.0980208811401368,-.0990297440797205],[-.0528968517574562,1.15190312990417,-.0989611768448433],[-.0529716355144438,-.0980434501171241,1.15107367264116]],'f4')
    return np.clip(y@Mi.T,0,1)          # já em gama de tela
yy,xx=np.mgrid[0:H,0:W].astype('f4'); VIN=1-.42*np.clip((((xx/W-.5)*(1.0 if not VERT else .8))**2+((yy/H-.5)*(.8 if not VERT else 1))**2)*2.6,0,1)[...,None]**1.25; del yy,xx
rg=np.random.default_rng(5); GR=[blur(rg.normal(size=(H+64,W+64)).astype('f4'),.9*W/3840+.25) for _ in range(4)]; GR=[g/g.std() for g in GR]

# ---------- poeira do impacto ----------
def ruido(n,seed):
    r=np.random.default_rng(seed); o=np.zeros((n,n),'f4'); a=1
    for k in (3,6,12,24,48,96): o+=a*cv2.resize(r.normal(size=(k+1,k+1)).astype('f4'),(n,n),interpolation=cv2.INTER_CUBIC); a*=.6
    return o/o.std()
_c=np.mgrid[-1:1:256j,-1:1:256j].astype('f4'); _d=np.sqrt((_c**2).sum(0)); MASC=np.clip((1-_d)/.8,0,1)**1.3
TXT=[]
if F1>=672 and F0<720: TXT=[ruido(256,i) for i in range(14)]
rp=np.random.default_rng(11); PUFF=[]
for i in range(230):
    x=rp.uniform(-3,63); peso=.4+.6*rp.random(); PUFF.append((x,rp.uniform(0,1.5),(rp.uniform(-9,9)+(rp.uniform(8,46) if x>50 else 0)+(rp.uniform(-22,0) if x<4 else 0)),rp.uniform(3,52)*peso**1.6,rp.uniform(1.6,3.4),rp.uniform(6,17),rp.uniform(0,6),rp.uniform(0,6.28),rp.uniform(-.012,.012),rp.integers(14),rp.integers(14),rp.uniform(.55,1.25),rp.uniform(12,40)))
def poeira(img,f):
    k0=f-672
    if k0<0: return img
    cj=json.load(open(f"{SRC}/J/cam.json"))[str(f)]   # matriz de projeção exportada
    h,w=img.shape[:2]; P=np.array(cj); acc=np.zeros((h,w,3),'f4'); tr=np.ones((h,w,1),'f4')
    gx=cj_G
    for (x,z0,vx,vz,t0,cr,at,rot,vr,a,b,lum,prof) in sorted(PUFF,key=lambda q:-q[-1]):
        k=k0-at
        if k<=0: continue
        g=1-math.exp(-k*.055); X=gx+x+vx*g; Z=z0+vz*g*(1-.0*k); Y=-16-prof*g*.6; s=t0+cr*g
        c=P@np.array([X,Y,Z,1.]); px,py=(c[0]/c[3]*.5+.5)*w,(.5-c[1]/c[3]*.5)*h; e=P@np.array([X,Y,Z+s,1.]); R=abs((.5-e[1]/e[3]*.5)*h-py)
        if R<2: continue
        m=min(1,k/40); n=TXT[a]*math.cos(m*1.57)+TXT[b]*math.sin(m*1.57); al=np.clip((n+.9)/2.2,0,1)*MASC*min(1,k/2.5)*.62*math.exp(-k*.012)*(1-.35*g)
        A=cv2.getRotationMatrix2D((128,128),math.degrees(rot+vr*k),R/128); A[:,2]+=(px-128,py-128)
        x0,x1,y0,y1=[int(v) for v in (max(0,px-1.45*R),min(w,px+1.45*R),max(0,py-1.45*R),min(h,py+1.45*R))]
        if x1-x0<2 or y1-y0<2: continue
        A[:,2]-=(x0,y0); al=cv2.warpAffine(al,A,(x1-x0,y1-y0))[...,None]; nl=cv2.warpAffine(np.clip(n*.34+.55,0.05,1.5)*MASC**.2,A,(x1-x0,y1-y0))[...,None]
        # contraluz: mais claro no alto e perto do sol
        lz=lum*(.45+.75*min(1,Z/22)); col=np.array([.95,.50,.27],'f4')*lz*.95
        T=tr[y0:y1,x0:x1]; acc_=acc[y0:y1,x0:x1]; acc[y0:y1,x0:x1]=acc_*(1-al)+col*nl*al; tr[y0:y1,x0:x1]=T*(1-al)
    return img*tr+acc
# ---------- tipografia ----------
_ft={}
def fonte(n,s):
    if (n,s) not in _ft: _ft[n,s]=ImageFont.truetype(FT+n,s)
    return _ft[n,s]
def ez(t): t=min(1,max(0,t)); return t*t*(3-2*t)
def linha(img,txt,fn,tam,cx,y,f,f0,f1,anc="l",cor=(1,.97,.92),esp=0,passo=1.1,dur=13):
    """letra por letra: sobe, foca e acende; sai desfocando"""
    if f<f0 or f>=f1+16: return img
    ft=fonte(fn,int(tam)); w=ft.getlength(txt)+esp*(len(txt)-1); x=cx-(w/2 if anc=="m" else 0); out=ez((f-f1)/14)
    pad=int(tam*.6); L=np.zeros((int(tam*2.4),int(w)+2*pad),'f4'); xi=x
    for i,ch in enumerate(txt):
        u=ez((f-f0-i*passo)/dur); px=ft.getlength(txt[:i])+esp*i
        if u>0 and ch!=" ":
            im=Image.new("L",(L.shape[1],L.shape[0])); ImageDraw.Draw(im).text((pad+px,tam*.5+(1-u)*tam*.28),ch,font=ft,fill=255); g=np.asarray(im,'f4')/255
            if u<1: g=blur(g,.3+(1-u)*tam*.09)
            L=np.maximum(L,g*u)
    if out>0: L=blur(L,.3+out*tam*.12)*(1-out)
    x0,y0=int(x)-pad,int(y-tam*.5); a0,b0=max(0,x0),max(0,y0); a1,b1=min(W,x0+L.shape[1]),min(H,y0+L.shape[0])
    if a1<=a0 or b1<=b0: return img
    M=L[b0-y0:b1-y0,a0-x0:a1-x0][...,None]; img[b0:b1,a0:a1]=img[b0:b1,a0:a1]*(1-M)+np.array(cor,'f4')*M; return img
def textos(img,f):
    I,R="InstrumentSerif-Italic.ttf","InstrumentSerif-Regular.ttf" if os.path.exists(FT+"InstrumentSerif-Regular.ttf") else "InstrumentSerif-Italic.ttf"
    e=W/3840 if not VERT else W/2160
    if not VERT:
        img=linha(img,"Ninguém começa",I,190*e,2590*e,850*e,f,78,146); img=linha(img,"grande.",I,190*e,2590*e,1050*e,f,90,146)
        img=linha(img,"Mas todo grande",I,190*e,2540*e,800*e,f,552,604); img=linha(img,"começou.",I,190*e,2540*e,1000*e,f,564,604)
        img=linha(img,"Sites que vendem.",I,176*e,1920*e,1560*e,f,908,1100,"m"); img=linha(img,"@gudev.ofc",'InterTight-500.ttf',50*e,1920*e,1850*e,f,926,1100,"m",(.93,.52,.30),7*e,.6)
    else:
        img=linha(img,"Ninguém começa",I,250*e,1080*e,480*e,f,78,146,"m"); img=linha(img,"grande.",I,250*e,1080*e,740*e,f,90,146,"m")
        img=linha(img,"Mas todo grande",I,250*e,1080*e,480*e,f,552,604,"m"); img=linha(img,"começou.",I,250*e,1080*e,740*e,f,564,604,"m")
        img=linha(img,"Sites que vendem.",I,230*e,1080*e,2300*e,f,908,1100,"m"); img=linha(img,"@gudev.ofc",'InterTight-500.ttf',66*e,1080*e,2680*e,f,926,1100,"m",(.93,.52,.30),9*e,.6)
    return img
cj_G=json.load(open(f"{SRC}/J/cam.json"))["Gx"] if os.path.exists(f"{SRC}/J/cam.json") else 0
def quadro(f):
    p=next((k for k,(a,b) in PL.items() if a<=f<b),None); fn=f"{SRC}/{p}/{f:04d}.exr" if p else ""
    if not p: img=np.zeros((H,W,3),'f4')
    else:
        x=ler(fn if f<=912 else f'{SRC}/K/0912.exr'); gan,br=COR[p]; x=x*np.array(gan,'f4')
        exp=1.0
        if f>912:
            k=(1-.035*(912-880)/96)/(1-.035*(f-880)/96); h_,w_=x.shape[:2]; x=cv2.warpAffine(x,np.array([[k,0,w_/2*(1-k)],[0,k,h_/2*(1-k)]],'f4'),(w_,h_),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
        if p=="B": exp=ez((f-60)/34)**1.5            # a luz acende no preto
        if p=="D": exp=1+.12*ez((f-224)/100)
        if p=="J": exp=1+(1.5*math.exp(-(f-672)*.16) if f>=672 else 0)   # o sol estoura com a batida
        if p=="K": exp=min(1,.0+ (f-719)/10)*(1+.5*math.exp(-abs(f-897)*.3)*(f>=896))*(1-ez((f-958)/16))
        if p=="A": exp=min(1,.25+f/8)
        x*=exp
        if p=="J": x=poeira(x,f)
        h0,w0=x.shape[:2]; q=cv2.resize(x,(w0//2,h0//2),interpolation=cv2.INTER_AREA); alto=np.minimum(np.maximum(q-.75,0),9)
        bl=q*.0
        for s,g in ((3,.34),(11,.28),(34,.22),(90,.16)): bl+=blur(np.minimum(q,7),s*w0/1920)*g
        if p in "AGHIJ" and os.path.exists(f"{SRC}/{p}/sol_{p}.json"):
            sx,sy=json.load(open(f"{SRC}/{p}/sol_{p}.json"))[str(f)]; ray=np.minimum(np.maximum(q-.55,0),3); cx,cy=sx*w0/2,sy*h0/2
            if -1<sx<2 and p!="G":
                for it in range(5):       # raios radiais (escurecem atrás da peça)
                    k=1-.045*(2**it)/2.2; A=np.array([[k,0,cx*(1-k)],[0,k,cy*(1-k)]],'f4'); ray=.5*ray+.5*cv2.warpAffine(ray,A,(ray.shape[1],ray.shape[0]),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
                bl+=blur(ray,3)*np.array([1,.66,.38],'f4')*1.1
        st=cv2.GaussianBlur(np.maximum(q-3.0,0).clip(0,6),(0,0),sigmaX=70*w0/1920,sigmaY=1.1)*np.array([1,.55,.28],'f4')*(dict(J=.45,B=.12).get(p,0))      # risco anamórfico
        X=cv2.resize(x,(W,H),interpolation=cv2.INTER_CUBIC); X+= .55*np.clip(X-blur(X,1.6*W/3840),-.12,.12); X=np.maximum(X,0)
        X=X*(1-br*.6)+cv2.resize(bl*br*1.5+st,(W,H),interpolation=cv2.INTER_LINEAR)
        X*=VIN; img=agx(X)
        l=(img@np.array([.3,.59,.11],'f4'))[...,None]; img=img+np.array([-.010,.002,.014],'f4')*(1-l)**3*l*4+np.array([.020,.004,-.018],'f4')*l*l
        if p=="K" and f>=880:            # chão mais calmo atrás da assinatura
            pass
    img=textos(img,f)
    g=GR[f%4]; oy,ox=(f*37)%64,(f*53)%64; l=img.mean(2,keepdims=True); img=img+g[oy:oy+H,ox:ox+W,None]*(.0045+.0085*np.sqrt(np.clip(l,0,1))*(1-l*.6))*(0.35 if not p else 1)
    return (np.clip(img,0,1)*255+.5).astype('u1')
if OUT.endswith(".png") or OUT.endswith(".jpg"): Image.fromarray(quadro(F0)).save(OUT,quality=92)
else:
    ff=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","24","-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv","-c:v","libx264","-preset","fast","-crf","12","-pix_fmt","yuv420p","-threads","2",OUT],stdin=subprocess.PIPE)
    for f in range(F0,F1+1): ff.stdin.write(quadro(f).tobytes())
    ff.stdin.close(); ff.wait()
