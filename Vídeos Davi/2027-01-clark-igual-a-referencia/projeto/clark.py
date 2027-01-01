# clark.py : base limpa do plano do Clark (q 106..573) em W x W, cores da captura (antes da LUT)
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
from campo import *; from look import aplica_lut; import camadas
CAP=[('27971058',106,232),('27971059',232,352),('27971060',352,462),('27971061',462,574)]; FUS=7
CAM=np.load(S+'src/clark/cam.npy'); LUTL=np.load(S+'src/clark/lutL.npy'); DL=np.array([n for n in json.load(open(S+'src/clark/distL.json')) if 1201<=n<=1431])
LAB={'27971058':(560,446),'27971059':(552,470),'27971060':(578,474),'27971061':(540,462)}
def cam(q): 
    u=np.clip((q-106)/2,0,len(CAM)-1); return [float(np.interp(u,np.arange(len(CAM)),CAM[:,j])) for j in range(CAM.shape[1])]
@functools.lru_cache(8)
def m2(pl,t,i):
    p=S+f'mov2/{pl}/{t}_{i[-4:]}.npz'
    if not os.path.exists(p): return None
    z=np.load(p); return z['f'].astype(np.float32),cv2.resize(z['b'].astype(np.float32),(N,N),interpolation=cv2.INTER_CUBIC)
def mapas(pl,i,q,passo=2,ini=106,fmt='05d'):
    a=int((q-ini)//passo)*passo+ini; u=(q-a)/passo; A=m2(pl,format(a,fmt),i); B=m2(pl,format(a+passo,fmt),i) if u>0 else A
    if A is None: A=B
    if B is None: B=A
    return [x*(1-u)+y*u for x,y in zip(A,B)]
def fundo_calmo(b,t,lim=22.):
    """fundo: a camera mais o que os figurantes andam, sem rasgo"""
    r=cv2.resize(b,(136,136),interpolation=cv2.INTER_AREA)-np.float32(t); r=cv2.GaussianBlur(r,(0,0),2.2); m=np.hypot(r[...,0],r[...,1])+1e-4; r=r*(lim*np.tanh(m/lim)/m)[...,None]; return cv2.resize(r,(N,N),interpolation=cv2.INTER_CUBIC)+np.float32(t)
@functools.lru_cache(4)
def camada(i,W):
    k=2 if (W>1100 and os.path.exists(S+f'fc/cm/{i}_2_F.png')) else 1; c=camadas.cam(i,k)
    if W<1000: s=.42*1080*k/W; c=tuple(cv2.GaussianBlur(x,(0,0),s) for x in c)
    return k,c
def compoe(i,F,Bk,W):
    k,(f,b,a)=camada(i,W); X=desenha(f,F,W,k).astype(np.float32); Y=desenha(b,Bk,W,k).astype(np.float32); A=np.clip(desenha(a,F,W,k).astype(np.float32)/255,0,1)[...,None]; return X*A+Y*(1-A),A[...,0]
@functools.lru_cache(4)
def BL(n): return cv2.imread(S+f'src/clark/B/{n:05d}.png')
DIS=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def interp2(I0,I1,u):
    """quadro intermediario por fluxo nos dois sentidos"""
    if u<.02: return I0.astype(np.float32)
    if u>.98: return I1.astype(np.float32)
    h,w=I0.shape[:2]; g0=cv2.resize(cv2.cvtColor(I0,6),(w//2,h//2),interpolation=3); g1=cv2.resize(cv2.cvtColor(I1,6),(w//2,h//2),interpolation=3); f01=DIS.calc(g0,g1,None); f10=DIS.calc(g1,g0,None); f01=cv2.resize(cv2.GaussianBlur(f01,(0,0),2),(w,h))*2; f10=cv2.resize(cv2.GaussianBlur(f10,(0,0),2),(w,h))*2
    X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32)); a=-(1-u)*u*f01+u*u*f10; b=(1-u)**2*f01-u*(1-u)*f10
    return (1-u)*cv2.remap(I0,X+a[...,0],Y+a[...,1],cv2.INTER_CUBIC,borderMode=1).astype(np.float32)+u*cv2.remap(I1,X+b[...,0],Y+b[...,1],cv2.INTER_CUBIC,borderMode=1).astype(np.float32)
def nq(q): return 1198.76+(q-106)/2
def boca(q,W):
    """quadro real do rosto (video) na grade de saida, ja na cor da captura"""
    n=np.clip(nq(q),DL[0],DL[-1]); j=int(np.searchsorted(DL,n,'right')-1); j=min(j,len(DL)-2); u=(n-DL[j])/(DL[j+1]-DL[j]); P=interp2(BL(int(DL[j])),BL(int(DL[j+1])),float(np.clip(u,0,1)))
    P=aplica_lut(P,LUTL); tx,ty=[v-HP for v in cam(q)[:2]]; z=1080/W; k=2*z
    if k>1.15: P=cv2.GaussianBlur(P,(0,0),.42*k)
    # saida px -> captura px -> recorte 2x
    A=np.float32([[k,0,((.5*z-.5)+tx-400+.5)*2-.5],[0,k,((.5*z-.5)+ty-200+.5)*2-.5]]); return cv2.warpAffine(P,A,(W,W),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
@functools.lru_cache(8)
def masc_boca(i):
    m=np.zeros((1080,1920),np.float32); x,y=LAB[i]; cv2.ellipse(m,((x-2,y),(108,70),0),1.,-1); return cv2.GaussianBlur(m,(0,0),7)
@functools.lru_cache(8)
def masc_labio(i):
    m=np.zeros((1080,1920),np.float32); x,y=LAB[i]; cv2.ellipse(m,((x-2,y),(88,42),0),1.,-1); return cv2.GaussianBlur(m,(0,0),4)
def poros(C,M,l,W):
    """textura fina: fora do labio vem da captura; no labio, o proprio video com mais nitidez"""
    s=W/1080; hc=C-cv2.GaussianBlur(C,(0,0),2.4*s); hm=M-cv2.GaussianBlur(M,(0,0),2.4*s); hm2=M-cv2.GaussianBlur(M,(0,0),1.2*s); l=np.clip(l,0,1)[...,None]; return M+(1-l)*(hc-hm*.35)+l*(hm*.45+hm2*.5+hc*.18)
def cola(C,M,m):
    """cola M em C onde m, acertando a luz pela vizinhanca"""
    W=C.shape[0]; ys,xs=np.where(m>.003); 
    if len(ys)<20: return C
    p=int(40*W/1080); y0,y1,x0,x1=max(ys.min()-p,0),min(ys.max()+p,W),max(xs.min()-p,0),min(xs.max()+p,W); c=C[y0:y1,x0:x1];a=M[y0:y1,x0:x1];mm=m[y0:y1,x0:x1]; s=W/1080
    anel=np.clip(1-mm*3,0,1); d=cv2.GaussianBlur(c,(0,0),5*s)-cv2.GaussianBlur(a,(0,0),5*s); d=np.clip(d,-60,60); num=0
    for sg,pe in ((30*s,.02),(14*s,1.)):
        k=max(1,int(sg//4)); q=lambda z: cv2.resize(cv2.GaussianBlur(cv2.resize(z,None,fx=1/k,fy=1/k,interpolation=3),(0,0),sg/k),(z.shape[1],z.shape[0])); num=num+pe*np.dstack([q(d*anel[...,None]),q(anel)])
    D=num[...,:3]/np.maximum(num[...,3:],1e-3); o=C.copy(); o[y0:y1,x0:x1]=c*(1-mm[...,None])+(a+D)*mm[...,None]; return o
@functools.lru_cache(8)
def mat(i): return cv2.imread(S+f'fc/mt/{i}.png',0).astype(np.float32)/255
def base(q,W,com_boca=True,pessoa=False):
    L=[]
    for j,(i,a,b) in enumerate(CAP):
        w=1.
        if j>0 and q<a+FUS: w=min(w,np.clip((q-(a-FUS))/(2*FUS),0,1))
        if j<3 and q>b-FUS: w=min(w,np.clip(((b+FUS)-q)/(2*FUS),0,1))
        if (a-FUS if j else 0)<q<(b+FUS if j<3 else 9999) and w>0: L.append((i,w*w*(3-2*w)))
    s=sum(w for _,w in L); O=0; m=0; lb=0; P=0
    for i,w in L:
        f,b=mapas('clark',i,q); c,_=compoe(i,f,fundo_calmo(b,cam(q)[:2]),W); O=O+c*(w/s); m=m+desenha(masc_boca(i),f,W,1)*(w/s); lb=lb+desenha(masc_labio(i),f,W,1)*(w/s); P=P+np.clip(desenha(mat(i),f,W,1),0,1)*(w/s)
    if com_boca: O=cola(O,poros(O,boca(q,W),lb,W),np.clip(m,0,1))
    return (O,P) if pessoa else O
_L=None
def base_cor(q,W):
    global _L
    if _L is None: _L=np.load(S+'src/clark/lut.npy')
    O,P=base(q,W,pessoa=True); return aplica_lut(O,_L),P
def livre_q(q): return livre(q)
if __name__=='__main__':
    import time; Lt=np.load(S+'src/clark/lut.npy'); L=[]
    for q in [int(v) for v in sys.argv[1].split(',')]:
        t=time.time(); a=base(q,1080,False); b=base(q,1080); dt=time.time()-t; r=cv2.imread(S+f'rf/{q:05d}.jpg'); tx,ty=cam(q)[:2]; x0,y0=int(470-tx),int(330-ty); c=lambda z:cv2.resize(np.clip(z,0,255).astype(np.uint8)[y0:y0+270,x0:x0+300],None,fx=1.6,fy=1.6,interpolation=2); z=np.hstack([c(r),c(aplica_lut(a,Lt)),c(aplica_lut(b,Lt))]); cv2.putText(z,f'{q} ref | sem | com',(6,20),0,.6,(0,255,255),1); L.append(z); print(q,round(dt,1))
    cv2.imwrite(S+'med/tb.jpg',np.vstack([np.hstack(L[i:i+1]) for i in range(len(L))]),[1,90])
