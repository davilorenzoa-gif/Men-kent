import cv2,numpy as np,sys
from multiprocessing import Pool
import edit
fs=[int(x) for x in sys.argv[2:]]
def j(f): 
    a=cv2.resize(cv2.imread(f"rp/{f:04d}.jpg"),(800,450),interpolation=3);b=cv2.resize(edit.quadro(f),(800,450),interpolation=3);cv2.putText(a,str(f),(5,20),0,.6,(0,255,0),2);return np.hstack([a,b])
if __name__=="__main__":
    with Pool(4) as p: cv2.imwrite(sys.argv[1],np.vstack(p.map(j,fs)))
