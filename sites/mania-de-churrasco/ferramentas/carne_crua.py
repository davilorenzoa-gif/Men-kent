"""Textura do bife ancho cru, vista de cima, 100% gerada (sem foto de terceiro) + contorno pro 3D.
python3 carne_crua.py  -> tex/crua.webp e src/contorno.js   (referência de olho: Mixkit 45723)"""
import numpy as np,cv2,json,os
R=np.random.default_rng(11);N=1536;OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def vn(cx,cy=None):
    cy=cy or cx;return cv2.resize(R.random((cy+3,cx+3)).astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
def fbm(c,o=5,g=.5):
    s=0;a=1;t=0
    for i in range(o):s=s+a*vn(int(c*2**i));t+=a;a*=g
    return s/t
def warp(im,dx,dy,k):
    y,x=np.mgrid[0:N,0:N].astype(np.float32);return cv2.remap(im.astype(np.float32),x+(dx-.5)*k,y+(dy-.5)*k,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a*(1-t[...,None])+np.asarray(b,np.float32)*t[...,None]
ESC=.28                                              # igual a uEsc no shader: uv = p*ESC+.5
y,x=np.mgrid[0:N,0:N].astype(np.float32);X=((x+.5)/N-.5)/ESC;Y=(.5-(y+.5)/N)/ESC
def raio(a):                                         # silhueta de ancho: um lado cheio, outro com "rabinho"
    ex=1.62;ey=1.16;r=ex*ey/np.sqrt((ey*np.cos(a))**2+(ex*np.sin(a))**2)
    return r*(1+.055*np.cos(a*2+.9)+.045*np.cos(a*3-1.1)+.022*np.cos(a*5+.5)+.012*np.cos(a*9+2)-.10*np.exp(-((np.angle(np.exp(1j*(a+.62))))/.22)**2))
n=240;th=np.arange(n)/n*2*np.pi;open(OUT+'/src/contorno.js','w').write('export default '+json.dumps([round(float(v),4) for v in raio(th)]))
A=np.arctan2(Y,X);rr=np.hypot(X,Y);d=raio(A)-rr      # distância até a borda
w1,w2=fbm(4),fbm(4);b1,b2=fbm(14,4),fbm(14,4)
# --- músculo
cor=np.zeros((N,N,3),np.float32)+np.array([.60,.085,.085],np.float32)
v=fbm(3,4);cor=mix(cor,[.42,.035,.05],ss(.35,.7,v));cor=mix(cor,[.72,.17,.14],ss(.55,.8,fbm(5,4))*.7)
fas=warp(vn(150),w1,w2,120);fas2=warp(vn(330),w1,w2,90);cor*=(.80+.26*fas+.16*fas2)[...,None]
veio=np.abs(warp(fbm(38,3),b1,b2,40)-.5);cor*=(1-.12*ss(.03,0,veio))[...,None]
# --- marmoreio: cristas de ruído deformado em 3 escalas, quebradas
def crista(c,esp,k,o=2):
    r=np.abs(warp(warp(fbm(c,o),w1,w2,260),b1,b2,k)-.5);q=esp*(.35+1.3*vn(9));return ss(q,q*.25,r)
q1=ss(.40,.62,fbm(8,3));q2=ss(.42,.60,fbm(13,3));q3=ss(.44,.60,fbm(20,3))
m=np.maximum.reduce([crista(7,.020,60)*q1,crista(15,.020,46)*q2*.95,crista(34,.030,30)*q3*.8,crista(70,.034,16)*ss(.5,.66,fbm(24,2))*.6])
pint=ss(.76,.84,warp(vn(120),b1,b2,30))*ss(.45,.65,fbm(9,3));m=np.maximum(m,pint*.28)
gor=mix(np.zeros((N,N,3),np.float32)+np.array([.93,.80,.68],np.float32),[.95,.70,.58],ss(.4,.7,fbm(16,3)))*(.88+.16*fbm(60,3))[...,None]
cor=mix(cor,[.80,.36,.30],cv2.GaussianBlur(m,(0,0),5)*.55);m2=np.clip(m,0,1)*.84;cor=cor*(1-m2[...,None])+gor*m2[...,None]
# --- veia grossa entre o olho e a capa (e uma curta)
def veia(f,e):
    g=e*(.5+1.1*w1);return ss(g,g*.55,np.abs(f+.16*(w2-.5)+.07*(b1-.5)))
f1=np.hypot((X-.28)/1.12,(Y+.22)/.86)-1.0;on=ss(-.2,.35,Y+.35*X+.1)
f2=(Y-.05)-.55*np.sin(X*1.4+.4)+.25;v2=veia(f2,.020)*ss(.9,.2,np.abs(X+.15))
s=np.maximum(veia(f1,.062)*on,v2*.9);cor=mix(cor,[.78,.30,.25],cv2.GaussianBlur(s,(0,0),9)*.5);cor=cor*(1-s[...,None])+gor*s[...,None]
# --- capa de gordura
cap=np.exp(-(np.angle(np.exp(1j*(A-2.2)))/.95)**4);esp=.035+.235*cap*(.65+.7*w1)+.05*(b2-.5)
c=ss(esp,esp*.72,d);cor=mix(cor,[.80,.33,.27],ss(esp*1.5,esp,d)*.45)
gc=gor*np.array([1.,.985,.96],np.float32)*(1-.10*ss(.03,0,np.abs(fbm(26,3)-.5)))[...,None];cor=cor*(1-c[...,None])+gc*c[...,None]
cor*=(.93+.14*vn(700))[...,None]
im=np.clip(cor,0,1)
cv2.imwrite(OUT+'/tex/crua.webp',cv2.resize((im[...,::-1]*255).astype(np.uint8),(1280,1280),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,82])
v=im.copy();v[d<0]=.03;cv2.imwrite('/tmp/carne_ver.jpg',(v[...,::-1]*255).astype(np.uint8))
