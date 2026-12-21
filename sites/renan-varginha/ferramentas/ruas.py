# ruas.json (Overpass, OpenStreetMap ODbL) -> src/mapa.svg: ruas reais em volta da Av. Marcílio Dias
import json,math,sys
r=json.load(open(sys.argv[1]))['elements'];W,H=500,400;la0,lo0=-22.4646,-44.4592;k=30000*1.0
P=lambda g:(W/2+(g['lon']-lo0)*math.cos(math.radians(la0))*k,H/2-(g['lat']-la0)*k)
G={'f':[],'m':[],'g':[],'rio':[],'a':[]}
def d(w):
    p=[P(g) for g in w['geometry']]
    if not any(-20<x<W+20 and -20<y<H+20 for x,y in p): return ''
    q=[p[0]]
    for a in p[1:-1]:
        if math.dist(a,q[-1])>2.5: q.append(a)
    q.append(p[-1]);return 'M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in q)
for w in r:
    t=w['tags'];h=t.get('highway','');n=t.get('name','');s=d(w)
    if not s: continue
    if n=='Avenida Marcílio Dias': G['a'].append(s)
    elif 'waterway' in t: G['rio'].append(s)
    elif not h: continue
    else: G['g' if 'motor' in h else 'm' if h in('secondary','tertiary') else 'f'].append(s)
    if n in('Rio Paraíba do Sul','Rodovia Presidente Dutra'): print(n,s[:160])
c={k:''.join(v) for k,v in G.items()}
open('src/mapa.svg','w').write(f'<svg class="r" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa das ruas em volta da Avenida Marcílio Dias, em Resende"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="rio" d="{c["rio"]}"/><path d="{c["f"]}" stroke="#2c5674" stroke-width="2"/><path d="{c["m"]}" stroke="#3c6c8c" stroke-width="4"/><path d="{c["g"]}" stroke="#5a8aa6" stroke-width="6"/>'+''.join(f'<path class="av" pathLength="1" d="{x}"/>' for x in G['a'])+'</g><text x="250" y="222" text-anchor="middle" transform="rotate(25 250 206)">Av. Marcílio Dias</text><text x="250" y="116" text-anchor="middle">Rio Paraíba do Sul</text><text x="250" y="36" text-anchor="middle">Via Dutra</text></svg>');print({k:len(v) for k,v in c.items()})
