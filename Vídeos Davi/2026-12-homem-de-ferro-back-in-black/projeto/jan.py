import cv2,numpy as np
from multiprocessing import Pool
ev=[10,21,33,71,96,109,120,154,172,182,196,251,313,363,412,427,445,481,498,513,626,718,798,815,897,943,981,1035,1044,1058,1084,1097,1114,1123,1194,1259]
def job(e):
    o=[]
    prev=cv2.imread(f"rp/{e-1:04d}.jpg").min(2)
    for q in range(e-1,e+3):
        m=cv2.imread(f"rp/{q:04d}.jpg").min(2); w=(m>248).astype(np.uint8); fr=w.mean()
        s=''
        r=w.mean(1)>.25; c=w.mean(0)>.25
        if r.any() and c.any(): ys=np.where(r)[0];xs=np.where(c)[0]; s=f"[{xs[0]},{ys[0]},{xs[-1]+1},{ys[-1]+1}]"
        o.append(f"{q}:{fr:.2f}{s}")
    return f"{e} "+' '.join(o)
with Pool(4) as p: print('\n'.join(p.map(job,ev)))
