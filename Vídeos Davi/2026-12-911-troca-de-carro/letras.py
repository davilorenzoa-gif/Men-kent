"""letras do edit, nas mesmas fontes da referência (medidas por contorno contra ~3.500 fontes)"""
import cv2,numpy as np,os
from functools import lru_cache
from PIL import Image,ImageDraw,ImageFont
f32=np.float32;G=os.environ.get('GF','gf/fonts/ofl/');MS=os.environ.get('MS','ms/')
F=dict(impact=(MS+'impact.ttf',None),arch=(G+'archivo/Archivo[wdth,wght].ttf',(900,125)),times=(MS+'times.ttf',None),neon=(G+'neonderthaw/Neonderthaw-Regular.ttf',None),
 b612=(G+'b612mono/B612Mono-Bold.ttf',None),b612i=(G+'b612mono/B612Mono-BoldItalic.ttf',None),eczar=(G+'eczar/Eczar[wght].ttf',(660,)),plex=(G+'ibmplexserif/IBMPlexSerif-Italic.ttf',None),plexr=(G+'ibmplexserif/IBMPlexSerif-Regular.ttf',None))
@lru_cache(None)
def fonte(n,t):
    f,v=F[n];x=ImageFont.truetype(f,t)
    if v:x.set_variation_by_axes(list(v))
    return x
@lru_cache(None)
def linha(n,txt,h,sx=1.,skew=0.,p=60):
    """palavra com altura h (caixa do texto), largura natural x sx; devolve máscara com margem p e o fim de cada letra (px)"""
    f=fonte(n,400);b=f.getbbox(txt);im=Image.new('L',(b[2]-b[0]+300,b[3]-b[1]));ImageDraw.Draw(im).text((150-b[0],-b[1]),txt,255,font=f);e=[f.getlength(txt[:i+1])-b[0]+150 for i in range(len(txt))]
    if skew:im=im.transform(im.size,Image.AFFINE,(1,skew,-skew*im.height/2,0,1,0))
    q=h/(b[3]-b[1]);x0,_,x1,_=im.getbbox();w=round((x1-x0)*q*sx);a=np.asarray(im.crop((x0,0,x1,im.height)).resize((w,round(h)),Image.LANCZOS));return np.pad(a,p).astype(np.uint8),[(k-x0)*q*sx+p for k in e]
@lru_cache(None)
def contorno(n,txt,h,W,esp,skew=0.,p=60):
    """só o contorno, com a palavra esticada pra W x h"""
    a,_=linha(n,txt,500,1.,skew,0);a=cv2.resize(a,(W*2,h*2),interpolation=2);a=np.pad(a,p*2);g=(a>128).astype(np.uint8);d=cv2.distanceTransform(g,2,5)+cv2.distanceTransform(1-g,2,5);m=np.clip(esp-d+1,0,1)*255;return cv2.resize(m.astype(np.uint8),None,fx=.5,fy=.5,interpolation=3),cv2.resize(a,None,fx=.5,fy=.5,interpolation=3)
@lru_cache(None)
def never(h,W,esp,p=60):
    """NEVER vermelho: Plex Serif Italic com o R de perna reta (o da romana, inclinado), como no original"""
    a,_=linha('plex','NEVE',500,1.,.08,0);r,_=linha('plexr','R',500,1.,.24,0);r=r[:,:];u=np.zeros((500,a.shape[1]+r.shape[1]-6),np.uint8);u[:a.shape[0],:a.shape[1]]=a;y=u[:r.shape[0],a.shape[1]-6:];np.maximum(y,r,out=y)
    a=np.pad(cv2.resize(u,(W*2,h*2),interpolation=2),p*2);g=(a>128).astype(np.uint8);d=cv2.distanceTransform(g,2,5)+cv2.distanceTransform(1-g,2,5);m=np.clip(esp-d+1,0,1)*255;return cv2.resize(m.astype(np.uint8),None,fx=.5,fy=.5,interpolation=3),cv2.resize(a,None,fx=.5,fy=.5,interpolation=3)
# letra de mão: traço por traço, em cima dos quadros da referência (px do recorte ampliado; último número = escala dele e grossura do traço)
MAO=dict(
 BACK=(.778,13,[[(68,235),(108,178),(160,150),(182,160),(184,215),(160,290),(118,365)],[(118,365),(160,322),(196,308),(210,342),(198,425),(165,510),(124,563)],[(122,190),(113,300),(109,420),(106,552)],
  [(260,606),(278,440),(298,300),(318,153)],[(318,153),(342,280),(358,430),(368,570)],[(246,426),(298,388),(346,370)],[(487,245),(493,172),(478,148),(455,182),(435,275),(427,400),(435,500),(462,546),(494,532),(518,485),(531,430)],
  [(577,140),(581,290),(583,420),(584,550)],[(665,92),(655,195),(630,300),(586,402)],[(590,404),(632,442),(677,497)]]),
 FACT=(2.593,21,[[(880,262),(885,390),(894,490),(904,580)],[(822,293),(890,272),(973,258)],[(862,417),(910,391),(976,369)],[(1020,576),(1036,465),(1055,350),(1078,236)],[(1078,236),(1104,330),(1129,430),(1152,537)],[(992,433),(1062,405),(1146,378)],
  [(1262,296),(1256,238),(1234,218),(1205,270),(1186,362),(1190,450),(1216,505),(1250,512),(1285,475),(1316,420)],[(1392,195),(1402,300),(1411,400),(1418,491)],[(1300,244),(1390,216),(1483,204)],[(1520,442),(1546,489)]]),
 GO=(1.167,18,[[(1920,186),(1918,146),(1904,133),(1870,172),(1835,262),(1812,380),(1808,480),(1820,540),(1842,553),(1880,500),(1920,400),(1946,290)],[(1862,348),(1900,316),(1946,284)],[(1946,290),(1938,400),(1940,500),(1945,573)],
  [(2026,160),(1994,212),(1972,295),(1968,390),(1988,458),(2015,472),(2050,440),(2080,370),(2095,290),(2085,222),(2060,186),(2030,186)]]))
def suave(P,n=14):
    P=np.array(P,float);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
    for i in range(1,len(Q)-2):
        for u in np.linspace(0,1,n,endpoint=False):a,b,c,d=Q[i-1:i+3];o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o+[P[-1]])
@lru_cache(None)
def mao(t,esc=1.,p=70):
    """um traço por camada, pra poder escrever um atrás do outro; esc=1 é o tamanho da referência em 1080"""
    e,g,L=MAO[t];q=esc/e;Z=np.vstack([np.array(l,float) for l in L]);o0=Z.min(0);W,H=((Z.max(0)-o0)*q+2*p).astype(int);o=[]
    for l in L:
        z=np.zeros((H*2,W*2),np.uint8);c=(suave(l)-o0)*q+p;n=len(c)
        for i,(a,b) in enumerate(zip(c,c[1:])):f=lambda v:(int(v[0]*32),int(v[1]*32));cv2.line(z,f(a),f(b),255,max(1,round(g*q*2*(.80+.32*np.sin(np.pi*(i/n)**.8)))),cv2.LINE_AA,4)
        o.append(cv2.resize(z,(W,H),interpolation=3))
    return o
@lru_cache(None)
def bloco(txt,h=230,prof=70):
    """letreiro em 3D: frente clara, lateral e topo com sombra, visto um pouco de cima"""
    a,_=linha('impact',txt,h,1.05,0,120);H,W=a.shape;o=np.zeros((H,W,4),f32);cx=W/2
    for k in range(prof,-1,-1):
        s=1-.0017*k;m=cv2.warpAffine(a,f32([[s,0,cx*(1-s)-k*.42],[0,s,(H/2)*(1-s)-k*.20]]),(W,H)).astype(f32)[...,None]/255
        if k:c=f32([112,109,106])*(.42+.55*(1-k/prof))
        else:
            r=cv2.GaussianBlur(np.random.default_rng(4).normal(0,1,(H,W)).astype(f32),(0,0),2)*14;c=(np.linspace(236,196,H)[:,None]+r)[...,None]*f32([1,.99,.975])
        o[...,:3]=o[...,:3]*(1-m)+c*m;o[...,3:]=np.maximum(o[...,3:],m*255)
    return o.clip(0,255).astype(np.uint8)
