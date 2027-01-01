import cv2,numpy as np,onnxruntime as ort,sys
s=ort.InferenceSession('lama.onnx',providers=['CPUExecutionProvider']);N=[i.name for i in s.get_inputs()]
def tira(a,pol,cx):   # pol: polígonos; cx: recorte quadrado de contexto (x0,y0,lado)
    x0,y0,L=cx;m=np.zeros(a.shape[:2],'u1')
    for p in pol:cv2.fillPoly(m,[np.array(p)],255)
    m=cv2.dilate(m,np.ones((9,9),'u1'));c=a[y0:y0+L,x0:x0+L];mc=m[y0:y0+L,x0:x0+L];h,w=c.shape[:2]
    i=cv2.resize(c,(512,512),interpolation=cv2.INTER_AREA)[...,::-1].transpose(2,0,1)[None].astype('f')/255;k=(cv2.resize(mc,(512,512))>20)[None,None].astype('f')
    o=s.run(None,{N[0]:i,N[1]:k})[0][0].transpose(1,2,0)[...,::-1];o=o*(255 if o.max()<2 else 1);o=cv2.resize(np.clip(o,0,255).astype('f'),(w,h),interpolation=cv2.INTER_CUBIC)
    o=o+cv2.GaussianBlur(np.random.default_rng(1).normal(size=o.shape).astype('f'),(0,0),.7)*(7 if L>600 else 4)
    g=cv2.GaussianBlur(mc.astype('f')/255,(0,0),2.5)[...,None];a[y0:y0+h,x0:x0+w]=np.clip(c*(1-g)+o*g,0,255).astype('u1');return a
R=lambda x0,y0,x1,y1:[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
a=cv2.imread('l25.png')
a=tira(a,[R(745,655,800,725),R(870,655,932,742)],(600,480,420));a=tira(a,[R(1000,665,1090,755)],(840,520,400))
a=tira(a,[R(1175,680,1330,802)],(1020,520,460));a=tira(a,[R(1365,665,1665,895)],(1180,480,620));a=tira(a,[R(1900,905,1919,950)],(1640,780,280))
cv2.imwrite('p25.png',a)
b=cv2.imread('g17.jpg')
b=tira(b,[R(1492,345,1625,500)],(1340,250,400));b=tira(b,[[[1790,770],[1790,640],[1870,570],[1919,560],[1919,780]]],(1520,420,400));b=tira(b,[[[625,845],[815,735],[835,830],[650,935]]],(460,600,460))
cv2.imwrite('p17.png',b)
