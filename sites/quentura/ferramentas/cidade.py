import json,math,heapq,struct,base64,gzip
import numpy as np
from PIL import Image,ImageDraw
d=json.load(open('osm.json'))['elements']
la0,lo0=-23.5500,-46.5730
mx=111320*math.cos(math.radians(la0))
P=lambda g:((g['lon']-lo0)*mx,-(g['lat']-la0)*110574)   # x leste, z sul
ruas=[e for e in d if 'highway' in e['tags']];preds=[e for e in d if 'building' in e['tags']]
# grafo
G={};pos={}
def HH(e):
    try: return float(str(e['tags'].get('height',3)).replace(',','.').split(' ')[0])
    except: return 3.0
k=lambda g:(round(g['lat'],7),round(g['lon'],7))
V={'residential':1.0,'living_street':1.2,'tertiary':.8,'secondary':.75}
for e in ruas:
    t=e['tags']['highway']
    if t not in V: continue
    g=e['geometry'];ow=e['tags'].get('oneway')
    for a,b in zip(g,g[1:]):
        A,B=P(a),P(b);L=math.dist(A,B);ka,kb=k(a),k(b);pos[ka]=A;pos[kb]=B
        G.setdefault(ka,[]).append((kb,L*V[t],e['tags'].get('name','')));G.setdefault(kb,[])
        if ow not in('yes','1'): G[kb].append((ka,L*V[t],e['tags'].get('name','')))
near=lambda x,z:min(pos,key=lambda q:math.dist(pos[q],(x,z)))
def rota(s,t):
    D={s:0};pv={};h=[(0,s)]
    while h:
        c,u=heapq.heappop(h)
        if u==t:break
        if c>D[u]:continue
        for v,w,n in G[u]:
            pen=0
            if u in pv:
                a,b,cc=pos[pv[u][0]],pos[u],pos[v]
                a1=math.atan2(b[1]-a[1],b[0]-a[0]);a2=math.atan2(cc[1]-b[1],cc[0]-b[0])
                x=abs((a2-a1+math.pi)%(2*math.pi)-math.pi);pen=40*x
            if c+w+pen<D.get(v,1e9):D[v]=c+w+pen;pv[v]=(u,n);heapq.heappush(h,(D[v],v))
    r=[t];N=[]
    while r[-1]!=s:N.append(pv[r[-1]][1]);r.append(pv[r[-1]][0])
    return r[::-1],N[::-1]
best=None
for s,t in [((-650,-420),(520,470)),((-700,350),(600,-380)),((-500,-550),(650,250)),((600,500),(-500,-300))]:
    try:r,N=rota(near(*s),near(*t))
    except KeyError:continue
    p=[pos[q] for q in r];L=sum(math.dist(a,b) for a,b in zip(p,p[1:]))
    nn=[n for i,n in enumerate(N) if i==0 or n!=N[i-1]]
    print(round(L),nn)
    if best is None: best=(p,L,nn)
json.dump(best,open('rota.json','w'))
im=Image.new('RGB',(1000,1000));dr=ImageDraw.Draw(im);S=lambda q:(500+q[0]/3.4,500+q[1]/3.4)
for e in preds:
    h=HH(e);c=int(min(255,40+h*6));dr.polygon([S(P(g)) for g in e['geometry']],fill=(c,c//2,c))
dr.line([S(q) for q in best[0]],fill=(255,220,0),width=4);im.save('mapa.png')
hs=np.array([HH(e) for e in preds]);print(np.percentile(hs,[5,50,90,99,100]))
