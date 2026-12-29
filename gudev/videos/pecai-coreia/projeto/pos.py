# junta quadros + texto + cor + som. pos.py [quadro ...] = só prévias
import cv2,numpy as np,subprocess,sys,os,math
from PIL import Image,ImageDraw,ImageFont
W,H=1080,1920; CR=(255,246,228); LI=(196,255,62); rng=np.random.default_rng(1)
def fonte(t): return ImageFont.truetype('Black.ttf',t)
def bloco(txt,larg,cor,alt=1.35):
    f=fonte(300); b=f.getbbox(txt); im=Image.new('L',(b[2]-b[0]+8,b[3]-b[1]+8),0); ImageDraw.Draw(im).text((4-b[0],4-b[1]),txt,font=f,fill=255); k=larg/im.width; im=im.resize((int(larg),int(im.height*k*alt)),Image.LANCZOS); return np.asarray(im,np.float32)/255,cor
def cola(a,bl,cx,cy,e=1.,op=1.,cor=None,sombra=True):
    m,c=bl; c=cor or c; h,w=m.shape[:2]; M=np.float32([[e,0,cx-e*w/2],[0,e,cy-e*h/2]]); mm=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_AREA if e<1 else cv2.INTER_LINEAR)*op
    if sombra: s=cv2.resize(cv2.GaussianBlur(cv2.resize(mm,(W//4,H//4)),(0,0),7),(W,H))[...,None]*.55; a*=1-s
    cc=np.array(c[::-1],np.float32) if not isinstance(c,np.ndarray) else cv2.warpAffine(c,M,(W,H)); a[:]=a*(1-mm[...,None])+cc*mm[...,None]
T=[(3,47,[('A COREIA FEZ',860,CR,1.35)]),(48,95,[('UMA MÚSICA',860,CR,1.35)]),(96,119,[('CHAMADA',520,CR,1.2),('“AÇAÍ”',860,LI,1.25)])]
T=[(a,b,[bloco(*x) for x in l]) for a,b,l in T]
lg=cv2.imread('logo.png',-1); lg=cv2.resize(lg,(330,330),interpolation=cv2.INTER_AREA); LG=(lg[...,3].astype(np.float32)/255,lg[...,:3].astype(np.float32))
CT=bloco('VEM TOMAR O SEU.',800,LI,1.35); EN=bloco('AV. JUREMA, 436',430,CR,1.)
def pop(q): return 1+.15*math.exp(-q/2.2)*math.cos(q*.9) if q>=0 else 0
def ler(f):
    for d in range(0,6):
        for s in (f-d,f+d):
            a=cv2.imread(f'q/{s:04d}.png')
            if a is not None: return a,d
    raise SystemExit(f'falta {f}')
def quadro(f,exato=True):
    a,d=ler(f)
    if exato: assert d==0,f
    b=cv2.resize(a,(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32); b+=.6*(b-cv2.GaussianBlur(b,(0,0),1.7))
    x=np.clip(b/255,0,1); x=x+.26*(x*x*(3-2*x)-x)*1.6; x=np.clip(x*1.05,0,1); l=(x@np.float32([.114,.587,.299]))[...,None]; x=np.clip(l+(x-l)*1.20,0,1); b=x*255
    if f==168: b=b*.45+255*.55
    elif f==169: b=b*.8+255*.2
    for a0,b0,l in T:
        if a0<=f<=b0:
            q=f-a0; e=pop(q)*(1+.0012*q); y=1390; tot=sum(m.shape[0] for m,_ in l)+30*(len(l)-1); y-=tot/2
            for i,bl in enumerate(l): cola(b,bl,W/2,y+bl[0].shape[0]/2,e); y+=bl[0].shape[0]+30
    if f>=420: cola(b,LG,W/2,275,pop(f-420)*(1+.0008*(f-420)))
    if f>=450: cola(b,CT,W/2,520,pop(f-450))
    if f>=456: cola(b,EN,W/2,632,1,min(1,(f-456)/5))
    b+=cv2.GaussianBlur(rng.normal(0,1,(H,W,1)).astype(np.float32),(0,0),.7)[...,None]*3
    return np.clip(b,0,255).astype(np.uint8)
if len(sys.argv)>1:
    cv2.imwrite('f.png',np.hstack([cv2.resize(quadro(int(f),False),(405,720),interpolation=cv2.INTER_AREA) for f in sys.argv[1:]])); sys.exit()
N=478; p=subprocess.Popen(f'ffmpeg -y -v error -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -vf scale=out_color_matrix=bt709:out_range=tv -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 mudo.mp4'.split(),stdin=subprocess.PIPE)
for f in range(N): p.stdin.write(quadro(f).tobytes())
p.stdin.close(); assert p.wait()==0
D=N/30; W1=[(0,.35),(46/30-.12,.5),(94/30-.12,.5),(118/30-.1,.5),(312/30-.05,.4),(408/30-.1,.4)]
ent=['-i','mudo.mp4','-ss','14.04','-t',str(D),'-i','musica.m4a']+sum([['-i','whoosh-short.mp3'] for _ in W1],[]); n=len(W1)
fx=';'.join(f'[{i+2}:a]volume={v},adelay={int(max(0,t)*1000)}:all=1[w{i}]' for i,(t,v) in enumerate(W1))
fc=f'{fx};'+''.join(f'[w{i}]' for i in range(n))+f'amix={n}:normalize=0,apad,atrim=0:{D},asplit[x][y];[1:a]afade=t=out:st={D-.35}:d=0.35,volume=-2.5dB[m];[m][x]amix=2:normalize=0,alimiter=limit=0.84:level=0[a];[y]alimiter=limit=0.9:level=0[e]'
subprocess.run(['ffmpeg','-y','-v','error']+ent+['-filter_complex',fc,'-map','0:v','-map','[a]','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-t',str(D),'-movflags','+faststart','pecai-coreia-com-musica.mp4','-map','0:v','-map','[e]','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-t',str(D),'-movflags','+faststart','pecai-coreia-sem-musica.mp4'],check=True)
