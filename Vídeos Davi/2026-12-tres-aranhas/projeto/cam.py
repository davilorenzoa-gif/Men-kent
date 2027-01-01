# junta os encaixes medidos numa curva lisa por cena: cam[q]=(quadro da fonte, cx, cy, ln zoom, giro)
import pickle,numpy as np,os
from plano import S
def liso(q,y,w,Q,s,g=1):
    # suavizacao local robusta (reta ponderada), 2 passes
    rb=np.ones(len(q))
    for _ in range(3):
        def f(x):
            k=w*rb*np.exp(-.5*((q-x)/s)**2)+1e-9;m=(k*q).sum()/k.sum();d=q-m;vy=(k*y).sum()/k.sum();vv=(k*d*d).sum()/k.sum()
            return vy+((k*d*y).sum()/k.sum()/vv if vv>1.5 else 0)*(x-m)
        r=np.abs(np.array([f(x) for x in q])-y);rb=1/(1+(r/(np.median(r)*2.5+1e-3))**2)
    o=np.array([f(x) for x in np.clip(Q,q.min(),q.max())])
    if g:      # pontas: continua a inclinacao medida (o quadro ja entra e sai em movimento)
        a,b=q.min(),q.max();pa=(f(a+3)-f(a))/3;pb=(f(b)-f(b-3))/3;o=o+np.where(Q<a,pa*np.maximum(Q-a,-6),0)+np.where(Q>b,pb*np.minimum(Q-b,4),0)
    return o
CAM={}
for n,a,b,p,t in S:
    Q=np.arange(a,b).astype(float)
    if n in('f8','g1','g2'): pass
    if t=="m": CAM[n]=np.stack([4152+(Q-a)*.5,620+0*Q,268+0*Q,np.log(2.3+.0*Q)+.10*((Q-a-20)/20)**2,0*Q],1);continue
    L=pickle.load(open(f"../al/{'n_' if t=='n' else ''}{n}_{p}.pkl","rb"))
    if t=="n": q,w,i,cx,cy,z,r=np.array(L,float).T;w=w*20;lz=np.log(z)
    else:
        q=np.array([x[0] for x in L],float);w=np.array([x[1] for x in L],float);i=np.array([x[2] for x in L],float);C=np.array([np.linalg.inv(x[3][:,:2])@(np.array([540,540])-x[3][:,2]) for x in L]);cx,cy=C.T;lz=np.log([x[4] for x in L]);r=np.degrees(np.unwrap(np.radians([x[5] for x in L])))
        k=(q>=a)&(q<b);k&=(q<1966)|(n!='f8');k&=(q>=2029)|(n!='g2');q,w,i,cx,cy,lz,r=[v[k] for v in(q,w,i,cx,cy,lz,r)]
        m=np.abs(lz-np.median(lz))<.5;m&=np.abs(r-np.median(r))<12;q,w,i,cx,cy,lz,r=[v[m] for v in(q,w,i,cx,cy,lz,r)]
    if len(q)<3: print("POUCO",n,len(q),i,cx,cy,np.exp(lz))
    ii=liso(q,i,w,Q,2.5 if n[0] in 'fgh' else 8,0)
    if n[0] not in 'fgh': sg=np.sign(ii[-1]-ii[0]) or 1;ii=sg*np.maximum.accumulate(sg*ii)
    o=[]
    for y,sg in((cx,2.4),(cy,2.4),(lz,1.3),(r,2)):
        if n=='g4': o.append(np.where(Q<2125,liso(q[q<2124],y[q<2124],w[q<2124],Q,sg),liso(q[q>2128],y[q>2128],w[q>2128],Q,sg)))
        else: o.append(liso(q,y,w,Q,sg,0 if n in('h3','h4','c2') and y is not lz else 1))
    if n=='g4': o[3]*=0;ii=np.where(Q<2125,247+0*Q,226)
    CAM[n]=np.stack([ii]+o,1)
    print(n,p,len(q),"fonte %.0f-%.0f zoom %.2f-%.2f giro %.1f"%(ii[0],ii[-1],np.exp(CAM[n][:,3].min()),np.exp(CAM[n][:,3].max()),CAM[n][:,4].mean()))
# dialogo + corrida + balanco: tomada continua
R=[x for f in(464,720,954,1330) for x in pickle.load(open(f"../al/pan_{f}.pkl","rb"))];P=np.array(R,float)
cortes=[463,571,761,821,955,1713]
from numpy import median as md
Q=np.arange(463,1713);cx=np.zeros(len(Q));q=P[:,0];ok=(P[:,1]>.55)&(np.abs(P[:,5]-1.76)<.08)
for a,b in zip(cortes,cortes[1:]):
    k=ok&(q>=a+(2 if a>463 else 0))&(q<b-1);cx[a-463:b-463]=liso(q[k],P[k,3],P[k,1],Q[a-463:b-463].astype(float),3.2 if a<955 else 5)
z=np.interp(Q,[463,466,470,476,482,490,498,1650,1657,1666,1674,1682,1690],[2.08,2.06,2.0,1.91,1.86,1.80,1.755,1.755,1.79,1.82,1.82,1.79,1.755]);cy=np.interp(Q,[463,1194,1200,1212,1220,1240,1262,1713],[312,314,328,342,338,328,313,312])
CAM["mo"]=np.stack([np.where(Q<955,1042,1282)+Q/2,cx,cy,np.log(z),0*Q],1)
k=(np.arange(2281,2301)-2290.5)/10;CAM["g9"]=np.stack([1642-.1*np.arange(20),477+0*k,288+0*k,np.log(3.1)-.16*k*k,8.6-4*k*k],1)
k=(np.arange(2222,2262)-2242)/20;CAM["g7"]=np.stack([4156+.25*np.arange(40),600+0*k,270+0*k,np.log(2.2)-.20*k*k,8.6-5*k*k],1)
q=np.arange(367,386.);z=np.interp(q,[367,369,371,373,375,377,379,381,383,385],[1.27,1.17,1.10,1.06,1.045,1.04,1.05,1.08,1.13,1.25])*.947;CAM["c2"]=np.stack([1006+.3*(q-367),515+0*q,855-170*(z-.985),np.log(z),0*q],1)
q=np.arange(2144,2183);CAM["g5"][:,0]=np.interp(q,[2144,2151,2156,2164,2172,2182],[1463,1464,1466,1467.6,1466.5,1463.5])
for n,a,b,zf,cx,cy in(("f3",416,420,1.72,215,445),("f4",3588,3592,1.32,545,632),("f5",3506,3510,1.12,545,662)):   # a fonte e mais estreita que a da referencia: reenquadra na pessoa do fundo
    c=CAM[n];c[:,0]=np.linspace(a,b,len(c));c[:,1]=cx;c[:,2]=cy;c[:,3]+=np.log(zf)
# molduras: conteudo fixo dentro da caixa
g=CAM["g2"];CAM["g2b"]=np.stack([np.full(40,272.),np.full(40,520.),np.full(40,723.),np.full(40,np.log(1.067)),np.zeros(40)],1)
CAM["f8"]=np.stack([np.interp(np.arange(1948,1974),[1948,1950,1966,1974],[3981,3982,3991,3993]),np.full(26,371.),np.full(26,641.),np.full(26,np.log(1.42)),np.zeros(26)],1)
CAM["g1"]=np.stack([np.full(30,162.),np.full(30,995.),np.full(30,535.),np.full(30,np.log(.97)),np.zeros(30)],1)
pickle.dump(CAM,open("cam.pkl","wb"))
