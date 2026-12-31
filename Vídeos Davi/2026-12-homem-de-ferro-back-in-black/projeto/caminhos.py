"""Junta o rastreio (track2/trackv) numa curva limpa por palavra: caminhos.json {palavra:[q0,q1,[dx..],[dy..]]}"""
import json,numpy as np
T=json.load(open("track2.json"));TV=json.load(open("trackv.json"))
D={"BACK":(35,70),"IN":(48,70),"BLACK":(73,119),"I":(130,153),"HIT":(137,153),"THE1":(145,153),"IVE":(207,250),"BEEN":(214,250),"TOO":(223,250),"LONG":(236,250),"IM1":(253,312),"GLAD":(263,312),"TO":(282,312),"BE":(290,312),
"LETTIN":(367,444),"LOOSE":(391,444),"FROM":(449,512),"THE2":(460,512),"NOOSE":(467,512),"IM2":(630,717),"JUST":(646,717),"LOOKIN":(659,717),"AT":(682,717),"THE3":(688,717),"SKY":(699,717),
"CAUSE1":(720,814),"ITS":(728,814),"GETTING":(746,814),"ME":(761,814),"HIGH":(774,814),"FORGET":(827,896),"THE4":(841,896),"HEARSE":(853,896),"CAUSE2":(871,896),"ILL":(880,896),"I2":(945,980),"GOT":(955,980),
"ABUSIN":(1126,1193),"ONE":(1163,1193),"EVERY":(1153,1193),"OF":(1177,1193),"THEM":(1185,1193),"AND":(1197,1258),"RUNNING":(1210,1258),"WILD":(1223,1258),
"YES":(332,340),"YESIM":(341,362),"T1":(516,540),"T2":(541,558),"T3":(559,625)}
DV={"SACK":(156,171),"BACKV":(314,362),"HANG":(587,599),"HANGING":(600,612),"ABOUT":(613,625),"NEVER":(899,911),"DIE":(912,942),"NOVE":(983,1004),"LIVES":(1005,1057),"CATS":(1060,1086),"EYES":(1087,1122)}
G=["HIT","IVE","BEEN","TOO","IM1","GLAD","TO","BE","IM2","JUST","CAUSE1","ITS","ME","ONE","AND","AT","THE3"]
us=np.linspace(0,1,101); F=[]
for n in G:
    a,b=D[n]; t=np.array([r for r in T[n] if a<=r[0]<=b],float); k=1 if np.ptp(t[:,1])>np.ptp(t[:,2]) else 2; F.append((np.array(t[:,0]-a)/(b-a+1),t[:,k]))
f=lambda u:np.interp(u,us,cur)
cur=np.exp(-6*us)
for _ in range(8): # curva comum por minimos quadrados alternados
    acc=[]
    for u,v in F:
        A=np.vstack([f(u),np.ones_like(u)]).T; c=np.linalg.lstsq(A,v,rcond=None)[0]; acc.append(np.interp(us,u,(v-c[1])/c[0],right=np.nan))
    cur=np.nanmedian(acc,0); cur=np.interp(us,us[~np.isnan(cur)],cur[~np.isnan(cur)]); cur=(cur-cur[-1])/(cur[0]-cur[-1])
print("curva",np.round(cur[::10],3))
out={};rel=[]
for S,DD in((T,D),(TV,DV)):
    for n,(a,b) in DD.items():
        t=np.array([r for r in S["HANGING" if n=="HANG" else n] if a<=r[0]<=b],float); L=b-a+1; q=np.arange(a,b+1)
        if t[-1,0]<b and n not in('LIVES','SACK'): t=np.vstack([t]+[[z,t[-1,1],t[-1,2],0] for z in range(int(t[-1,0])+1,b+1)])
        s=t[:,3]; ok=s>.74*np.sort(s[s>0])[int((s>0).sum()*.9)]
        x=np.interp(q,t[:,0],t[:,1]);y=np.interp(q,t[:,0],t[:,2])
        if n in("YES","YESIM"): x[:]=np.median(t[ok,1]);y[:]=0
        elif n in("T1","T2","T3","HANG","HANGING","ABOUT","NEVER","DIE","NOVE","CATS","EYES","BACKV"): pass
        elif n=="LIVES":
            m=t[(t[:,0]>1005)&(t[:,0]<=1043)]; x[:]=-1; y=np.interp(q,m[:,0],m[:,2]); z=q>1043; y[z]=5+4*(1-np.exp(-(q[z]-1043)/14.))
        elif n=="SACK":
            z=q>=171; x[:]=-2; y[z]=-2+ (q[z]-171)*.06
        else:
            u=(t[:,0]-a)/L; A=np.vstack([f(u),np.ones_like(u)]).T; w=ok.copy()
            k=1 if np.ptp(t[ok,1])>np.ptp(t[ok,2]) else 2
            for _ in range(5):
                c=np.linalg.lstsq(A[w],t[w,k],rcond=None)[0]; r=np.abs(A@c-t[:,k]); w=ok&(r<max(6,2.5*np.median(r[w])))
            o=3-k; sl=np.polyfit(t[w,k],t[w,o],1); mod=A@c
            v=np.where(w,t[:,k],mod); 
            # emenda: desloca o modelo pra casar com o 1o ponto bom
            g=np.where(w)[0]; d0=t[g[0],k]-mod[g[0]]; v[:g[0]]=mod[:g[0]]+d0*np.linspace(.6,1,g[0]) if g[0] else v[:0]
            d1=t[g[-1],k]-mod[g[-1]]; v[g[-1]+1:]=mod[g[-1]+1:]+d1
            top=np.sort(s[s>0])[int((s>0).sum()*.9)]
            for i in range(min(10,len(t))):
                if s[i]>.5*top and abs(t[i,k]-mod[i])<.4*abs(mod[i])+12: v[i]=t[i,k]; w[i]=True
            oo=np.where(w,t[:,o],np.polyval(sl,v)); x,y=(v,oo) if k==1 else (oo,v); rel.append(f"{n}:{int(w.sum())}/{L} r{np.median(r[w]):.1f} ini{v[0]:.0f},{v[1]:.0f},{v[2]:.0f},{v[3]:.0f}")
        out[n]=[a,b,[round(float(z),2) for z in x],[round(float(z),2) for z in y]]
print('\n'.join(rel)); assert all(len(v[2])==v[1]-v[0]+1==len(v[3]) for v in out.values()),[k for k,v in out.items() if len(v[2])!=v[1]-v[0]+1]; json.dump(out,open("caminhos.json","w"))
