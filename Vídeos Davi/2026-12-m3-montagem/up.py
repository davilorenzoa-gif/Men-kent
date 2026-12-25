import cv2,numpy as np
A=dict(tres=(0,840,1080,1360),frente=(0,780,1080,1340),perto=(0,440,1080,1560),lant=(300,560,1080,1500),tras3=(0,820,1080,1400),tras=(150,760,1000,1360))
for n,(x0,y0,x1,y1) in A.items():
    b=cv2.resize(cv2.imread(f'ui/{n}.png'),(2160,3840),interpolation=cv2.INTER_CUBIC).astype(np.float32);e=cv2.imread(f'q_out/{n}/0001.jpg');X0,Y0,X1,Y1=[2*k for k in(x0,y0,x1,y1)];e=cv2.resize(e,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA).astype(np.float32);o=b[Y0:Y1,X0:X1]
    e=e+cv2.GaussianBlur(o-e,(0,0),24)                       # cor igual à original
    m=np.zeros((3840,2160),np.float32);m[Y0+30:Y1-30,(X0+30 if x0 else 0):(X1-30 if x1<1080 else 2160)]=1;m=cv2.GaussianBlur(m,(0,0),12)[Y0:Y1,X0:X1,None]
    if n in('tres','frente','tras','tras3'):
        k=cv2.imread(f'pm/{n}.png',0)
        if n=='tras':cv2.fillPoly(k,[np.int32([(215,1150),(905,1150),(890,1268),(230,1268)])],255)
        k=cv2.resize(cv2.dilate((k>90).astype(np.uint8)*255,np.ones((9,9))),(2160,3840)).astype(np.float32)/255;m=m*cv2.GaussianBlur(k,(0,0),5)[Y0:Y1,X0:X1,None]
    b[Y0:Y1,X0:X1]=o*(1-m)+e*m;cv2.imwrite(f'up/{n}.jpg',b,[1,95])
# rua da frente continuada pra esquerda, pelas linhas de fuga (620,592)
i=cv2.imread('up/frente.jpg');Y,X=np.mgrid[0:3840,0:3000].astype(np.float32);X=X/2-420;Y=Y/2;d=np.maximum(-X,0);sx=np.minimum(.75*d,170-.0*d);s=(620-sx)/(620+d);mx=np.where(X<0,620+(X-620)*s,X);my=np.where((X<0)&(Y>592),592+(Y-592)*s,Y);mx=np.where((X<0)&(Y<=592),d*.9,mx)
o=cv2.remap(i,(mx*2).astype(np.float32),(my*2).astype(np.float32),cv2.INTER_LINEAR);cv2.imwrite('up/frenteL.jpg',o,[1,95])
