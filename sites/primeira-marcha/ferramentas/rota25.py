import numpy as np,json
am=np.array([(-6.6,3.1),(-5.1,5.07),(-3.53,7.06),(-2.55,8.3),(-1.6,9.6),(.35,13.35),(1.73,17.5),(2.65,21.2),(2.83,23.6),(2.6,27.9),(1.4,34),(-.4,42),(-3,50),(-7.5,59),(-13,67)],float)
d=np.r_[0,np.cumsum(np.hypot(*np.diff(am,axis=0).T))];M=900;t=np.linspace(0,d[-1],M);c=np.c_[np.interp(t,d,am[:,0]),np.interp(t,d,am[:,1])]
k=np.hanning(121);k/=k.sum();cc=np.c_[[np.convolve(np.pad(c[:,i],60,mode='reflect',reflect_type='odd'),k,'valid') for i in(0,1)]].T
g=np.gradient(cc,axis=0);g/=np.hypot(*g.T)[:,None];ce=cc+1.62*np.c_[g[:,1],-g[:,0]];ru=-np.degrees(np.arctan2(g[:,0],g[:,1]))
px=np.c_[960+ce[:,0]*1920/ce[:,1],665+3072/ce[:,1]];v=np.hypot(*np.gradient(px,axis=0).T)
a=np.where(px[:,0]>-560)[0][0];b=M-1;me=np.r_[0,np.cumsum(np.clip(v[a:b],0,80)**.62)];N=52;i=a+np.interp(np.linspace(0,me[-1],N),me,np.arange(len(me)));f=lambda q:np.interp(i,np.arange(M),q)
P=[[round(float(x),3),round(float(z),3),round(float(r),2)] for x,z,r in zip(f(ce[:,0]),f(ce[:,1]),f(ru))]
print([(n,round(960+p[0]*1920/p[1]),round(665+3072/p[1]),round(p[1],1)) for n,p in enumerate(P) if n%5==0 or n==N-1])
K=json.load(open('a25.json'));K['passos']=P
for q in(0,1):K.update(de=2,parte=q);json.dump(K,open(f'a25-{q}.json','w'))
