"""python3 pos.py <pasta_exr> <pasta_saida> [q0,q1,...|-] · EXR -> quadro final 1080x1920: cor, brilho, grão, textos. Depois: montar.sh"""
import sys,os,glob,numpy as np,cv2,OpenEXR,re
from PIL import Image,ImageDraw,ImageFont
from multiprocessing import Pool
cv2.setNumThreads(1)
BT,O,FPS=.6123,.109,24;fr=lambda b:(O+BT*b)*FPS;be=lambda f:(f/FPS-O)/BT
cl=lambda x:max(0,min(1,x));P=lambda b,a,d:cl((b-a)/d);out=lambda x:1-(1-x)**4;io=lambda x:x*x*x*(x*(6*x-15)+10)
W,H=1080,1920;FIM=1050
CORTES=eval(re.search(r"CORTES=(dict\(.*?\))\ndef",open(os.path.dirname(os.path.abspath(__file__))+'/cenas.py').read(),re.S).group(1))
PL=[(k,round(fr(a)) if a else 0,round(fr(b))) for k,(a,b) in CORTES.items()]
# exposição, saturação, ganho de cor por mundo
COR=dict(A=(1.0,1.08,(1.03,1,.96)),B=(1.05,1.0,(1.0,1,1.02)),C=(1.35,1.05,(.98,1,1.06)),D=(1.35,1.0,(1.03,1,.97)),E=(1.0,1.08,(1.02,1,.98)),F=(1.25,1.05,(.99,1,1.05)),H=(1.0,1.04,(1,1,1)),J=(1.0,1.05,(1,1,1)))
GR=dict(I1='B',I2='C',I3='D',I4='E',I5='F')
A='img/'
def fnt(n,t,eixos=None):
    f=ImageFont.truetype(A+n,t)
    if eixos:f.set_variation_by_axes(eixos)
    return f
def eixos(w,wd):
    f=ImageFont.truetype(A+'Archivo.ttf',20);return [w if b'eight' in a['name'] else wd for a in f.get_variation_axes()]
FN=fnt('Archivo.ttf',300,eixos(900,125));FT=fnt('Archivo.ttf',84,eixos(800,112));FG=fnt('Archivo.ttf',108,eixos(850,115));FM=fnt('InterTight-600.ttf',46)
LR,BR=(255,84,24),(255,250,243)
# (início, fim, x, y, fonte, cor, linhas)
TX=[(.05,3.85,84,300,FN,LR,['5']),(.25,3.85,90,610,FT,BR,['motivos que','fazem o cliente','desistir de você.']),(5.0,7.85,90,250,FT,BR,['Nenhum deles','é o lanche.']),
 (8.2,14.85,84,250,FN,LR,['1']),(8.6,14.85,352,300,FT,BR,['Não te acha','no Google.']),
 (15.2,21.85,84,250,FN,LR,['2']),(15.6,18.45,352,300,FT,BR,['No Google,','aberto.']),(18.6,21.85,352,300,FT,BR,['Na porta,','fechado.']),
 (22.2,28.85,84,250,FN,LR,['3']),(22.6,28.85,352,300,FT,BR,['O preço','é segredo.']),
 (29.2,35.85,84,250,FN,LR,['4']),(29.6,32.45,352,300,FT,BR,['Ele chamou','você.']),(32.6,35.85,352,300,FT,BR,['Ninguém','respondeu.']),
 (36.2,42.85,84,250,FN,LR,['5']),(36.6,42.85,352,300,FT,BR,['O vizinho res-','pondeu antes.']),
 (46.9,48.9,90,270,FG,BR,['Agora','com site.']),(52.95,53.95,90,270,FG,BR,['Tudo pronto','num toque.']),
 (54.25,55.95,90,270,FG,BR,['Te acham.']),(56.15,57.95,90,270,FG,BR,['Te veem','aberto.']),(58.15,59.95,90,270,FG,BR,['Sabem','o preço.']),(60.15,61.95,90,270,FG,BR,['Têm','resposta.']),(62.15,63.95,90,270,FG,LR,['E compram','de você.']),
 (64.9,99,None,560,FT,BR,['Sites que vendem.']),(66.2,99,None,1312,FT,BR,['Qual é o seu?']),(66.7,99,None,1408,FM,(214,206,196),['Comenta o número aqui embaixo']),(67.4,99,None,1470,FM,LR,['@gudev.ofc'])]
def pal(t,f,c,_c={}):
    k=(t,id(f),c)
    if k not in _c:
        w=int(f.getlength(t))+30;a,d=f.getmetrics();im=Image.new('RGBA',(w,a+d),(*c,0));ImageDraw.Draw(im).text((8,0),t,font=f,fill=c);_c[k]=np.asarray(im).astype('f4')/255
    return _c[k]
def textos(img,b):
    """palavra por palavra: sobe de trás de uma linha invisível; sombra suave garante leitura"""
    C=np.zeros((H,W,4),'f4');tem=False
    for a,z,x0,y0,f,c,ls in TX:
        if b<a or b>z+.01:continue
        tem=True;sai=io(P(b,z-.22,.22)) if z<90 else 0;asc,des=f.getmetrics();lh=int((asc+des)*.93);n=0
        for i,l in enumerate(ls):
            ps=l.split(' ');sp=f.getlength(' ');x=x0 if x0 is not None else (W-f.getlength(l))/2
            for p in ps:
                s=pal(p,f,c);h,w=s.shape[:2];q=out(P(b,a+n*.10,.75));n+=1;dy=int((1-q)*h*.95)-int(sai*h*.5);y=int(y0+i*lh);xi=int(x)-8
                vis=max(0,h-max(0,dy))
                if vis>0 and q>0:
                    yy=y+dy;q_=s[:vis] if dy>0 else s;q_=q_[:,:max(0,W-xi)];al=q_[...,3:]*min(1,q*2)*(1-sai);r=C[yy:yy+q_.shape[0],xi:xi+q_.shape[1]];r[...,:3]=r[...,:3]*(1-al)+q_[...,:3]*al;r[...,3:]=np.maximum(r[...,3:],al)
                x+=f.getlength(p)+sp
    if not tem:return img
    sm=cv2.resize(cv2.GaussianBlur(cv2.resize(C[...,3],(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),9),(W,H))[...,None]
    img=img*(1-np.clip(sm*.75,0,.55));return img*(1-C[...,3:])+C[...,:3]
def ler(f):
    c=OpenEXR.File(f).channels();a=c['RGBA'].pixels[...,:3] if 'RGBA' in c else c['RGB'].pixels if 'RGB' in c else np.stack([c[k].pixels for k in 'RGB'],-1);return np.nan_to_num(np.ascontiguousarray(a.astype('f4')),nan=0,posinf=50)
def acha(f):
    for k,a,z in PL:
        if a<=f<z:return k,f
    return ('J',PL[-1][2]-1) if f>=PL[-1][2] else (None,f)
G0,G1=round(fr(43)),round(fr(46))
def fonte(f):
    if G0<=f<G1:
        u=(f-G0+1)/(G1-G0);v=.5*u+.5*io(u);g=int(round(G0-1-(G0-6)*v));return acha(max(0,g))+(True,)
    return acha(f)+(False,)
v=np.mgrid[0:H,0:W].astype('f4');VG=(1-.42*np.clip((((v[1]/W-.5)*1.15)**2+((v[0]/H-.5)*1.0)**2)*1.9,0,1)**1.3)[...,None]
IMP=[(5,16),(17,20),(53,14),(60.65,22),(64,16),(54.4,8)]
def tom(x):
    x=np.maximum(x,0);y=np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1);return np.power(y,1/2.2)
def quadro(f):
    b=be(f);k,g,rew=fonte(f);p=f'{SRC}/{k}_{g:04d}.exr';o=f'{DST}/{f:04d}.png'
    if os.path.exists(o):return
    x=ler(p)[...,::1];e,s,gn=COR[GR.get(k,k[0])]
    if k[0]=='J' and f>=PL[-1][2]-1:e*=1
    x=x*e*.95*np.array(gn,'f4');h0,w0=x.shape[:2]
    # brilho e halação em três raios
    q=np.clip(x-.75,0,6);q4=cv2.resize(q,(w0//4,h0//4),interpolation=cv2.INTER_AREA);bl=sum(cv2.GaussianBlur(q4,(0,0),r*w0/720)*a for r,a in((2,.16),(8,.12),(26,.09)));bl=cv2.resize(bl,(w0,h0));x=x+bl*np.array((1.12,.92,.80),'f4')
    # tremida de impacto
    dx=dy=0
    for t,a in IMP:
        if b>=t:d=np.exp(-(b-t)*4.2)*a;dx+=d*np.sin((b-t)*47);dy+=d*np.cos((b-t)*39)
    z=W/w0*(1+.012*bool(abs(dx)+abs(dy)>.3));M=np.array([[z,0,(W-w0*z)/2+dx],[0,z,(H-h0*z)/2+dy]],'f4');x=tom(x);x=cv2.warpAffine(x,M,(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REFLECT)
    x=x+(x-cv2.GaussianBlur(x,(0,0),1.6))*.55;l=x@np.array((.2126,.7152,.0722),'f4');x=l[...,None]+(x-l[...,None])*s
    x=np.clip(x,0,1);x=x+.045*np.sin((x-.0)*2*np.pi)*-1*.9;x=x+np.array((-.004,.0,.010),'f4')*(1-np.clip(l*4,0,1))[...,None];x=x*VG
    if rew:                                            # fita voltando
        r=np.random.default_rng(f);x[...,0]=np.roll(x[...,0],10,1);x[...,2]=np.roll(x[...,2],-10,1);yb=int((f*137)%H);h=90;x[yb:yb+h]=np.roll(x[yb:yb+h],60,1)*1.2;x*=(.90+.10*np.sin(np.arange(H)*1.6))[:,None,None].astype('f4')
    fl=sum(a*np.exp(-(b-t)*7) for t,a in((47,.12),(54.4,.22),(64,.35)) if b>=t);x=x+fl*np.array((1,.55,.28),'f4')*(.25+x)
    x=textos(np.clip(x,0,1),b)
    n=np.random.default_rng(f).normal(0,1,(H//2+1,W//2+1)).astype('f4');n=cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC);x=x+(n*.015*(1-.6*l))[...,None]
    if f>FIM-10:x=x*(FIM-f)/10
    if b<.25:x=x*(.35+.65*cl((b+.18)/.43))
    cv2.imwrite(o,(np.clip(x,0,1)*255+.5).astype('u1')[...,::-1],[cv2.IMWRITE_PNG_COMPRESSION,1])
if __name__=='__main__':
    SRC,DST=sys.argv[1:3];os.makedirs(DST,exist_ok=True);a=sys.argv[3] if len(sys.argv)>3 else '-'
    F=range(FIM) if a=='-' else [int(x) for x in a.split(',')]
    with Pool(int(os.environ.get('N',4))) as p:
        for i,_ in enumerate(p.imap_unordered(quadro,F,8 if a=='-' else 1)):pass
    print('ok',len(os.listdir(DST)))
