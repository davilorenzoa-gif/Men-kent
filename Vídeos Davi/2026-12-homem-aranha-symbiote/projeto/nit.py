import cv2,numpy as np
from plano import P
def S(p):
    c=cv2.VideoCapture(p); r=[];m=[]
    while True:
        ok,a=c.read()
        if not ok: return np.array(r),np.array(m)
        g=cv2.resize(cv2.cvtColor(a,6),(540,540),interpolation=3); m.append(g.mean()); r.append(cv2.Laplacian(g,cv2.CV_32F).std()/(g.std()+3))
if __name__=="__main__":
    a,ma=S("aranha.mp4"); b,mb=S("o.mp4")
    print("brilho ref 604-640",[(i,int(mb[i])) for i in range(604,641)])
    for k in P:
        if k[0]=="B" and k!="B1":
            q=P[k][0]; f=lambda s:" ".join(f"{x:.2f}" for x in s[q-9:q+14]); print(k,q,"\n ref",f(b),"\n meu",f(a))
