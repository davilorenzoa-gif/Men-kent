"""Jason 5.0: corte de editor. Sem efeito em cima da imagem: so escolha de plano, velocidade, enquadramento, corte e cor.
corte.py folha saida.jpg [n por plano] | corte.py saida.mp4 f0 f1 | corte.py quadros saida.jpg t..."""
import sys,subprocess;sys.path.insert(0,'k')
from base import SH,load,T
import cv2,numpy as np
from functools import lru_cache
cv2.setNumThreads(1)
W,H,FPS=1080,1920,60;P=.7143;B=lambda k:2.18+k*P
FIM=int(18.2*60)
# golpes medidos na musica (s)
DROP=B(5);PALMA=[6.30,6.82,7.54,9.16,9.67,10.40,12.02,12.53,13.25,14.87,15.39,16.11]
# (inicio, tomada, quadro ini, quadro fim, centro x 0-1, zoom ini, zoom fim, topo y 0-1, acentos de velocidade [(t,forca)], exposicao, saturacao)
R=[
 (0.00,'A2',  0, 54,.41,1.00,1.05,.50,[],1.30,1.),                # maos vazias, em camera lenta; so a voz
 (2.18,'A3', 48,130,.46,1.02,1.02,.40,[],1.25,.9),                # entra o grave; ele vira o rosto
 (3.61,'B29', 0, 41,.51,1.00,1.03,.50,[],1.42,.92),               # chega perto: cigarro no escuro
 (5.04,'A8',  2, 40,.52,1.12,1.18,.30,[],1.0,1.),                 # a luz varre o rosto, o olho abre
 (5.66,None,0,0,0,0,0,0,[],0,0),                                  # 5 quadros de preto: a respiracao antes do drop
 (5.75,'A7',  0, 44,.56,1.00,1.00,.50,[(5.75,5.)],1.0,1.),        # DROP: as mesmas maos, agora com a arma
 (6.47,'B6', 14, 59,.52,1.00,1.00,.50,[(6.47,3.),(7.18,6.)],1.0,1.),
 (7.89,'B4',  0, 46,.60,1.00,1.00,.50,[(7.89,5.)],1.0,.9),        # varredura: a parede passa e revela ele
 (8.61,'A10', 0, 43,.50,1.00,1.04,.50,[],1.0,1.),                 # respira: um plano so por duas batidas
 (10.04,'B26',4, 30,.44,1.05,1.05,.40,[],1.12,1.),
 (10.40,'B24',4, 30,.52,1.00,1.00,.50,[],1.0,1.),
 (10.75,'B27',2, 49,.52,1.00,1.00,.50,[(10.75,5.)],1.08,1.),      # varredura longa: abre no aviao
 (11.47,'B23',2, 34,.46,1.14,1.14,.50,[],1.2,.85),                # caminhada: um passo so, cinco roupas, cada vez mais perto
 (12.18,'A11',10,32,.50,1.09,1.09,.50,[],1.45,1.),
 (12.53,'B11',20,42,.52,1.06,1.06,.50,[],1.0,.9),
 (12.89,'B10',6, 28,.52,1.00,1.00,.50,[],1.22,1.),
 (13.25,'B20',6, 28,.50,1.00,1.00,.50,[],1.0,.85),
 (13.61,'B9', 4, 52,.44,1.00,1.00,.50,[(13.61,6.)],1.05,.95),     # varredura: ele vira de frente
 (14.32,'A6', 2, 41,.52,1.00,1.03,.50,[(14.32,2.)],1.0,1.),       # oculos com oculos
 (15.04,'B28',6, 28,.55,1.07,1.07,.50,[],1.15,.85),               # olhar no mesmo ponto da tela
 (15.39,'B7',30, 52,.50,1.12,1.12,.40,[],1.0,.68),
 (15.75,'B22',6, 28,.50,1.07,1.07,.40,[],1.12,.8),
 (16.11,'B16',4, 26,.44,1.05,1.05,.50,[],1.0,.88),
 (16.47,'A2',54, 94,.42,1.10,1.16,.20,[],1.30,1.),                # a varredura vira sirene: de volta a noite
 (17.18,'A9', 0, 34,.52,1.00,1.03,.50,[],1.0,1.),                 # ultimo golpe: ele vira as costas
 (17.72,None,0,0,0,0,0,0,[],0,0)]
# match cut: rosto parado no mesmo ponto da tela (x,y) entre uma tomada e outra
ALVO={11.47:(.5,.205),12.18:(.5,.205),12.53:(.5,.205),12.89:(.5,.215),13.25:(.5,.225),
      15.04:(.5,.365),15.39:(.5,.365),15.75:(.5,.365),16.11:(.5,.365)}
T0=[r[0] for r in R]+[FIM/FPS+1]
# panoramica em chicote: (instante, sentido, tela que anda). So em 2 pontos, as duas nas varreduras da musica
CHI=[(7.89,1,.38),(13.61,-1,.38)]
def seg(t):return max(k for k in range(len(R)) if t>=T0[k]-1e-6)
@lru_cache(None)
def vel(k):                                   # curva de velocidade: base + aceleracao no golpe, area = quadros da tomada
    a,b=T0[k],T0[k+1];t=np.linspace(a,b,400);v=np.full(400,1.)
    for h,f in R[k][8]:v+=np.where(t>=h,f*np.exp(-(t-h)/.13),0)+np.where((t<h)&(h>a+.05),f*np.exp((t-h)/.05),0)
    c=np.r_[0,np.cumsum((v[1:]+v[:-1])/2)];return t,c/c[-1]
def pos(t,k):
    x,c=vel(k);return R[k][2]+(R[k][3]-R[k][2])*np.interp(t,x,c)
DIS=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
@lru_cache(16)
def cru(n,i):
    x=load(n,i)
    return cv2.bilateralFilter(x,5,12,3) if n[0]=='A' else x
@lru_cache(None)
def dup(n):                                   # quadro repetido na fonte (isolado): vira quadro reconstruido
    G=[cv2.cvtColor(cv2.resize(load(n,i),None,fx=.33,fy=.33,interpolation=3),6).astype('f4') for i in range(SH[n][2]-SH[n][1]+1)]
    d=np.array([np.abs(a-b).mean() for a,b in zip(G,G[1:])]);m=np.median(d)
    o=set();i=1
    while i<len(d)-1:                         # trava de ate 2 quadros, com movimento dos dois lados
        j=i
        while j<len(d) and d[j]<.35*m:j+=1
        if 0<j-i<3 and j<len(d) and d[i-1]>.5*m and d[j]>.5*m:o|=set(range(i+1,j+1))
        i=max(j,i+1)
    return o
def entre(n,p):                               # quadro intermediario por fluxo
    p=float(p);a=int(p);c=a+1
    while a in dup(n):a-=1
    while c in dup(n):c+=1
    f=np.float32((p-a)/(c-a));A=cru(n,a)
    if f<.06:return A.astype('f4')
    if f>.94:return cru(n,c).astype('f4')
    C=cru(n,c);g=[cv2.resize(cv2.cvtColor(z,6),None,fx=.5,fy=.5,interpolation=3) for z in(A,C)];h,w=A.shape[:2]
    fw=cv2.resize(DIS.calc(g[0],g[1],None),(w,h))*2;bw=cv2.resize(DIS.calc(g[1],g[0],None),(w,h))*2
    gx,gy=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4'))
    U=cv2.remap(A,gx-f*fw[...,0],gy-f*fw[...,1],1,borderMode=2).astype('f4');V=cv2.remap(C,gx-(1-f)*bw[...,0],gy-(1-f)*bw[...,1],1,borderMode=2).astype('f4')
    return U*(1-f)+V*f
def fonte(n,p0,p1,L):                         # acelerado = obturador aberto entre os quadros reais
    if abs(p1-p0)<1.25:return entre(n,np.clip((p0+p1)/2 if abs(p1-p0)>1 else p0,0,L))
    q=np.linspace(p0,p1,int(np.ceil(abs(p1-p0)*2))+1)[:-1];return sum(entre(n,np.clip(z,0,L)) for z in q)/len(q)
def chicote(t):
    x=0.
    for c,s,a in CHI:
        d=t-c
        if -.30<d<0:x+=s*a*np.exp(d/.040)
        elif 0<=d<.6:x-=s*a*np.exp(-d/.075)
    return x
def camera(im,k,t,dt):
    _,n,_,_,cx,z0,z1,ty,_,_,_=R[k];h,w=im.shape[:2];u=(t-T0[k])/(T0[k+1]-T0[k]);z=z0+(z1-z0)*u
    s=H/h*z;y0=(h-H/s)*ty
    if T0[k] in ALVO:
        n0=R[k];m=T[n][int((n0[2]+n0[3])/2)];cx=m[0]/w-(ALVO[T0[k]][0]-.5)*W/s/w;y0=np.clip(m[1]-ALVO[T0[k]][1]*H/s,0,h-H/s)
    x_=lambda q:np.clip(cx*w+chicote(q)*W/s-W/s/2,0,w-W/s)
    qa,qb=max(t-dt/2,T0[k]),min(t+dt/2,T0[k+1]-1e-4);a,b=x_(qa),x_(qb);N=int(np.clip(abs(b-a)*s/3,1,60));o=0
    for x0 in(np.linspace(a,b,N) if N>1 else [x_(t)]):o=o+cv2.warpAffine(im,np.float32([[s,0,-x0*s],[0,s,-y0*s]]),(W,H),flags=cv2.INTER_CUBIC if N==1 else 1,borderMode=2)
    return np.clip(o/N,0,255)
# ---------- cor: uma pelicula so pra tudo
def medidas(n):
    L=SH[n][2]-SH[n][1];x=np.concatenate([cv2.resize(load(n,int(L*q)),(96,96),interpolation=3).reshape(-1,3) for q in(.2,.5,.8)]).astype('f4')/255
    y=x@np.float32([.07,.72,.21]);return y,x
@lru_cache(None)
def ajuste(n):                                # ponto preto e exposicao da tomada, pela propria imagem
    y,x=medidas(n);p=np.percentile(y,1.5);m=np.percentile(y,50);hi=np.percentile(y,97)
    noite=n in('A1','A2','A3','A8','B29');bp=min(p,.07)*.9
    if n=='B29':return max(p*.95,.022),.88,1.
    if noite:return bp,1.,1.
    a=.285;g=np.clip(np.log(a)/np.log(max((m-bp)/(1-bp),.03)),.80,1.45)      # meio-tom parecido
    return bp,g,1.
def cor(x,k):
    n=R[k][1];bp,g,_=ajuste(n);x=np.clip((x/255-bp)/(1-bp),0,1);g=g/R[k][9]
    y=(x@np.float32([.07,.72,.21]))[...,None];ny=np.maximum(y,1e-4)**g;c=ny*ny*(3-2*ny);ny=ny*.52+c*.48                    # contraste com sombra funda
    ny=np.where(ny>.72,.72+.24*(1-np.exp(-(ny-.72)/.24)),ny)                   # realce que dobra, nao estoura
    x=x*(ny/np.maximum(y,1e-4))
    A=n[0]=='A';s=(1.0 if A else .80)*R[k][10]
    if n in('A1','A2','A3'):s*=.84
    x=ny+(x-ny)*s
    mx=x.max(2,keepdims=True);x=np.where(mx>1,ny+(x-ny)*((1-ny)/np.maximum(mx-ny,1e-4)),x)
    sh=(1-ny)**2.2;x=x+sh*np.float32([.013,.006,-.004])+ny*np.float32([-.018,-.002,.010])   # sombra fria, luz quente
    return np.clip(x,0,1)*255
VY,VX=np.mgrid[-1:1:H*1j,-1:1:W*1j].astype('f4');VIN=(1-.20*np.clip(VX**2*.35+VY**2*.65-.35,0,1))[...,None]
def quadro(f):
    t=f/FPS+1e-5;k=seg(t);n=R[k][1]
    if n is None:return np.zeros((H,W,3),'u1')
    L=SH[n][2]-SH[n][1];p0=pos(t,k);p1=pos(min(t+.6/FPS,T0[k+1]-1e-5),k)
    im=fonte(n,p0,p0+(p1-p0) if (p1-p0)>1.25 else p0,L)
    x=camera(im,k,t,.5/FPS)
    b=cv2.GaussianBlur(x,(0,0),1.5);x=x+(x-b)*.45                               # so recupera o que a ampliacao amacia
    x=cor(np.clip(x,0,255),k)*VIN
    g=np.random.default_rng(f).normal(0,1,(H//1,W,1)).astype('f4');x+=cv2.GaussianBlur(g,(0,0),.7)[...,None]*2.6*(1-x.mean(2,keepdims=True)/255*.6)
    return np.clip(x,0,255).astype('u1')
def _q(f):
    x=cv2.resize(quadro(f),(216,384),interpolation=3);cv2.putText(x,f'{f/60:.2f} {R[seg(f/60+1e-5)][1]}',(4,14),0,.42,(0,255,255),1);return x
if __name__=='__main__':
    m=sys.argv[1]
    if m in('folha','quadros'):
        from multiprocessing import Pool
        if m=='folha':
            n=int(sys.argv[3]) if len(sys.argv)>3 else 3;F=[int(round((T0[k]+(min(T0[k+1],18.2)-T0[k])*q)*60)) for k in range(len(R)) if R[k][1] for q in np.linspace(.02,.96,n)]
        else:F=[int(round(float(x)*60)) for x in sys.argv[3:]]
        with Pool(4) as p:o=p.map(_q,F,chunksize=2)
        while len(o)%12:o.append(o[0]*0)
        cv2.imwrite(sys.argv[2],np.vstack([np.hstack(o[i:i+12]) for i in range(0,len(o),12)]),[1,90])
    else:
        p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{H}','-r','60','-i','-','-c:v','libx264','-preset','veryfast','-crf','11','-pix_fmt','yuv420p',m],stdin=subprocess.PIPE)
        for f in range(int(sys.argv[2]),int(sys.argv[3])):p.stdin.write(quadro(f).tobytes())
        p.stdin.close();p.wait()
