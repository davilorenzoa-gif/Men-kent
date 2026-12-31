"""Compara o edit pronto com o original quadro a quadro: brancos, retangulos das janelas, letras, congelados."""
import cv2,numpy as np,json,sys
cap=cv2.VideoCapture(sys.argv[1]); P=json.load(open("caminhos.json")); import edit
br=[];n=0;pre=None;cong=[];erro=[]
R=lambda q:cv2.imread(f"rp/{q:04d}.jpg")
alvo=[33,71,120,154,196,251,313,363,445,513,626,718,815,897,943,981,1058,1084,1123,1194,1259]
passos={w:[p[0],(p[0]+3),(p[0]+p[1])//2,p[1]] for w,p in P.items()}
res={}
while 1:
    ok,f=cap.read()
    if not ok: break
    n+=1
    if f[::20,::20].min()>245: br.append(n)
    if pre is not None and n<1259 and np.abs(f[::8,::8].astype(int)-pre).mean()<.15: cong.append(n)
    pre=f[::8,::8].astype(int)
    for cn,ev,rb,r,fim in edit.J:
        if n==ev:
            o=R(n); x0,y0,x1,y1=rb; a=(f[y0+6:y1-6,x0+6:x1-6].min(2)>240).mean(); b=(o[y0+6:y1-6,x0+6:x1-6].min(2)>240).mean(); erro.append((cn,ev,round(a,2),round(b,2)))
print("quadros",n,"brancos iguais:",br==alvo,sorted(set(br)^set(alvo)));print("congelados",cong);print("janelas (nosso, original)",erro)
