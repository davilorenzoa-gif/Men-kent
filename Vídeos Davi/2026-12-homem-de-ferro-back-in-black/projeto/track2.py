import cv2,numpy as np,json,glifos as GL
from multiprocessing import Pool
J=json.load(open("pl/placas.json")); 
# janela de tempo em que cada palavra pode estar visivel sem janela por cima, eixo
W={"BACK":(34,70,'x'),"IN":(40,70,'x'),"BLACK":(72,119,'y'),"I":(121,153,'x'),"HIT":(130,153,'y'),"THE1":(138,153,'x'),"IVE":(197,250,'y'),"BEEN":(205,250,'y'),"TOO":(214,250,'x'),"LONG":(222,250,'y'),
"IM1":(252,312,'y'),"GLAD":(258,312,'y'),"TO":(268,312,'x'),"BE":(280,312,'y'),"LETTIN":(364,426,'x'),"LOOSE":(384,426,'x'),"FROM":(446,497,'x'),"THE2":(452,497,'x'),"NOOSE":(462,497,'y'),
"IM2":(627,717,'y'),"JUST":(640,717,'y'),"LOOKIN":(652,717,'x'),"AT":(668,717,'x'),"THE3":(680,717,'y'),"SKY":(690,717,'y'),"CAUSE1":(719,797,'y'),"ITS":(724,797,'y'),"GETTING":(740,814,'x'),"ME":(752,814,'x'),"HIGH":(760,814,'y'),
"FORGET":(822,896,'y'),"THE4":(832,896,'y'),"HEARSE":(846,896,'x'),"CAUSE2":(860,896,'y'),"ILL":(870,896,'xy'),"I2":(944,980,'xy'),"GOT":(944,980,'xy'),
"ABUSIN":(1124,1193,'y'),"ONE":(1156,1193,'y'),"EVERY":(1146,1193,'x'),"OF":(1168,1193,'xy'),"THEM":(1172,1193,'xy'),"AND":(1195,1258,'y'),"RUNNING":(1204,1258,'x'),"WILD":(1216,1258,'x'),
"YES":(325,362,'x'),"YESIM":(338,362,'x'),"T1":(514,545,'x'),"T2":(536,562,'x'),"T3":(556,625,'x')}
Tl=[("T",519,564),("H",570,639),("A",647,716),("T",720,779),("'",783,822),("S",832,899),("K",947,1015),("E",1024,1068),("P",1077,1142),("T",1150,1206),("M",1251,1357),("E",1366,1412)]
Tl[0]=("T",510,564)
Yl=[("Y",753,820),("E",826,870),("S",874,939),("I",986,1014),("'",1021,1058),("M",1068,1172)]
def mask(n):
    if n in("YES","YESIM"): return GL.palavra(Yl[:3] if n=="YES" else Yl,452,626,r=.5)
    if n in("T1","T2","T3"): return GL.palavra(Tl[:{"T1":6,"T2":10,"T3":12}[n]],452,628,r=.5)
    a=cv2.imread(f"pl/{n}.png",0)
    if n in("IVE","I2"): return a/255.
    b=cv2.imread(f"pl2/{n}.png",0); 
    return np.minimum(b,cv2.dilate(a,np.ones((5,5),np.uint8)))/255.
def cor(n): return J[n]['c'] if n in J else 'w'
def gr(z): return np.arctan(cv2.Sobel(z,cv2.CV_32F,1,0,ksize=3)*.02)+1j*np.arctan(cv2.Sobel(z,cv2.CV_32F,0,1,ksize=3)*.02)
def job(a):
    n,f=a; m=cv2.resize(np.load(f"pl3/{n}.npy"),(960,540),interpolation=3).astype(np.float32); c=cor(n)
    ys,xs=np.where(m>90); x0,x1,y0,y1=max(0,xs.min()-4),xs.max()+5,max(0,ys.min()-4),ys.max()+5
    t=gr(m*(1 if c!='k' else -1))[y0:y1,x0:x1]
    im=cv2.imread(f"rp/{f:04d}.jpg").astype(np.float32); z=cv2.resize((im.min(2) if c=='w' else im[...,2]-np.maximum(im[...,1],im[...,0]) if c=='r' else im.max(2)),(960,540),interpolation=3)
    ax=W[n][2]; PX,PY={'x':(330,24),'y':(30,290),'xy':(260,220)}[ax]
    G=np.pad(gr(z),((PY,PY),(PX,PX)))[y0:y1+2*PY,x0:x1+2*PX]
    r=cv2.matchTemplate(G.real.astype(np.float32),t.real.astype(np.float32),cv2.TM_CCORR)+cv2.matchTemplate(G.imag.astype(np.float32),t.imag.astype(np.float32),cv2.TM_CCORR)
    r/=(np.abs(t)**2).sum(); _,s,_,(mx,my)=cv2.minMaxLoc(r)
    s2=lambda a,b,c:0 if abs(a-2*b+c)<1e-9 else .5*(a-c)/(a-2*b+c)
    dx=s2(r[my,mx-1],s,r[my,mx+1]) if 0<mx<r.shape[1]-1 else 0; dy=s2(r[my-1,mx],s,r[my+1,mx]) if 0<my<r.shape[0]-1 else 0
    return n,f,round(float(mx+dx-PX)*2,1),round(float(my+dy-PY)*2,1),round(float(s),2)
if __name__=="__main__":
    import os;os.makedirs("pl3",exist_ok=True)
    for n in W: np.save(f"pl3/{n}.npy",(mask(n)*255).clip(0,255).astype(np.uint8))
    with Pool(4) as p:R=p.map(job,[(n,f) for n,(a,b,_) in W.items() for f in range(a,b+1)],chunksize=6)
    o={n:[r[1:] for r in R if r[0]==n] for n in W}; json.dump(o,open("track2.json","w"))
    for n in o: print(n,' '.join(f"{f}:{x:.0f},{y:.0f}({int(s*100)})" for f,x,y,s in o[n][:32]))
