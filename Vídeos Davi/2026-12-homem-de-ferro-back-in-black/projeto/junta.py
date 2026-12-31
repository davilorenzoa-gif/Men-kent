"""Junta entrada.json (medida em perspectiva) com caminhos.json -> caminhos3d.json {palavra:[q0,q1,kx,cx,cy,ax,ay,o,[t...]]}"""
import json,numpy as np
P=json.load(open("caminhos.json"));E=json.load(open("entrada.json"))
D={}
for n,(kx,cx,cy,pr,o) in E.items():
    a,b,X,Y=P[n]; L=b-a+1; t=np.array(X if kx else Y,float); s=np.array([r[2] for r in o]); ok=np.zeros(L,bool); ok[:len(o)]=s>max(.88,0)
    if n=="BLACK": ok[:len(o)]=s>1.5
    g=t.copy(); g[:len(o)]=[r[1] for r in o]; D[n]=[a,b,kx,cx,cy,pr,g,ok,t]
us=np.linspace(0,1,201); cur=np.interp(us,[0,.05,.1,.15,.2,.3,.4,.5,.6,.8,1],[1,.54,.35,.245,.18,.1,.06,.035,.021,.007,0])
B=[n for n in D if D[n][7][:15].all()]; print(len(B),"boas",B)
for _ in range(12):
    acc=[]
    for n in B:
        a,b,*_r,g,ok,t=D[n]; L=b-a+1; k=min(26,L); u=np.arange(k)/L; f=np.interp(u,us,cur); A=np.vstack([f,np.ones(k)]).T; c=np.linalg.lstsq(A,g[:k],rcond=None)[0]; acc.append(np.interp(us,u,(g[:k]-c[1])/c[0],right=np.nan))
    ac=np.array(acc); m=np.isfinite(ac).sum(0)>=4; z=np.nanmedian(ac[:,m],0); cur=np.interp(us,us[m],z); mx=us[m].max(); cur=np.where(us>mx,np.interp(us,[mx,1],[z[-1],0]),cur); cur/=cur[0]
R={}
for n,(a,b,kx,cx,cy,pr,g,ok,t) in D.items():
    L=b-a+1; k=min(26,L); u=np.arange(L)/L; f=np.interp(u,us,cur); i=np.where(ok[:k])[0]
    if len(i)>=5:
        A=np.vstack([f[i],np.ones(len(i))]).T; w=np.ones(len(i),bool)
        for _ in range(4): c=np.linalg.lstsq(A[w],g[i][w],rcond=None)[0]; r=np.abs(A@c-g[i]); w=r<max(5,3*np.median(r[w]))
        mod=c[0]*f+c[1]; bad=np.ones(L,bool); bad[i]=False;  # medida com nota boa manda; a curva so preenche quadro sem nota
        bad[k:]=False; iu=np.arange(L); g=np.where(bad,np.where(iu<15,mod,t),g); print(n,'resid %.1f'%np.median(r[w]),'trocados',[(a+int(q),round(float(g[q]))) for q in np.where(bad)[0]])
    else:
        w=np.abs(t)>6; c0=np.median(t[3:20]/f[3:20]); g=np.where(np.arange(L)<k,c0*f,t); print(n,"SO MODELO",np.round(g[:6]))
    if ok[:k].mean()<.6: pr=[.45,.1,0] if cx>960 else [-.45,.03,0]
    if n in("I2","AND"): g=t.copy(); g[:len(E[n][4])]=[r[1] for r in E[n][4]]  # nota baixa so pela cor do fundo; posicao bate com o rastreio
    if n=="I2": g[26:]=np.interp(np.arange(26,L),[25,L-1],[g[25],g[25]+4])
    R[n]=[a,b,kx,cx,cy,*pr,[round(float(z),2) for z in g]]
for n,v in R.items():
    g=np.array(v[8]); d=np.diff(np.abs(g)); j=[(v[0]+int(i)+1,round(float(d[i]),1)) for i in np.where(d>2.5)[0]]
    if j: print("VAI E VOLTA",n,j,g[:4],g[24:29])
# acerto fino pela caixa da cor nas vermelhas sem nota (posfinal.py)
FINO={"BEEN":[-32,-16,-9,-5],"LONG":[-17,5,2],"ONE":[25,20,16,12,8,5,3,1],"THE4":[26,22,18,14,12,10,8,6,4,2]}
R["AND"][7]=-.13
for n,v in FINO.items():
    for i,d in enumerate(v): R[n][8][i]+=d
json.dump(R,open("caminhos3d.json","w"))
