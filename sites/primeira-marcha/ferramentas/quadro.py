# render EXR -> WebP com alfa no espaço da tela (sem a foto assada, pra poder deslizar entre um quadro e outro)
import numpy as np,cv2,sys,json
from PIL import Image
src=open('cola.py').read().split("K=json.load")[0];exec(src)
def camada(exr_,K,morro=None,cx=None):
    r=np.maximum(exr(exr_),0);d=K.get('desfoque',.45);r=cv2.GaussianBlur(r,(0,0),d);A=np.clip(r[...,3:],0,1);C=r[...,:3]
    C=C*(C/(C+.06)*1.06);C=np.where(C<.6,C,.6+.4*(1-np.exp(-(C-.6)/.4)))
    lum=C.max(2,keepdims=True);carro=np.clip((C.sum(2,keepdims=True))*60,0,1)  # 0 = só sombra
    As=1-(1-A)**K.get('fundo',1);so=np.array(K.get('somb'));S=1-srgb(np.clip(1-As*(1-so.mean()),0,1)) # quanto a sombra escurece na tela
    a=A*carro+S*(1-carro);cor=srgb(np.clip(C/np.maximum(A,.02),0,1));g=cv2.GaussianBlur(np.random.default_rng(3).normal(size=cor.shape).astype('f'),(0,0),.8)*.016
    cor=(cor+g)*carro+np.array(K.get('corsomb',[.02,.03,.05]))*(1-carro)
    if K.get('nevoa'):cor=cor*(1-K['nevoa']*carro)+np.array(K['cor_nevoa'])*K['nevoa']*carro
    if morro is not None:a=a*morro[cx[1]:cx[3],cx[0]:cx[2],None]
    return Image.fromarray((np.clip(np.concatenate([cor,a],2),0,1)*255+.5).astype('u1'),'RGBA')
