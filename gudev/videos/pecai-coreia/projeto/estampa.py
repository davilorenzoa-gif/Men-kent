# foto real do copo (ampliada 4x) -> estampa planificada. A foto só mostra a frente (-70 a 66 graus):
# a arte se repete na parte de trás e o vão de 44 graus entre as duas é folhagem (suposição, a foto não mostra)
import cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
COPO=dict( # bordas medidas na foto: esquerda e direita (em cima, embaixo); linha de cima e de baixo: meio e quanto cada lado curva
 p=dict(H=990, xe=(90,308), xd=(1733,1600), y0=(132,-6,6),   y1=(1206,78,132)),
 m=dict(H=1360,xe=(86,275), xd=(1764,1566), y0=(106,62,88),  y1=(1668,100,86)),
 g=dict(H=1630,xe=(62,125), xd=(1700,1455), y0=(104,140,140),y1=(2085,165,130)))
W=4096; E,D=-70.,66.
def faz(k):
    c=COPO[k]; a=cv2.imread(f'foto-copo-{k}.jpg').astype(np.float32); H=c['H']; v=(np.arange(H)+.5)/H
    def tira(gr):
        U,V=np.meshgrid(np.radians(gr),v); s=np.sin(U); q=1-np.cos(U)
        xe=c['xe'][0]+(c['xe'][1]-c['xe'][0])*V; xd=c['xd'][0]+(c['xd'][1]-c['xd'][0])*V
        y0=c['y0'][0]+q*np.where(U<0,c['y0'][1],c['y0'][2]); y1=c['y1'][0]-q*np.where(U<0,c['y1'][1],c['y1'][2])
        t=cv2.remap(a,((xe+xd)/2+(xd-xe)/2*s).astype(np.float32),(y0+(y1-y0)*V).astype(np.float32),cv2.INTER_CUBIC)
        # tira o reflexo da foto (faixa clara em pé, perto do meio)
        F=np.array_split(np.arange(H),5); piso=np.stack([np.percentile(t[f],12,axis=0) for f in F]).astype(np.float32)
        piso=np.stack([cv2.GaussianBlur(piso[...,i],(0,0),14,sigmaY=.5) for i in range(3)],2); base=np.median(piso,axis=1,keepdims=True)
        z=np.clip((34-np.abs(gr))/8,0,1)[None,:,None]; return t-cv2.resize((np.clip(piso-base,0,80)*z).astype(np.float32),(len(gr),H),interpolation=cv2.INTER_LINEAR)
    N=W//2; g=(np.arange(N)+.5)/N*180-90; g=(g-E)%180+E             # meia volta: -70..110
    m1=np.minimum(g,74); m2=E+(110-g)*.52                            # vão: folhagem da esquerda esticada até encontrar a frente
    w=np.clip((g-D)/5,0,1); w=(w*w*(3-2*w))[None,:,None]; t=tira(m1)*(1-w)+tira(np.clip(m2,E,D))*w
    t=np.clip((t-8)*1.04,0,255).astype(np.uint8); t=np.roll(np.hstack([t,t]),W//4,axis=1); cv2.imwrite(f'tx_copo_{k}.jpg',t,[1,94]); return t
if __name__=='__main__':
    with ThreadPoolExecutor(3) as ex: r=list(ex.map(faz,'pmg'))
    cv2.imwrite('ver.png',cv2.resize(np.vstack(r),None,fx=.4,fy=.4,interpolation=cv2.INTER_AREA))
