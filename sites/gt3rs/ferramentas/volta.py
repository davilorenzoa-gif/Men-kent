import json,math,heapq,sys
d=json.load(open('race.json'));N=d['nodes'];W=d['ways']
NS={'Adenauer Forst','Antoniusbuche','Aremberg','Bergwerk','Breidscheid','Brünnchen','Döttinger Höhe','Eiskurve','Eschbach','Exmühle','Flugplatz','Fuchsröhre','Galgenkopf','Hatzenbach','Hatzenbogen','Hedwigshöhe','Hocheichen','Hohe Acht','Hohenrain','Kallenhard','Karussell','Kesselchen','Klostertal','Lauda-Links','Metzgesfeld','Mini-Karussell','Mutkurve','Nürburgring Nordschleife','Pflanzgarten','Quiddelbacher Höhe','Schwalbenschwanz','Schwedenkreuz','Senkenlinks','Spiegelkurve','Sprunghügel','Stefan-Bellof-S','T13','Tiergarten','Wehrseifen','Wippermann'}
HARD=tuple(sys.argv[1:])
def dist(a,b):
  la,lo=N[a];lb,lob=N[b];x=(lob-lo)*math.cos(math.radians(la))*111320;y=(lb-la)*110540;return math.hypot(x,y)
G={}
for wid,(nds,t) in W.items():
  nm=t.get('name') or ''
  if any(b in nm for b in HARD): continue
  f=1 if nm in NS else 6
  for a,b in zip(nds,nds[1:]):
    if a not in N or b not in N: continue
    L=dist(a,b); G.setdefault(a,[]).append((b,L*f,nm)); G.setdefault(b,[]).append((a,L*f,nm))
hz=[w for w,(n,t) in W.items() if t.get('name')=='Hatzenbach'][0]
nds=[n for n in W[hz][0] if n in G]; s,e=nds[0],nds[1]
pq=[(0,e)];best={e:0};prev={}
while pq:
  c,u=heapq.heappop(pq)
  if u==s: break
  if c>best.get(u,1e18):continue
  for v,w,nm in G.get(u,[]):
    if {u,v}=={s,e}: continue
    if c+w<best.get(v,1e18): best[v]=c+w;prev[v]=(u,nm);heapq.heappush(pq,(c+w,v))
print('alcancou', s in prev, len(best))
path=[s];names=[]
while path[-1]!=e: u,nm=prev[path[-1]];names.append(nm);path.append(u)
path=path[::-1]+[s]; names=names[::-1]
L=sum(dist(a,b) for a,b in zip(path,path[1:]))
print('comprimento m',round(L),'nos',len(path))
seq=[]
acc=0;marks=[]
for i,(a,b) in enumerate(zip(path,path[1:])):
  nm=names[i] if i<len(names) else 'Hatzenbach'
  if not seq or seq[-1]!=nm: seq.append(nm); marks.append((nm,round(acc)))
  acc+=dist(a,b)
print(marks)
json.dump({'pts':[N[p] for p in path],'marcas':marks,'comprimento':L},open('volta.json','w'),ensure_ascii=False)
