# telas dos sites a 2x, com o toque desenhado -> img/seq/<nome>/0001.jpg
import cv2,json,os,numpy as np
for n in('katraka','andrade','pecai'):
    d=f'img/telas/{n}/';m=json.load(open(d+'meta.json'));os.makedirs(f'img/seq/{n}',exist_ok=True)
    for i in range(48):
        k=min(m['n']-1,int(i*2.0));im=cv2.imread(d+f'{k:03d}.jpg');H,W=im.shape[:2];pd=int(H*.052);im[:8]=im[8] if n!='pecai' else im[8];im=cv2.copyMakeBorder(cv2.resize(im,(W,H-pd),interpolation=cv2.INTER_AREA),pd,0,0,0,cv2.BORDER_REPLICATE);im[:pd+16]=(np.median(im[pd+22:pd+30],axis=(0,1)) if n=='pecai' else im[:pd+16]);t=m['t0']+k/24
        for q in m['taps']:
            x=t-q['t']
            if -.14<x<.5:
                c=(int(q['x']*W),int(q['y']*(H-pd))+pd);o=im.copy();r=int(W*(.055+.10*max(0,x)*2));cv2.circle(o,c,r,(255,255,255),-1 if x<.05 else 6,cv2.LINE_AA);cv2.circle(o,c,r+3,(30,30,30),2,cv2.LINE_AA);a=.75*(1-max(0,x)/.5);im=cv2.addWeighted(o,a,im,1-a,0)
        cv2.imwrite(f'img/seq/{n}/{i+1:04d}.jpg',im,[1,90])
