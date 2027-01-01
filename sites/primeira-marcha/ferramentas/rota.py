import json,math,numpy as np
from scipy.ndimage import map_coordinates,gaussian_filter1d
W={w['id']:np.array([[g['lat'],g['lon']] for g in w['geometry']]) for w in json.load(open('o4.json'))['elements']}
main=[i for i in (62229109,727758955,727758956,706539547,998927118,998927115,998927119,418390366,418390368,418390365)]
# encadeia do pe (leste) ao mirante
r=W[62229109][::-1]; 
for i in main[1:]:
    w=W[i]; 
    if np.hypot(*(w[-1]-r[-1]))<np.hypot(*(w[0]-r[-1])): w=w[::-1]
    print(i,'salto graus',np.hypot(*(w[0]-r[-1])).round(6)); r=np.vstack([r,w[1:]])
LA0,LO0=-28.3965,-49.5385
kx=111320*math.cos(math.radians(LA0));kz=110800
d=np.load('dem.npz');h=d['h'];n=2**13
def alt(lat,lon):
    x=(lon+180)/360*n-d['x'];y=(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)/2*n-d['y']
    return map_coordinates(h,[y*256-.5,x*256-.5],order=1)
P=np.c_[(r[:,1]-LO0)*kx,-(r[:,0]-LA0)*kz]   # x leste, z sul
s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
a=alt(r[:,0],r[:,1]);print('comprimento',s[-1],'alt',a[0],a[-1],a.max())
c=[(w,s[np.argmin(np.abs(r-W[w][0]).sum(1))]) for w in main];print(c)
np.savez('rota.npz',P=P,s=s,a=a)
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
f,(A,B)=plt.subplots(1,2,figsize=(18,9))
from PIL import Image
sat=np.asarray(Image.open('sat.png'));N=2**14
ext=[((5934)/N*360-180-LO0)*kx,((5934+sat.shape[1]/256)/N*360-180-LO0)*kx]
lat=lambda y:math.degrees(math.atan(math.sinh(math.pi*(1-2*y/N))))
A.imshow(sat,extent=[*ext,-(lat(9538+sat.shape[0]/256)-LA0)*kz,-(lat(9538)-LA0)*kz]);A.plot(P[:,0],P[:,1],'y',lw=1);A.set_xlim(-2200,2500);A.set_ylim(1800,-1800)
B.plot(s,a);
f.savefig('rota.png',dpi=70)
