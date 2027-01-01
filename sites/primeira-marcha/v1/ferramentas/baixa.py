import math,urllib.request,os,io,sys
from concurrent.futures import ThreadPoolExecutor as T
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
def t(lat,lon,z):
    n=2**z;return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def pega(u):
    for _ in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'curl/8'}),timeout=20).read()
        except Exception as e: err=e
    print('falha',u,err);return None
def mosaico(z,url,lat0,lon0,lat1,lon1):
    x0,y0=t(lat1,lon0,z);x1,y1=t(lat0,lon1,z)
    X=range(int(x0),int(x1)+1);Y=range(int(y0),int(y1)+1)
    W=Image.new('RGB',(256*len(X),256*len(Y)))
    L=[(x,y) for x in X for y in Y]
    with T(12) as p: R=list(p.map(lambda a:pega(url(z,*a)),L))
    for (x,y),b in zip(L,R):
        if b: W.paste(Image.open(io.BytesIO(b)).convert('RGB'),((x-X[0])*256,(y-Y[0])*256))
    return W,X[0],Y[0]
B=(-28.445,-49.60,-28.345,-49.47)
a,x,y=mosaico(13,lambda z,x,y:f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',*B)
A=np.asarray(a).astype(float);h=A[...,0]*256+A[...,1]+A[...,2]/256-32768
np.savez('dem.npz',h=h,x=x,y=y,z=13);print('dem',h.shape,h.min(),h.max())
s,x,y=mosaico(14,lambda z,x,y:f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg',*B)
s.save('sat.png');print('sat',s.size,x,y)
g=np.gradient(h);sh=np.clip(.5+(g[1]-g[0])*.03,0,1)
Image.fromarray((sh*255).astype('uint8')).save('sombra.png')
