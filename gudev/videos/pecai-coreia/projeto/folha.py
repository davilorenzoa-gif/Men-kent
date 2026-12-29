import cv2,numpy as np,sys,glob
F=sys.argv[2:] ; I=[cv2.resize(cv2.imread(f),(360,640)) for f in F]; n=min(4,len(I)); 
while len(I)%n: I.append(I[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(I[i:i+n]) for i in range(0,len(I),n)]))
