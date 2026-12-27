import sys;sys.path.insert(0,'k')
import filme,cv2,numpy as np
from multiprocessing import Pool
if __name__=='__main__':
    F=[int(float(t)*60) for t in sys.argv[2:]]
    with Pool(4) as p:o=p.map(filme.quadro,F,1)
    cv2.imwrite(sys.argv[1],np.hstack([cv2.resize(x,(540,960),interpolation=3) for x in o]),[1,92])
