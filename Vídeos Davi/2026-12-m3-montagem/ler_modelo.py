import re,numpy as np,pickle
f=open('2012-toyota-camry-detailed-v5a/camry-detailed-v5a.key',errors='ignore');sec=None;N={};E={};P={};nx=0;pl=[]
for l in f:
    if l[0]=='$':continue
    if l[0]=='*':sec=l.strip().upper();pl=[];continue
    if sec.startswith('*NODE') and sec in('*NODE',):
        try:N[int(l[:8])]=(float(l[8:24]),float(l[24:40]),float(l[40:56]))
        except:pass
    elif sec.startswith('*ELEMENT_SHELL'):
        try:
            a=[int(l[i:i+8]) for i in range(0,48,8)];E.setdefault(a[1],[]).append(a[2:6])
        except:pass
    elif sec.startswith('*PART'):
        pl.append(l.rstrip())
        if len(pl)%2==0 or sec!='*PART':
            pass
        if len(pl)>=2:
            try:
                pid=int(pl[-1][:10]);sid=int(pl[-1][10:20]);mid=int(pl[-1][20:30]);P[pid]=(pl[-2].strip(),mid);pl=[]
            except:pass
print(len(N),len(E),len(P));pickle.dump((N,E,P),open('c.pkl','wb'))
A={k:np.array(v) for k,v in N.items()};X=np.array(list(N.values()));print(X.min(0),X.max(0))
for p in sorted(E,key=lambda p:-len(E[p]))[:150]:
    q=np.array([N[n] for e in E[p][::7] for n in e if n in N]);print(p,P.get(p),len(E[p]),q.min(0).round().astype(int).tolist(),q.max(0).round().astype(int).tolist())
