import cv2,numpy as np,sys
F=np.load("../orig270.npy",mmap_mode="r");L=[int(q) for q in sys.argv[2].split(",")];o=[]
for q in L:
    a=cv2.resize(cv2.imread(f"pv/{q:04d}.jpg"),(270,270),interpolation=3);o.append(np.vstack([np.array(F[q]),a]));cv2.putText(o[-1],str(q),(3,14),0,.5,(0,255,0),1)
o+=[o[0]*0]*(-len(o)%7);cv2.imwrite(sys.argv[1],np.vstack([np.hstack(o[k:k+7]) for k in range(0,len(o),7)]),[1,90])
