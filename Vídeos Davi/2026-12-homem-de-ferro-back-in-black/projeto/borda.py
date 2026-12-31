import cv2,numpy as np
from multiprocessing import Pool
W={10:([0,323,1336,1080],33),21:([268,170,1652,910],33),96:([0,0,1251,725],120),109:([275,150,1646,931],120),172:([0,354,1338,1080],196),182:([576,0,1920,774],196),412:([119,223,1272,858],445),427:([814,66,1920,694],445),481:([802,0,1920,662],513),498:([0,399,1168,1080],513),798:([0,0,875,518],815),1035:([0,0,960,567],1058),1044:([898,514,1920,1080],1058),1097:([0,344,1234,1080],1123),1114:([638,0,1920,716],1123)}
def job(e):
    (x0,y0,x1,y1),E=W[e]; o=[]
    for q in range(e,E):
        im=cv2.imread(f"rp/{q:04d}.jpg").astype(np.float32); r=[]
        ix0,ix1,iy0,iy1=x0+70,x1-70,y0+70,y1-70
        gx=np.abs(np.diff(im[iy0:iy1],axis=1)).sum(2); gx=np.minimum(gx,60).mean(0); gy=np.abs(np.diff(im[:,ix0:ix1],axis=0)).sum(2); gy=np.minimum(gy,60).mean(1)
        for g,p,lim in((gx,x0,1920),(gy,y0,1080),(gx,x1,1920),(gy,y1,1080)):
            if p<=0 or p>=lim: r.append('-');continue
            a,b=max(0,p-60),min(lim-1,p+60); k=int(np.argmax(g[a:b]))+a+1; r.append(f"{k}")
        o.append(f"{q-e}:"+','.join(r))
    return f"{e} "+' '.join(o)
with Pool(4) as p: print('\n'.join(p.map(job,list(W),chunksize=1)))
