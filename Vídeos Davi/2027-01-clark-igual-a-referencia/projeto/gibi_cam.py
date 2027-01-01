import json,numpy as np
S='/tmp/claude-0/s/511899159780/scratchpad/'
J=json.load(open(S+'cam/t_peito1.json.orig')); R={int(r[0]):r for r in J}
def dec(r): a,b,tx,ty=r[1:5]; M=np.array([[a,-b],[b,a]]); return np.hypot(a,b),np.arctan2(b,a),np.linalg.solve(M,np.array([539.5,539.5])-[tx,ty])
q1=1469; z1,_,c1=dec(R[q1]); zz=np.interp(np.arange(q1,1490),[1469,1472,1474,1476,1478,1480,1483,1486,1489],[z1,2.308,2.338,2.362,2.384,2.405,2.436,2.467,2.498]); ra=np.mean([dec(R[q])[1] for q in range(1455,1470)])
O=[R[q] for q in sorted(R) if q<=q1]
for q in range(q1+1,1489):
    z=zz[q-q1]; w=min((q-q1)/4,1.); c=c1*(1-w)+np.array([668.,857.5])*w; an=ra*w+dec(R[q1])[1]*(1-w); M=z*np.array([[np.cos(an),-np.sin(an)],[np.sin(an),np.cos(an)]]); t=np.array([539.5,539.5])-M@c; O.append([q,M[0,0],M[1,0],t[0],t[1],.9])
G=json.load(open(S+'cam/liq_gibi2.json')); from scipy.ndimage import gaussian_filter1d
Qg=np.arange(1464,1489); V=np.array([G[str(min(q,1482))][2:5] for q in Qg],float); V[Qg>1482,0]=[18,10,4,0,0,0][:int((Qg>1482).sum())]; V[Qg>1482,1]=[2.5,2.8,3.1,3.4,3.7,4.][:int((Qg>1482).sum())]; V=gaussian_filter1d(V,1.,axis=0)*np.clip((Qg-1464)/4.,0,1)[:,None]
for r in O:
    q=int(r[0])
    if q>=1464: dy,dz,dx=V[q-1464]; z=np.exp(dz*.01); i=O.index(r); O[i]=[q,r[1]*z,r[2]*z,(r[3]-539.5)*z+539.5+dx,(r[4]-539.5)*z+539.5+dy,r[5]]
json.dump([[float(v) for v in r] for r in O],open(S+'cam/t_peito1.json','w'))
C=np.load(S+'cam/r_peito1.npz.orig'); D={k:C[k].copy() for k in C.files}; i0=1469-1376; m=D['C'][1462-1376:1469-1376].mean(0)
for i in range(i0,len(D['C'])): w=min((i-i0)/4,1.); D['C'][i]=D['C'][i0]*(1-w)+m*w
np.savez(S+'cam/r_peito1.npz',**D)
Rn={int(r[0]):r for r in O}
def AF(r): a,b,tx,ty=r[1:5]; return np.array([[a,-b,tx],[b,a,ty],[0,0,1.]])
E=json.load(open(S+'cam/escudo_f.json.orig')); K=json.load(open(S+'cam/kal_f.json.orig')); A0=AF(Rn[1468]); z0=dec(Rn[1468])[0]
for q in range(1469,1487): M=AF(Rn[q])@np.linalg.inv(A0); E[str(q)]=[(M@[x,y,1.])[:2].tolist() for x,y in E['1468']]
for n,v in K.items():
    i0=1468-int(v['q'][0]); x,y,h=v['v'][i0]
    for q in range(1469,1487): M=AF(Rn[q])@np.linalg.inv(A0); p=M@[x,y,1.]; v['v'][i0+q-1468]=[float(p[0]),float(p[1]),float(h*dec(Rn[q])[0]/z0)]
json.dump(E,open(S+'cam/escudo_f.json','w')); json.dump(K,open(S+'cam/kal_f.json','w')); print('ok',E['1486'])
