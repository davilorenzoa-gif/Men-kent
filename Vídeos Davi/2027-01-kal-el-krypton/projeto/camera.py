# sentido da camera dos dois lados de cada corte (velocidade por quadro); "volta" = inverte o sentido
import sys; sys.path.insert(0,sys.argv[1]); import numpy as np
from motor import *
ruim=0
for i in range(4,len(S)-1):
    a,b=S[i-1],S[i]; tc=b['t0']; h=1/60
    v=lambda s,t:(np.array(gesto(s,t+h/2))-np.array(gesto(s,t-h/2)))
    A=v(a,tc-1.5*h); B_=v(b,tc+1.5*h); L=[]
    for n,u,w,m in zip(('dx','dy','giro','zoom'),A,B_,(.004,.004,.15,.004)):
        if abs(u)>m and abs(w)>m and u*w<0: L.append(f'{n} VOLTA {u:+.3f}/{w:+.3f}'); ruim+=1
    print(f"{a['n']:>8}->{b['n']:8} zoom {A[3]:+.3f}/{B_[3]:+.3f} dx {A[0]:+.3f}/{B_[0]:+.3f} giro {A[2]:+.2f}/{B_[2]:+.2f}",*L)
print('inversoes:',ruim)
