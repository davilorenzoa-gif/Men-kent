# quando as tarjas pretas entram e saem: altura do preto em cima/embaixo por quadro, e as trocas de plano em volta
import cv2,sys,numpy as np
from multiprocessing import Pool
def faz(p):
    c=cv2.VideoCapture(p); fps=c.get(5); T=[];B=[];L=[];D=[];ant=None;H=[]
    while True:
        ok,f=c.read()
        if not ok: break
        h,w=f.shape[:2]; g=cv2.cvtColor(f,6); 
        col=[g[:,int(w*x)-3:int(w*x)+3].max(1)>22 for x in(.12,.3,.5,.7,.88)]
        t=[int(np.argmax(k)) if k.any() else h for k in col]; b=[int(np.argmax(k[::-1])) if k.any() else h for k in col]
        T.append([x/h for x in t]);B.append([x/h for x in b]); s=cv2.resize(g,(64,64)).astype('f4'); D.append(0 if ant is None else np.abs(s-ant).mean()); ant=s; L.append(s.mean())
    T,B,D,L=map(np.array,(T,B,D,L)); o=[f"== {p.split('/')[-1]} {w}x{h} {fps:.0f}q/s {len(T)/fps:.1f}s"]
    mt,mb=np.median(T,1),np.median(B,1); m=np.minimum(mt,mb); on=(m>.025)&(m<.45)
    k=max(1,int(fps*.05)); i=0
    while i<len(on):
        if on[i]:
            j=i
            while j+1<len(on) and on[j+1:j+1+k].any(): j+=1
            if (j-i)/fps>.12:
                cor=[q for q in range(max(1,i-int(fps)),min(len(D)-1,j+int(fps))) if D[q]>28 and D[q]>=D[q-1] and D[q]>=D[q+1]]
                cv=lambda q:' '.join(f'{m[max(0,min(len(m)-1,q+z))]*100:.0f}' for z in range(-8,13,2))
                inc=np.degrees(np.arctan2((T[i:j+1,4]-T[i:j+1,0])*h,.76*w)); o.append(f" {i/fps:5.2f}-{j/fps:5.2f} dur {(j-i)/fps:.2f} alt max {m[i:j+1].max()*100:.0f}% med {np.median(m[i:j+1])*100:.0f}% inclin med {np.median(inc):.1f} ({inc.min():.0f}..{inc.max():.0f}) | trocas {[round(q/fps,2) for q in cor]}\n     entra {cv(i)} | sai {cv(j)}")
            i=j+1
        else: i+=1
    return '\n'.join(o)
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap(faz,sys.argv[1:]): print(r)
