# masc.py : mascara das letras da referencia por quadro (1 = livre, 0 = letra)
import json,numpy as np,cv2,sys
sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/letras')
from base import G,glifo
S='/tmp/claude-0/s/511899159780/scratchpad/'
POS=json.load(open(S+'letras/pos.json'))
P2=json.load(open(S+'letras/pos2.json'))
def quads(q,mx=1.05,my=1.08):
    O=[]
    for n,g in G.items():
        r=P2[n]
        if not r['q0']<=q<=r['q1']: continue
        for ch,l in zip(g['txt'],r['P']):
            P=np.array(l[q-r['q0']]).reshape(2,3)
            if np.hypot(P[0,1],P[1,1])<3: continue
            w=glifo(g['fonte'],ch)[2]; hx,hy=w/2*mx+.10,.5*my+.08+(.3 if ch in 'ÃÓÉ' else 0)
            c=np.array([[-hx,-hy,1],[hx,-hy,1],[hx,hy,1],[-hx,hy,1]])@P.T; O.append(c)
    return O
def livre(q,n=1080,dil=9,legenda=True):
    m=np.ones((1080,1080),np.uint8)
    for c in quads(q): cv2.fillPoly(m,[np.round(c).astype(np.int32)],0)
    if legenda and 230<=q<=1075: m[1003:1066,380:715]=0
    if 1110<=q<=1285:
        import brasa; m[cv2.dilate((brasa.alfa(min(max(q,1124),1268),1080)>.05).astype(np.uint8),np.ones((21,21),np.uint8))>0]=0
    m=cv2.erode(m,np.ones((2*dil+1,2*dil+1),np.uint8)); return m if n==1080 else cv2.resize(m,(n,n),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    L=[]
    for q in (30,90,140,246,320,440,500,560,760,800,940,1000,1180,1240,1010):
        x=cv2.imread(S+f'rf/{q:05d}.jpg'); m=livre(q); x[m==0]=(x[m==0]*.45+np.array([0,0,140])).clip(0,255); x=cv2.resize(x[400:1080],(480,302),interpolation=3); cv2.putText(x,str(q),(5,20),0,.6,(0,255,255),1); L.append(x)
    cv2.imwrite(S+'med/masc.jpg',np.vstack([np.hstack(L[i:i+3]) for i in range(0,15,3)]))
