# logo.py : final 2214-2466 (escudo 3D + texto Commando) sobre preto
import numpy as np,cv2,functools
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/511899159780/scratchpad/'; TXT='KAL-EL'
def _m(f): a=cv2.imread(S+'svg/'+f+'.png',-1); return np.float32(a[...,0] if f=='am' else a[...,3])/255
@functools.lru_cache(1)
def esc():
    t,a=_m('todo'),_m('am'); y,x=np.nonzero(t>.5); s=(slice(max(y.min()-20,0),y.max()+20),slice(max(x.min()-20,0),x.max()+20)); return t[s],a[s]
@functools.lru_cache(2)
def fundo(W):
    k=W/1080; r=np.random.default_rng(3); g=np.zeros((1080,1080),np.float32); 
    for j,y in enumerate(range(6,1080,19)): v=r.uniform(40,110); g[y:y+2,(5+(j%2)*5)::10]=v; g[y:y+2,(6+(j%2)*5)::10]=v
    g*=cv2.resize(r.random((9,9)).astype(np.float32),(1080,1080),interpolation=cv2.INTER_CUBIC).clip(0,1); z=np.zeros((1080,1080),np.float32)
    for _ in range(34): x=int(r.integers(0,1080)) if r.random()<.6 else int(r.integers(980,1075)); y=int(r.integers(60,1000)); cv2.polylines(z,[np.int32([[x,y],[x+r.integers(-6,7),y+r.integers(30,90)],[x+r.integers(-14,15),y+r.integers(90,190)]])],False,float(r.uniform(25,60)),1,cv2.LINE_AA)
    g=cv2.GaussianBlur(g,(0,0),.6)+cv2.GaussianBlur(z,(0,0),.7); return cv2.resize(g,(W,W),interpolation=cv2.INTER_AREA if W<1080 else cv2.INTER_CUBIC)
def ret(o,k,x0,y0,x1,y1,v,b=0):
    f=lambda a,n:int(round(a*k)); o[f(y0,0):max(f(y1,0),f(y0,0)+1),f(x0,0):f(x1,0)]=np.maximum(o[f(y0,0):max(f(y1,0),f(y0,0)+1),f(x0,0):f(x1,0)],np.float32(v))
def brilho(o,A,k,c=(1,1,1),f=1.):
    c=np.float32(c); g=.22*cv2.GaussianBlur(A,(0,0),8*k)+.75*cv2.GaussianBlur(A,(0,0),19*k)+1.3*cv2.GaussianBlur(A,(0,0),36*k); return o+(125*(1-np.exp(-2.3*g*f)))[...,None]*c
def escudo(o,W,cx,cy,w,rot,br,cor=None):
    k=W/1080; t,a=esc(); h0,w0=t.shape; s=w*1.07*k/(w0-40); cy+=6; c,n=np.cos(np.radians(rot))*s,np.sin(np.radians(rot))*s; M=lambda dx,dy:np.float32([[c,-n,(cx+dx)*k-c*w0/2+n*h0/2],[n,c,(cy+dy)*k-n*w0/2-c*h0/2]]); q=lambda z,dx=0,dy=0:cv2.warpAffine(cv2.GaussianBlur(z,(0,0),max(.45/s,.3)),M(dx,dy),(W,W),flags=1)
    T,A=q(t),q(a); o=brilho(o,A,k,f=br); D=0; n_=max(int(w*.07),2)
    for j in range(n_,0,-1): D=np.maximum(D,q(t,j*.9,j*.55))
    e=np.clip(D-T,0,1); o=o*(1-D[...,None])+(e*24*br)[...,None]; g=np.linspace(1,.8,W,dtype=np.float32)[:,None]; bo=np.clip(T-cv2.GaussianBlur(T,(0,0),2.*k),0,1)*120
    f=(T*62+bo+A*215*g)*br; return o+f[...,None]*(np.float32(cor) if cor is not None else 1)
@functools.lru_cache(4)
def palavra(t):
    f=ImageFont.truetype(S+'fontes/cand/commando/commando.ttf',260); H=f.getbbox('L'); h=H[3]-H[1]; x=0; P=[]
    for c in t:
        if c=='-': P.append((c,x)); x+=int(h*.62)
        else: P.append((c,x)); x+=f.getlength(c)+h*.04
    im=Image.new('L',(int(x)+80,h+80),0); d=ImageDraw.Draw(im)
    for c,p in P:
        if c=='-': sl=.0; d.rectangle((p+40+h*.06,40+h*.42,p+40+h*.5,40+h*.6),fill=255)
        else: d.text((p+40,40-H[1]),c,255,font=f)
    return np.float32(im)/255
def texto(W,x0,x1,y0,y1,t=TXT,ci=.12):
    k=W/1080; A=palavra(t); h0,w0=A.shape; sx=(x1-x0)*k/(w0-80); sy=(y1-y0)*k/(h0-80); sh=-ci*(y1-y0)*k/(h0-80); M=np.float32([[sx,sh,x0*k-40*sx-sh*h0/2],[0,sy,y0*k-40*sy]]); return cv2.warpAffine(cv2.GaussianBlur(A,(0,0),max(.45/sy,.3)),M,(W,W),flags=1)
def xis(o,k,x,y,r,g=3):
    z=np.zeros(o.shape[:2],np.uint8); p=lambda a:int(a*k*16)
    for s in (1,-1): cv2.line(z,(p(x-r),p(y-r*s)),(p(x+r),p(y+r*s)),255,max(int(g*k),1),cv2.LINE_AA,4)
    return np.maximum(o,np.float32(z)[...,None])
def ticks(o,k,x,y,n,v):
    for i in range(n): ret(o,k,x+i*16,y,x+i*16+8,y+30,v)
def glitch(o,k,v):
    ret(o,k,18,508,160,520,230*v); ret(o,k,90,505,185,510,160*v); ret(o,k,215,476,290,484,140*v); ret(o,k,895,450,945,470,110*v); ret(o,k,1005,440,1080,446,120*v); ret(o,k,750,372,920,378,90*v); ret(o,k,0,373,1080,375,40*v)
    for x in range(520,1080,9): ret(o,k,x,606,x+4,608,45*v)
    ret(o,k,680,1008,740,1028,130*v)
I=np.interp; Q=[2214,2222,2226,2232,2238,2246,2256,2270,2290,2302,2305,2309,2314,2319]
def quadro(q,W):
    k=W/1080; o=np.zeros((W,W,3),np.float32); o+=(fundo(W)*float(I(q,[2214,2232,2456,2464],[.1,1,1,0])))[...,None]; r=np.random.default_rng(q//2)
    if 2217<=q<=2319:
        o=escudo(o,W,float(I(q,Q,[518,520,522,512,507,517,525,533,540,540,540,540,540,566])),float(I(q,Q,[530,530,530,505,507,514,524,530,530,525,523,523,523,520])),float(I(q,Q,[330,310,292,262,250,228,206,194,188,176,136,92,64,46])),float(I(q,Q,[-98,-88,-68,-43,-31,-21,-11,-4,0,0,0,0,0,0])),float(I(q,[2217,2222,2228,2232,2237],[0,.38,.45,.62,1])))
    if 2220<=q<=2228: glitch(o,k,.5)
    if 2231<=q<=2236: ret(o,k,0,350,1040,402,46); ret(o,k,395,402,1076,430,62); ret(o,k,0,625,650,660,74); ret(o,k,0,668,650,672,60)
    if 2236<=q<=2240: ticks(o,k,1000,136,5,150)
    if 2240<=q<=2250: ret(o,k,905,1050,955,1066,150)
    if 2303<=q<=2306 or 2386<=q<=2390: glitch(o,k,1)
    if 2307<=q<=2312: ret(o,k,0,240,1080,246,55); ret(o,k,220,260,500,274,45); ret(o,k,580,255,660,280,50)
    if 2307<=q<=2322: ret(o,k,165,1020,218,1032,130)
    if 2317<=q<=2326: xis(o,k,202,238,45); o=xis(o,k,202,238,45)
    if 2317<=q<=2320: ticks(o,k,940,180,9,110)
    if 2321<=q<=2329:
        e=(q-2321)/8; o=escudo(o,W,540-160*e if q>2325 else 540,452,66,0,1,(.95,.9,1)); z=texto(W,92,156,508,562,'B'); o=brilho(o,z,k)+z[...,None]*np.float32([235,250,255]); m=np.zeros((W,W),np.float32); cv2.circle(m,(int(690*k),int(515*k)),int(20*k),1,-1,cv2.LINE_AA); o+=cv2.GaussianBlur(m,(0,0),4*k)[...,None]*np.float32([110,40,210])*(q<2326)
    if 2326<=q<=2343:
        e=min((q-2326)/12,1); m=np.zeros((W,W),np.float32)
        for i in range(34):
            x=540+(i-16.5)*33*(.35+.65*e)+r.uniform(-9,9); h=r.uniform(2,13)*e+2
            if r.random()<.55: cv2.ellipse(m,(int(x*k),int(533*k)),(max(int(r.uniform(3,7)*k),1),max(int(h*k),1)),r.uniform(-15,15),0,360,1,-1,cv2.LINE_AA)
        o=brilho(o,m,k,f=1.6)+m[...,None]*255
    if 2336<=q<=2347:
        o=escudo(o,W,540,458,64,0,1,(.92,1,.95)); m=np.zeros((W,W),np.float32); cv2.fillPoly(m,[np.int32(np.array([[540,560],[548,590],[540,622],[532,590]])*k)],1,cv2.LINE_AA); o=brilho(o,m,k)+m[...,None]*240
    if 2344<=q<=2348:
        m=np.zeros((W,W),np.float32); ret(m[...,None],k,435,523,648,531,1); o=brilho(o,m,k,(.9,1,.5))+m[...,None]*np.float32([130,175,95])*(r.random((1,W//24+1)).repeat(24,1)[:,:W]>.25)[...,None]
    T=(2348<=q<=2373) or (2380<=q<=2395) or (2412<=q<=2427) or (2431<=q<=2463)
    if T:
        x0,x1,y0,y1=[float(I(q,[2348,2400,2425,2444,2463],v)) for v in ([369,377,386,392,398],[706,698,690,683,678],[508,510,512,513,514],[562,561,560,559,558])]
        if 2369<=q<=2373: e=1 if q<2373 else 1.25; c=532; x0,x1=c-325*e,c+325*e
        v=float(I(q,[2348,2350,2446,2452,2456,2463,2465],[.5,1,1,.68,.5,.2,0]))*(1 if q<2349 or r.random()>.08 else .8); A=texto(W,x0,x1,y0,y1)
        if 2380<=q<=2382: A[int(540*k):]=0
        o=brilho(o,A,k,f=1.5*v)
        if 2364<=q<=2367:
            d=int(5*k); u=np.stack([np.roll(A,d,0),A,np.roll(A,-d,0)],-1); o=o*(1-A[...,None])+u*255*v
        else: o=o*(1-A[...,None])+(A*255*v)[...,None]
    if 2396<=q<=2404: o=xis(o,k,1037,151,32,4)
    if 2405<=q<=2415: o=xis(o,k,1029,152,34,5)
    if 2405<=q<=2411:
        m=np.zeros((W,W),np.float32)
        for x in range(385,680,40): ret(m[...,None],k,x,549,x+30,555,1)
        o+=cv2.GaussianBlur(m,(0,0),8*k)[...,None]*np.float32([190,80,360])+m[...,None]*np.float32([120,70,190])
    if 2440<=q<=2458:
        v=70*float(I(q,[2440,2446,2452,2458],[.2,.8,1,0])); e=float(I(q,[2440,2454],[.45,1])); m=np.zeros((W,W),np.float32); p=lambda x,y:(int(x*k),int(y*k)); c=(985,540)
        cv2.line(m,p(c[0]-500*e*1.0,c[1]-500*e),p(1080,635),1,max(int(2*k),1),cv2.LINE_AA); cv2.line(m,p(c[0]-500*e,c[1]+500*e),p(1080,445),1,max(int(2*k),1),cv2.LINE_AA); o+=m[...,None]*v
    return np.clip(o,0,255)*float(I(q,[2463,2466],[1,0]))
if __name__=='__main__':
    L=[]
    for q in (2222,2226,2232,2238,2256,2290,2304,2319,2323,2328,2340,2346,2350,2365,2371,2381,2410,2452): r=cv2.imread(S+f'rf/{q:05d}.jpg'); z=cv2.resize(np.hstack([r,np.uint8(quadro(q,1080))]),(640,320),interpolation=3); cv2.putText(z,str(q),(5,16),0,.45,(0,255,255),1); L.append(z)
    cv2.imwrite(S+'med/logo2.jpg',np.vstack([np.hstack(L[i:i+3]) for i in range(0,18,3)]),[1,90])
