# legenda.py : legendas pequenas (Times Bold) da fala
import numpy as np,cv2,functools
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/511899159780/scratchpad/'
# q0,q1,texto,x0,x1,base,caixa(x0,y0,x1,y1) ou None,cor RGB
V=(235,0,18); B=(255,255,255)
LG=[(251,266,'do',522,555,1037,(507,1009.5,570,1048),V),(267,286,'do meu',489,595,1037,(473,1009,609,1047),V),(287,307,'do meu passado',411,653,1036.5,(398,1009.5,661,1048),V),
(472,486,'do',521,555,1039,None,B),(487,501,'futuro',485,582,1039.5,None,B),(502,516,'que',506,558,1038,None,B),(517,530,'perdi',501,582,1035,None,B),(531,544,'a',544,558,1035,None,B),(545,556,'noção',511,597,1035.5,None,B),(557,569,'do',530,563,1035,None,B),(570,603,'presente',470,599,1039,None,B),
(941,966,'ou',529,561,1040,(510,1013,580,1052),B),(967,993,'temendo',471,597,1043,(441,1017,629,1054),B),(994,1014,'o',523,537,1040,(503,1014,559,1052),B),(1015,1051,'futuro',482,578,1037,(466,1009,599,1048),B)]
@functools.lru_cache(40)
def alfa(i,W):
    _,_,t,x0,x1,b,_,_=LG[i]; k=W/1080; K=4; f=ImageFont.truetype(S+'fontes/extra/timesbd.ttf',29*K); L=[f.getlength(c) for c in t]; bb=f.getbbox(t[-1]); ba=f.getbbox(t[0]); nat=sum(L[:-1])+bb[2]-ba[0]; tr=((x1-x0)*K-nat)/max(len(t)-1,1); im=Image.new('L',(1080*K,80*K),0); d=ImageDraw.Draw(im); x=x0*K-ba[0]
    for c,l in zip(t,L): d.text((x,60*K),c,255,font=f,anchor='ls'); x+=l+tr
    A=np.float32(im)/255; s=k/K; A=cv2.GaussianBlur(A,(0,0),.45/s); M=np.float32([[s,0,0],[0,s,(b-60)*k]]); return cv2.warpAffine(A,M,(W,W),flags=1)
def desenha(o,q,W):
    for i,(a,b,t,x0,x1,y,cx,cor) in enumerate(LG):
        if not a<=q<=b: continue
        k=W/1080; A=alfa(i,W); o=np.float32(o); d=q-a; c=None
        if cx: Y,X=np.ogrid[0:W,0:W]; f=lambda v,l,h:np.clip((v-l*k)+.5,0,1)*np.clip((h*k-v)+.5,0,1); c=np.float32(f(Y,cx[1],cx[3])*f(X,cx[0],cx[2]))
        if d<3 and t not in ('do','o') and cor==B:   # entra borrada na horizontal
            s=(26,11,3)[d]*k; A=cv2.GaussianBlur(A,(0,0),sigmaX=s,sigmaY=.3); c=cv2.GaussianBlur(c,(0,0),sigmaX=s*.8,sigmaY=.3) if c is not None else c
        if c is not None: o=o*(1-c[...,None])
        else:
            sh=cv2.GaussianBlur(np.roll(A,(int(2*k),int(2*k)),(0,1)),(0,0),2*k)[...,None]; o=o*(1-.45*sh)+cv2.GaussianBlur(A,(0,0),9*k)[...,None]*np.float32([35,55,60])
        op=(.6 if (t not in ('do','o') and cor==B and not cx and d in(3,4) ) else 1); A=A[...,None]*op; o=o*(1-A)+np.float32(cor[::-1])*A
    return o
if __name__=='__main__':
    L=[]
    for q in (252,272,300,475,490,545,549,575,600,945,968,975,995,1030): o=np.uint8(np.clip(desenha(cv2.imread(S+f'rasc/{q:05d}.png'),q,1080),0,255)); r=cv2.imread(S+f'rf/{q:05d}.jpg'); L.append(np.hstack([r[1000:1066,380:690],o[1000:1066,380:690]]))
    cv2.imwrite(S+'med/leg.jpg',cv2.resize(np.vstack([np.hstack(L[i:i+2]) for i in range(0,14,2)]),None,fx=1.4,fy=1.4))
