"""Compositor do edit: python3 edit.py <q0> <q1> <saida.mp4>   (ou  python3 edit.py quadro <q> <png>)"""
import cv2,numpy as np,json,sys,subprocess,functools
import glifos as GL
from planos import C
cv2.setNumThreads(1)
W,H=1920,1080
P=json.load(open("caminhos.json")); COR={**{n:v['c'] for n,v in json.load(open("pl/placas.json")).items()}}
# CC medido: curva unica nos 3 canais
lut=np.interp(np.arange(256),[0,4,20,45,90,150,210,255],[6,8.5,18,37,79.5,141,204,255]).astype(np.float32)
VX=[0,10,20,40,60,100,140,180,255]; VY=[8,26,43,79,120,193,243,253,254]
vid=np.interp(np.arange(256),VX,VY).astype(np.float32)
# janelas: evento branco -> (clipe, retangulo branco, retangulo, ultimo quadro)
J=[("W10",10,(0,323,1336,1080),(0,357,1288,1080),32),("P2",21,(268,163,1652,911),(290,163,1630,917),32),
("W96",96,(0,0,1251,725),(0,0,1237,745),119),("P4",109,(274,148,1646,932),(280,158,1640,922),119),
("P6",182,(567,16,1920,776),(578,21,1920,778),195),("W172",172,(0,354,1339,1080),(0,356,1320,1080),195),
("W412",412,(116,222,1272,858),(153,231,1252,849),444),("P10",427,(813,61,1920,695),(808,63,1907,681),444),
("W498",498,(0,397,1168,1080),(0,392,1151,1066),512),("P11",481,(799,0,1920,662),(803,12,1920,661),512),
("W798",798,(0,0,875,519),(0,3,873,521),814),("W1035",1035,(0,0,962,568),(0,0,960,578),1057),("P18",1044,(898,512,1920,1080),(914,501,1920,1080),1057),
("W1097",1097,(0,344,1234,1080),(0,336,1206,1038),1122),("P20",1114,(637,0,1920,717),(644,0,1920,724),1122)]
CHEIO=[("P1",1,32),("P2",34,70),("P3",72,119),("P4",121,153),("P5",155,195),("P6",197,250),("P7",252,312),("P8",314,362),("P9",364,444),("P10",446,512),("P11",514,625),("P12",627,717),("P13",719,814),("P14",816,896),("P15",898,942),("P16",944,980),("P17",982,1057),("P18",1059,1083),("P19",1085,1122),("P20",1124,1193),("P21",1195,1258)]
VIDRO={"SACK","BACKV","HANG","HANGING","ABOUT","NEVER","DIE","CATS","EYES"}; VERM={"NOVE","LIVES"}
ZOOM={"P20":(1.13,1),"P21":(1.13,1),"P9":(1.12,0),"P12":(1.12,0),"P11":(1.158,.5),"P7":(1.06,0)} # zoom, corte horizontal (0 = personagem vai pra direita, 1 = pra esquerda)
ESPELHO={"P7"}
P3=json.load(open("caminhos3d.json"))
def matriz(n,q):
    """movimento da palavra num plano 3D: lado perto da camera anda mais"""
    a,b,kx,cx,cy,ax,ay,o,T=P3[n]; t=T[q-a]; ux,uy=(1,o) if kx else (o,1); k=t*(1-ax*cx/960-ay*cy/540); X,Y=t*ax/960,t*ay/540
    return np.float32([[1+ux*X,ux*Y,ux*k],[uy*X,1+uy*Y,uy*k]])
def clipe(n,q,rw,rh):
    a,b,_=C[n]; im=cv2.imread(f"cl/{n}/{min(max(q-a,0),b-a):03d}.jpg")
    if n in ESPELHO: im=im[:,::-1]
    s=max(rw/im.shape[1],rh/im.shape[0])*(ZOOM[n][0] if n in ZOOM else 1.004); w,h=int(round(im.shape[1]*s)),int(round(im.shape[0]*s))
    # 1080x608 cobre 16:9
    im=cv2.resize(im,(w,h),interpolation=cv2.INTER_LANCZOS4 if rw>1300 else cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    x,y=int((w-rw)*(ZOOM[n][1] if n in ZOOM else .5)),(h-rh)//(8 if n in ZOOM and n!='P11' else 2); im=lut[im[y:y+rh,x:x+rw]]
    im=im+.45*(im-cv2.GaussianBlur(im,(0,0),2.0))+.25*(im-cv2.GaussianBlur(im,(0,0),1.0))
    return np.clip(im,0,255)
def extr(m,dx,dy,n):
    o=np.zeros_like(m)
    for i in range(1,n+1): o=np.maximum(o,cv2.warpAffine(m,np.float32([[1,0,dx*i/n],[0,1,dy*i/n]]),(m.shape[1],m.shape[0])))
    return o
def bruto(n):
    if n=="HANG": return GL.palavra(GL.V["HANGING"][1][:4],99,981)
    if n in GL.V and n not in("THATS","YESIM"): return np.load(f"pl2/V_{n}.npy").astype(np.float32)/255
    return np.load(f"pl3/{n}.npy").astype(np.float32)/255
@functools.lru_cache(maxsize=12)
def placa(n):
    m=np.pad(bruto(n).astype(np.float32),60); g=n in VIDRO or n in VERM
    if g: return m,extr(m,7,5,5)*.93,None
    sh=extr(m,7.5,6,6); br=cv2.GaussianBlur(m,(0,0),13)*.32
    return m,sh*.95,np.minimum(br,.2)
def desenha(F,n,dx,dy,q=0):
    m,s,g=placa(n); M=np.float32([[1,0,dx-60],[0,1,dy-60]])
    if n in P3: M=matriz(n,q); M[:,2]-=M[:,:2]@np.float32([60,60])
    w=lambda z:cv2.warpAffine(z,M,(W,H),flags=cv2.INTER_LINEAR)[...,None]
    m,s=w(m),w(s)
    if n in VIDRO or n in VERM:
        D=vid[F.astype(np.uint8)]
        if n in VERM:
            Y=vid[F.max(2).astype(np.uint8)]; D=np.dstack([Y*.02,Y*0,Y]); hot=np.clip((F.min(2)-175)/80,0,1)[...,None]; D=D*(1-hot*.55)+D.max(2,keepdims=True)*hot*.55
        F=F*(1-s)
        return F*(1-m)+D*m
    c=COR.get(n,'w'); g=w(g); col={'w':(253,253,253),'r':(4,0,232),'k':(0,0,0)}[c]; sc=(0,0,0) if c!='k' else (212,212,212)
    F=F*(1-s)+np.float32(sc)*s
    if c!='k': F=F*(1-g)+np.float32(col)*g
    return F*(1-m)+np.float32(col)*m
_mk=None
def marca(F):
    global _mk
    if _mk is None:
        m=GL.palavra(GL.natural("DAVI",902,1022,gap=20),794,843,r=.4).astype(np.float32); _mk=(m[...,None],(extr(m,3.5,3,4)*.85)[...,None])
    m,s=_mk; y0,y1,x0,x1=770,870,860,1070; R=F[y0:y1,x0:x1]; m,s=m[y0:y1,x0:x1],s[y0:y1,x0:x1]
    D=vid[R.astype(np.uint8)]; F[y0:y1,x0:x1]=R*(1-s)*(1-m)+D*m; return F
def quadro(q):
    if q>=1260: return np.zeros((H,W,3),np.uint8)
    pl=[c for c in CHEIO if c[1]<=q<=c[2]]
    if not pl: return np.full((H,W,3),255,np.uint8)
    bra=None; n=pl[0][0]; F=clipe(n,q,W,H); at=[(w,p) for w,p in P.items() if p[0]<=q<=p[1]]
    for w,p in at:
        if w!="LIVES" or q<1035: F=desenha(F,w,p[2][q-p[0]],p[3][q-p[0]],q)
    for cn,ev,rb,r,fim in J:
        if not ev<=q<=fim: continue
        if cn=="P18" and q>=1035:  # 9 LIVES fica por cima da 1a janela e por baixo da 2a
            p=P["LIVES"]; F=desenha(F,"LIVES",p[2][q-p[0]],p[3][q-p[0]])
        if q==ev: x0,y0,x1,y1=rb; F[y0:y1,x0:x1]=255; bra=(cn,rb)
        else: x0,y0,x1,y1=r; F[y0:y1,x0:x1]=clipe(cn,q,x1-x0,y1-y0)
        
    if 1035<=q<1044: p=P["LIVES"]; F=desenha(F,"LIVES",p[2][q-p[0]],p[3][q-p[0]])
    F=marca(F)
    if bra and bra[0]!='P6':
        x0,y0,x1,y1=bra[1]
        if bra[0]=='W498': y0=700
        F[y0:y1,x0:x1]=255
    return np.clip(F,0,255).astype(np.uint8)
if __name__=="__main__":
    if sys.argv[1]=="quadro": cv2.imwrite(sys.argv[3],quadro(int(sys.argv[2]))); sys.exit()
    a,b=int(sys.argv[1]),int(sys.argv[2])
    p=subprocess.Popen(f"ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 60 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset medium -crf 15 -threads 1 -colorspace bt709 -color_primaries bt709 -color_trc bt709 {sys.argv[3]}".split(),stdin=subprocess.PIPE)
    for q in range(a,b+1): p.stdin.write(quadro(q).tobytes())
    p.stdin.close(); p.wait()
