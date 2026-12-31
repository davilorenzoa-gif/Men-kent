import cv2,numpy as np,subprocess,sys,glob
from plano import *
cv2.setNumThreads(1)
LUT=np.clip(np.interp(np.arange(256),[0,4,10,20,30,60,100,130,160,190,215,235,255],[2,6.3,12.4,22.9,32.6,62.6,102.2,133,163.5,194,218.2,238.5,255]),0,255).astype(np.float32)
# opacidade medida: quadro -> (peso do plano, branco) / fusao -> peso do plano novo
CLARAO={59:.21,60:.54,61:.54,62:.80,63:.46,64:.46,317:.42,318:.74,319:.74,320:.615,321:.285,322:.285,837:.13,838:.13,839:.80,840:.87,841:.87,842:.20,1226:.32,1227:.65,1228:.65,1229:.69,1230:.35,1231:.35}
FUSAO={"A3":{104:.07,105:.15,106:.15,107:.32,108:.40,109:.40,110:.57,111:.65,112:.65,113:.82,114:.90,115:.90},
"B4":{491:.15,492:.15,493:.24,494:.41,495:.495,496:.495,497:.665,498:.75,499:.75,500:.91},"D1":{1007:.33,1008:.51,1009:.51,1010:.835}}
# plano por cima, so dentro do retangulo x0,x1,y0,y1
JAN=[(197,229,"A5",(592,721,180,402)),(360,406,"B2",(0,555,0,1080)),(584,619,"B5",(338,598,243,707)),(713,752,"C2",(0,1080,0,540)),(875,922,"C5",(0,1080,540,1080)),(1094,1139,"D3",(0,1080,264,816))]
BASE=[("A1",0),("A2",62),("A3",116),("A4",155),("A5",230),("A6",275),("B1",320),("B2",407),("B3",450),("B4",501),("B5",542),("B6",584),("C1",675),("C2",753),("C3",800),("C4",840),("C5",923),("C6",965),("D1",1011),("D2",1055),("D3",1140),("D4",1184),("D5",1229),("D6",1280)]
UN={}
def unicos(n):
    if n not in UN:
        s=C[n][3]; L=[]; ant=None
        for k in range(s,s+400):
            I=cv2.imread(f"fp/F{k:05d}.jpg")
            if I is None: break
            g=cv2.resize(I[138:942],(320,134),interpolation=3)
            if ant is None or cv2.absdiff(g,ant).mean()>.35: L.append(k); ant=g
        UN[n]=L
    return UN[n]
def plano(n,q):
    a,b,f,s,_,_=C[n]; assert a<=q<=b,(n,q)
    if f=="P": I=cv2.imread(f"fp/P{s+q-a:05d}.jpg")
    else: L=unicos(n); I=cv2.imread(f"fp/F{L[int((q-a)*24/60)]:05d}.jpg")[139:942]
    I=cv2.resize(I,(SX,1088),interpolation=cv2.INTER_CUBIC)[4:1084,-tx(n):1080-tx(n)]
    return LUT[I]
def quadro(q):
    if q>=1442: return np.zeros((1080,1080,3),np.uint8)
    n=[m for m,i in BASE if i<=q][-1]; I=plano(n,q)
    for m,t in FUSAO.items():
        if q in t: I=I*(1-t[q])+plano(m,q)*t[q]
    for a,b,m,(x0,x1,y0,y1) in JAN:
        if a<=q<=b: I[y0:y1,x0:x1]=plano(m,q)[y0:y1,x0:x1]
    w=CLARAO.get(q,0); I=I*(1-w)+255*w
    return np.clip(I+.5,0,255).astype(np.uint8)
if __name__=="__main__":
    a,b,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
    p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s","1080x1080","-r","60","-i","-","-vf","scale=out_color_matrix=bt709:out_range=tv,format=yuv420p","-c:v","libx264","-preset","medium","-crf","15","-threads","1","-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-x264-params","keyint=60",out],stdin=subprocess.PIPE)
    for q in range(a,b+1): p.stdin.write(quadro(q).tobytes())
    p.stdin.close(); assert p.wait()==0
