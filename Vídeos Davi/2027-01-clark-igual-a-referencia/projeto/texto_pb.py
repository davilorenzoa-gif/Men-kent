# texto_pb.py : texto inclinado do plano P&B (Montserrat Italic). medida da posicao por quadro e desenho
from multiprocessing import Pool
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from drop import *; from barra import fator
from PIL import Image,ImageDraw,ImageFont
from scipy.optimize import minimize
FT=S+'fontes/it/Montserrat-Italic.ttf'
@functools.lru_cache(32)
def sprite(txt,wg,tr,H=240,ft=FT):
    """alfa do texto (float 0..1), cap height=H px, espacamento tr (em alturas) ; devolve (A,x0,y0): origem = canto da base esquerda"""
    f=ImageFont.truetype(ft,int(H*1.43)); 
    try: f.set_variation_by_axes([wg])
    except Exception: pass
    b=f.getbbox('H'); sc=H/(b[3]-b[1]); f=ImageFont.truetype(ft,int(round(H*1.43*sc)))
    try: f.set_variation_by_axes([wg])
    except Exception: pass
    asc=f.getmetrics()[0]; x=0; P=[]
    for c in txt: P.append(x); x+=f.getlength(c)+tr*H
    m=H; A=Image.new('L',(int(x+2*m),int(2.2*H+m)),0); d=ImageDraw.Draw(A)
    for c,p in zip(txt,P): d.text((m+p,m+H-(f.getbbox('H',anchor='ls')[3]-0)),c,255,font=f,anchor='ls')
    return np.float32(A)/255,m,m+H,x-tr*H
def warp(A,x0,y0,p,W,H=240):
    """p=(x,y da base esquerda, altura das letras, angulo graus) em px de 1080"""
    k=W/1080; x,y,h,a=p; s=h/H*k; c,n=np.cos(np.radians(a))*s,np.sin(np.radians(a))*s; M=np.float32([[c,-n,0],[n,c,0]]); X=(x+.5)*k-.5; Y=(y+.5)*k-.5; M[0,2]=X-(M[0,0]*x0+M[0,1]*y0); M[1,2]=Y-(M[1,0]*x0+M[1,1]*y0)
    if s<.7: B=cv2.GaussianBlur(A,(0,0),.45/s); 
    else: B=A
    return cv2.warpAffine(B,M,(W,W),flags=1)
def hp(x,s=9): return x-cv2.GaussianBlur(x,(0,0),s)
def warph(A,cx,C,W,H=240):
    """homografia: cx=(x0,y0,L) do sprite ; C=(x,y) da base esq, base dir, topo esq, topo dir em px de 1080"""
    k=W/1080; x0,y0,L=cx; a=np.float32([[x0,y0],[x0+L,y0],[x0,y0-H],[x0+L,y0-H]]); b=np.float32((np.array(C).reshape(4,2)+.5)*k-.5); M=cv2.getPerspectiveTransform(a,b); s=float(np.hypot(*(b[0]-b[2]))/H)
    B=cv2.GaussianBlur(A,(0,0),.45/s) if s<.7 else A
    return cv2.warpPerspective(B,M,(W,W),flags=1)
def mapa(q,R=None):
    """quao branco (texto) cada pixel e ; 0..1"""
    R=np.clip(ref(q)/fator(q,1080),0,255) if R is None else R; m=R.min(2); return np.clip((m-165)/70,0,1)
def ajusta_h(q,C0,T='MARCIN_FUTURE',wg=800,tr=.11,y=(660,1040),it=14,bl=(4.,1.5),lim=1076):
    from scipy.ndimage import gaussian_filter
    A,x0,y0,L=sprite(T,wg,tr); M=mapa(q); C=np.array(C0,float); w=np.zeros((1080,1080),np.float32); w[y[0]:y[1],30:lim]=1
    for s in bl:
        m=cv2.GaussianBlur(M,(0,0),s)[::2,::2]; ww=w[::2,::2]
        for _ in range(it):
            f=lambda C:cv2.GaussianBlur(warph(A,(x0,y0,L),C,1080),(0,0),s)[::2,::2]
            a=f(C); band=cv2.dilate((a>.02).astype(np.uint8),np.ones((9,9),np.uint8))*ww; e=((m-a)*band).ravel(); J=np.stack([((f(C+d)-a)*band).ravel()/2. for d in np.eye(8)*2.],1); w2=1/(1+(e/.25)**2); H=(J*w2[:,None]).T@J; d=np.linalg.solve(H+np.eye(8)*H.trace()/8*.003,(J*w2[:,None]).T@e); d=np.clip(d,-8,8); C=C+d
            if np.abs(d).max()<.03: break
    a=f(C); z=lambda x:x-(x*band).sum()/band.sum(); n=float((z(a)*z(m)*band).sum()/np.sqrt(((z(a)**2)*band).sum()*((z(m)**2)*band).sum())); return C,n
TXT='MARCIN_FUTURE'   # medida; no video final TXT='CLARK_KENT'
@functools.lru_cache(1)
def _tb(): d=json.load(open(S+'cam/tpb_final.json')); q=sorted(map(int,d)); return np.array(q),np.array([d[str(k)] for k in q])
def cantos(t): q,C=_tb(); return np.array([np.interp(t,q,C[:,j]) for j in range(8)])
def alfa_cru(t,W,ob=2.):
    L13=sprite('MARCIN_FUTURE',850,.22)[3]; A,x0,y0,L=sprite(TXT,850,.22); off=(L13-L)/2; a=0
    for d in (-.33,0,.33): a=a+warph(A,(x0-off,y0,L13),cantos(t+d*ob),W)/3
    return cv2.GaussianBlur(a,(0,0),1.3*W/1080)
if __name__=='__main__':
    C0=[203,895, 1068,808, 197,834, 1061,744]
    for wg in (700,800,900):
        for tr in (.06,.11,.16,.22): C,n=ajusta_h(1514,C0,wg=wg,tr=tr); print(wg,tr,round(n,3),C.round(1).tolist(),flush=True)
