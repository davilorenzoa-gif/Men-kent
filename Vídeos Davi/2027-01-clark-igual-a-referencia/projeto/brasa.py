# brasa.py : texto em brasa (Saira Black) 1124-1268 ; alfa(q,W) e desenha(o,q,W)
import numpy as np,cv2,functools
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/511899159780/scratchpad/'; H0=180
I=lambda q,T: float(np.interp(q,[a for a,_ in T],[b for _,b in T]))
SP=[(1124,9),(1130,7),(1136,5.3),(1142,4.5),(1148,3.81),(1154,3.02),(1160,2.47),(1166,2.14),(1172,1.87),(1178,1.63),(1184,1.475),(1190,1.34),(1196,1.235),(1202,1.155),(1208,1.1),(1214,1.05),(1220,1.02),(1226,1),(1238,.99),(1268,.98)]
HH=[(1124,0),(1130,4),(1136,10),(1142,19),(1148,30),(1154,41),(1160,46),(1166,50),(1172,52),(1184,56),(1196,58),(1202,59),(1232,57.5),(1238,56),(1244,43),(1250,21),(1256,7),(1262,4.5),(1268,0)]
R0=[(1124,100),(1136,88),(1148,59),(1154,45),(1160,32),(1166,26),(1172,19),(1178,14),(1184,6.5),(1190,3),(1196,1),(1202,-1),(1208,-4),(1240,-5),(1268,-16)]
R1=[(1148,.07),(1160,.075),(1172,.045),(1184,.04),(1196,.03),(1202,.01),(1208,0)]
CV=[(1148,2.5e-4),(1184,2.7e-4),(1196,2.4e-4),(1202,1.5e-4),(1208,.5e-4),(1214,0)]
LN=[dict(t='LEMBRE-SE',X=[316,375,436,500,559,618,668,716,777],p=559,P=[(1124,612),(1136,595),(1148,580),(1160,571),(1172,560),(1202,562),(1220,561),(1238,555),(1250,552)],Y=[(1136,494),(1148,503),(1160,508),(1172,506),(1184,506),(1196,509),(1238,509.5),(1250,505),(1262,506)]),
 dict(t='DISSOKAL-EL',X=[257,303,350,410,468,557,616,678,726,770,835],p=557,P=[(1124,630),(1136,608),(1148,583),(1160,565),(1172,555),(1184,552),(1196,558),(1208,560),(1226,557),(1238,554),(1250,550)],Y=[(1136,592),(1148,592),(1160,582),(1172,578),(1184,581),(1196,576),(1238,576),(1250,575),(1262,572)])]
@functools.lru_cache(40)
def gl(c):
    m=40
    if c=='-': A=np.zeros((H0+2*m,int(H0*.5)+2*m),np.float32); A[m+int(H0*.43):m+int(H0*.62),m:-m]=1; return A
    f=ImageFont.truetype(S+'fontes/full/Saira-900.ttf',int(H0*1.43)); b=f.getbbox('H'); f=ImageFont.truetype(S+'fontes/full/Saira-900.ttf',int(H0*1.43*H0/(b[3]-b[1]))); b=f.getbbox(c); t=f.getbbox('H'); im=Image.new('L',(b[2]-b[0]+2*m,H0+2*m),0); ImageDraw.Draw(im).text((m-b[0],m-t[1]),c,255,font=f); return np.float32(im)/255
def letras(q):
    s,h,r0,r1,cv=I(q,SP),I(q,HH),I(q,R0),I(q,R1),I(q,CV)
    for l,L in enumerate(LN):
        p,y=I(q,L['P']),I(q,L['Y'])
        for i,(c,X) in enumerate(zip(L['t'],L['X'])): d=s*(X-L['p']); yield c,p+d,y+cv*min(abs(d),450)**2*(1 if d>0 else .6),h,float(np.clip(r0+r1*d,-25,110)),l*20+i
@functools.lru_cache(256)
def tex(k,v):
    """veios quentes dentro da letra: manchas alongadas, trocam a cada 4 quadros"""
    r=np.random.default_rng(k*97+v*13+5); n=cv2.GaussianBlur(r.standard_normal((H0+80,H0+160)).astype(np.float32),(0,0),sigmaX=4.5,sigmaY=9); M=cv2.getRotationMatrix2D((130,130),float(r.uniform(-50,50)),1.3); n=cv2.warpAffine(n,M,(H0+160,H0+80),borderMode=cv2.BORDER_REFLECT); n=(n-n.mean())/n.std(); return n
def campos(q,W):
    k=W/1080; A=np.zeros((W,W),np.float32); T=np.zeros((W,W),np.float32)
    for c,x,y,h,rot,id in letras(q):
        if h<1 or not -60<x<1140: continue
        g=gl(c); s=h/H0*k; t=np.radians(rot); co,si=np.cos(t)*s,np.sin(t)*s; cx,cy=g.shape[1]/2,g.shape[0]/2; M=np.float32([[co,-si,x*k-co*cx+si*cy],[si,co,y*k-si*cx-co*cy]]); R=int(h*k+12); x0,y0=int(x*k)-R,int(y*k)-R; M[0,2]-=x0; M[1,2]-=y0
        z=cv2.GaussianBlur(g,(0,0),max(.45/s,.5)); a=cv2.warpAffine(z,M,(2*R,2*R),flags=1); u=q/4+id*.37; v=int(u); f=u-v; n=(tex(id,v)*(1-f)+tex(id,v+1)*f)/np.sqrt((1-f)**2+f**2); n=n[:g.shape[0],:g.shape[1]]; e=np.clip(z-np.roll(z,7,1),0,1); n=np.clip((n-.7)*1.5,0,1)+.55*cv2.GaussianBlur(e,(0,0),3); n=cv2.warpAffine(cv2.GaussianBlur(np.float32(n),(0,0),max(.45/s,.5)),M,(2*R,2*R),flags=1)
        X0,Y0,X1,Y1=max(x0,0),max(y0,0),min(x0+2*R,W),min(y0+2*R,W)
        if X1<=X0 or Y1<=Y0: continue
        w=(slice(Y0,Y1),slice(X0,X1)); i=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0)); A[w]=np.maximum(A[w],a[i]); T[w]=np.maximum(T[w],n[i]*a[i])
    return A,np.clip(T,0,1)
def alfa(q,W): return campos(q,W)[0]
def desenha(o,q,W):
    if not 1124<=q<=1268: return o
    k=W/1080; A,T=campos(q,W); o=np.float32(o); g=np.clip(cv2.GaussianBlur(A,(0,0),3.6*k)*2.3,0,1)[...,None]; o=o*(1-g*.8)+np.float32([40,30,118])*g*.8; a=A[...,None]; c=np.empty_like(o)
    for j,(d,m,h) in enumerate(((9,45,150),(6,70,212),(78,190,255))): c[...,j]=np.interp(T,[0,.35,1],[d,m,h])
    o=o*(1-a)+c*a; return o+cv2.GaussianBlur(T,(0,0),3*k)[...,None]*np.float32([20,50,120])+cv2.GaussianBlur(A,(0,0),13*k)[...,None]*np.float32([8,8,75])
