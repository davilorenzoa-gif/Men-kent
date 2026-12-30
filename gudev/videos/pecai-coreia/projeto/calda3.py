# calda escorrida (goo.py do ../pecai-copo-3d, copo G) -> P, M e G: acompanha a parede de cada copo
import numpy as np,sys
H=1.15; TAM=dict(P=(.63,.350,.475),M=(.88,.370,.475),G=(1.15,.388,.475)); z=np.load(sys.argv[1]); v0,t=z['v'],z['t']
rg=lambda z:.388+.087*z/H
for k,(h,b,tp) in TAM.items():
    v=v0.copy(); off=H-h; d=H-v[:,2]; mx=d.max(); lim=min(mx,h-.24); c=.12
    if mx>lim: q=d>c; d2=d.copy(); d2[q]=c+(d[q]-c)*(lim-c)/(mx-c); v[:,2]=H-d2
    r=np.hypot(v0[:,0],v0[:,1]); rn=lambda z:b+(tp-b)*(z-off)/h; m=v0[:,2]<H; ds=np.where(m,rn(v[:,2])-rg(v0[:,2]),0); v[:,:2]*=((r+ds)/np.maximum(r,1e-6))[:,None]
    np.savez('calda_%s.npz'%k,v=v.astype(np.float32),t=t); print(k,len(v),'zmin',v[:,2].min().round(2),'folga até a mesa',(v[:,2].min()-off).round(2))
