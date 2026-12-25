import pickle,re,numpy as np
N,E,P=pickle.load(open('k/c.pkl','rb'))
bad=re.compile(r'hood|trunkouter|trunkinner|door|cover|fender|window|windshield|dash|seat|trim|tire|wheel(?!wh|w|h)|disk|exhaust|engine|null|glass|light|gas|manifold|radio|coolant|fan|tray|antisway|steer|battery|caliper|mirror|airbag|belt|panellarge|grill|foam|carpet|console|radiator_|fuel|brake|knuckle|spring|damper|strut(?!hous)|spindle|axle|shaft|control|pedal|hub|weld|glue|spot|handle|column|display|panelgr|headlin|visor|acceler|transm|bolt|joint|muffler|filter|hose|pump|arm|link|rack|gear|roofouter|bench|roofbow_|rotor|ipbeam|cradle|rebar',re.I)
keep=[p for p in E if p in P and not bad.search(P[p][0])]
X=np.array(list(N.values()));idx={k:i for i,k in enumerate(N)}
def solta(p):
    q=np.array([N[n] for e in E[p][::3] for n in e if n in N]);a,b=q.min(0),q.max(0)
    return (a[2]>620 and abs(q[:,1]).max()<470 and a[0]>-3300 and b[0]<-1560 and b[2]<1330) or (a[0]>-1000 and b[2]<330 and 'mid' not in P[p][0] and 'sub' not in P[p][0])
r=[P[p][0] for p in keep if solta(p)];print('fora',r);keep=[p for p in keep if not solta(p)]
V=[];F=[];M=[];used={}
for j,p in enumerate(keep):
    for e in E[p]:
        q=[]
        for n in e:
            if n not in idx:break
            if n not in used:used[n]=len(V);V.append(X[idx[n]]/1000)
            if used[n] not in q:q.append(used[n])
        if len(q)>=3:F.append(q+[-1]*(4-len(q)));M.append(j)
V=np.array(V);F=np.array(F);ok=(np.ptp(V[np.maximum(F,0)],axis=1).max(1)<.2);F=F[ok];M=np.array(M)[ok]
np.savez('k/biw.npz',V=V,F=F,M=M);print(len(keep),len(V),len(F),V.min(0),V.max(0))
small=[(P[p][0],len(E[p])) for p in keep];print(sorted(small,key=lambda a:-a[1])[:140])
