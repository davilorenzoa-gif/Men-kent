# Contornos da Bagel Fat One (OFL) pra extrudar. python3 letras.py <bagel.woff2> <texto> <saida.json>
import sys, json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.boundsPen import BoundsPen
f=TTFont(sys.argv[1]); gs=f.getGlyphSet(); cm=f.getBestCmap(); u=f['head'].unitsPerEm; o={}
for ch in dict.fromkeys(sys.argv[2]):
    g=gs[cm[ord(ch)]]; bp=BoundsPen(gs); g.draw(bp); x0,y0,x1,y1=bp.bounds; r=DecomposingRecordingPen(gs); g.draw(r); cs=[]
    n=lambda p:[round((p[0]-x0)/u,4),round((p[1]-y0)/u,4)]
    for op,a in r.value:
        if op=='moveTo': cs.append(['M',*n(a[0])])
        elif op=='lineTo': cs.append(['L',*n(a[0])])
        elif op=='curveTo': cs.append(['C',*n(a[0]),*n(a[1]),*n(a[2])])
        elif op=='qCurveTo':
            a=list(a)
            for i in range(len(a)-1):
                q=a[i]; e=a[i+1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2); cs.append(['Q',*n(q),*n(e)])
        elif op=='closePath': cs.append(['Z'])
    o[ch]={'w':round((x1-x0)/u,4),'h':round((y1-y0)/u,4),'c':cs}
json.dump(o,open(sys.argv[3],'w'),separators=(',',':')); print({k:(v['w'],v['h'],len(v['c'])) for k,v in o.items()})
