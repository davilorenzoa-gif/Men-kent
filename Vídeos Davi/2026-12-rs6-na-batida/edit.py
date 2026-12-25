#!/usr/bin/env python3
"""Audi RS6 na batida, simples. 60 qps. SAIDA=pasta python3 edit.py A B PASSO"""
import cv2,os,sys,numpy as np
from functools import lru_cache
cv2.setNumThreads(1)
W,H,FPS=1080,1920,60; T0,DT=.3205,.59565                 # 1o bumbo e intervalo, medidos na musica
K=lambda k:int(round((T0+DT*k)*FPS)); N=870; FIM=K(23)
# batida inicial, quadros do video, quanto do tempo do plano e "rapido-lento-rapido", transicao de SAIDA
PL=[(None,1060,1200,.0,'corte'),(2,2,114,.55,'zoom'),(4,212,374,.8,'zoom'),(6,194,207,0,'corte'),(7,167,193,.2,'zoom'),
    (8,640,826,.8,'zoom'),(10,420,534,.75,'zoom'),(12,618,633,0,'corte'),(13,593,617,.2,'corte'),(14,379,405,.2,'corte'),(15,540,590,.4,'zoom'),
    (16,860,938,.75,'zoom'),(18,118,165,.4,'zoom'),(19,1018,1044,.2,'zoom'),(20,1480,1700,.6,'fim')]
INI=[0 if p[0] is None else K(p[0]) for p in PL]+[FIM]
ENTRA,SAI,AMP=16,9,.10                                    # quadros de entrada, de saida e tamanho do zoom

@lru_cache(6)
def q(n):return cv2.imread(f'a/{n:05d}.jpg')
def fonte(x):
    a=int(x);u=x-a
    if u<.06:return q(a)
    if u>.94:return q(a+1)
    A,B=q(a),q(a+1);g=[cv2.cvtColor(cv2.resize(i,(540,960),interpolation=3),6) for i in(A,B)]
    f=cv2.resize(cv2.DISOpticalFlow_create(1).calc(g[0],g[1],None),(W,H))*2
    Y,X=np.mgrid[0:H,0:W].astype(np.float32)
    p=cv2.remap(A,X-f[...,0]*np.float32(u),Y-f[...,1]*np.float32(u),1,borderMode=1);r=cv2.remap(B,X+f[...,0]*np.float32(1-u),Y+f[...,1]*np.float32(1-u),1,borderMode=1)
    return cv2.addWeighted(p,1-u,r,u,0)
def plano(t):
    i=0
    while i+1<len(PL) and t>=INI[i+1]:i+=1
    return i
def escala(t,i):
    """zoom continuo atraves do corte: sai acelerando, entra na mesma direcao e freia"""
    a,b=INI[i],INI[i+1];ant=PL[i-1][4] if i else 'corte';s=1.0
    if ant=='zoom':s+=AMP*.6*(1-(1-np.clip((t-a)/ENTRA,0,1))**3)-AMP*.6
    elif i:s+=.022*((1-np.clip((t-a)/12,0,1))**3)
    if PL[i][4]=='zoom':s+=AMP*np.clip((t-(b-SAI))/SAI,0,1)**2.4
    return 1+AMP*.6+s-1 if ant=='zoom' else s
def render(t):
    if t>=FIM:return np.zeros((H,W,3),np.uint8)
    i=plano(t);_,a,b,m,_=PL[i];u=(t-INI[i])/(INI[i+1]-INI[i]);x=a+(b-a)*((1-m)*u+m*(4*(u-.5)**3+.5))
    im=fonte(float(x)).astype(np.float32)
    s0,s1=escala(max(t-.5,INI[i]),i),escala(min(t+.5,INI[i+1]-1e-3),i);n=1 if abs(s1-s0)<.0012 else 7;o=0
    for k in range(n):
        s=s0+(s1-s0)*((k+.5)/n);M=np.float32([[s,0,(1-s)*540],[0,s,(1-s)*1060]]);o=o+cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)/n
    f=np.clip(o/255,0,1);f=f+.10*(f*f*(3-2*f)-f);l=f.mean(2,keepdims=True);f=l+(f-l)*1.08
    if t<K(0):f=f*.0
    elif i==0:f=f*(.25+.75*(1-(1-np.clip((t-K(0))/30,0,1))**2))
    return (np.clip(f,0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    o=os.environ.get('SAIDA','out');os.makedirs(o,exist_ok=True);a,b,p=map(int,sys.argv[1:4]);s=int(os.environ.get('SUB',1))
    for t in range(a,b,p):
        f=render(t);cv2.imwrite(f'{o}/{t:05d}.'+('jpg' if s>1 else 'png'),cv2.resize(f,None,fx=1/s,fy=1/s,interpolation=3) if s>1 else f,[] if s>1 else [16,1])
