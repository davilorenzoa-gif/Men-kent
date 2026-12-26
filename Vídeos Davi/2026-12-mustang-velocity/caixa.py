import cv2,glob,json,numpy as np,os
D={}
for i in range(1,22):
    L=sorted(glob.glob(f'k/k/{i:02}_*.png'));C=[]
    for p in L:
        m=cv2.imread(p,0)[::8,::8]>110;n,lb,st,_=cv2.connectedComponentsWithStats(m.astype(np.uint8))
        if n<2:continue
        x,y,w,h,_=st[1+st[1:,4].argmax()];C.append((int(p[-6:-4]),(x+w/2)*8,(y+h/2)*8,w*8,h*8))
    C=np.array(C);j=C[:,0]
    P=[np.polyfit(j,C[:,k],1).tolist() if len(j)>5 else [0,C[:,k].mean()] for k in range(1,5)]
    D[i]=dict(P=P,n=len(glob.glob(f'k/s/{i:02}_*.png')));print(i,D[i]['n'],len(j),[round(np.polyval(p,D[i]['n']/2)) for p in P],[round(p[0]*D[i]['n']) for p in P])
json.dump(D,open('k/caixa.json','w'))
