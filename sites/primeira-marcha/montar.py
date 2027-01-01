#!/usr/bin/env python3
"""Junta tudo em primeira-marcha-arquivo-unico.html (abre offline, sem pedir nada pra rede)."""
import base64,re,json,pathlib,io
from PIL import Image
D=pathlib.Path(__file__).parent; h=(D/'index.html').read_text()
b6=lambda b,m:f'data:{m};base64,'+base64.b64encode(b).decode()
def foto(f,q=72):
    i=Image.open(D/f); o=io.BytesIO()
    if i.width<1000 or 'apagada' in f or 'fusca' in f: return b6((D/f).read_bytes(),'image/webp')
    i.save(o,'WEBP',quality=q,method=6); return b6(o.getvalue(),'image/webp')
css=re.sub(r'url\((fontes/[^)]+)\)',lambda m:f'url({b6((D/m[1]).read_bytes(),"font/woff2")})',(D/'estilo.css').read_text())
h=re.sub(r'<link rel="preload"[^>]+>\n','',h).replace('<link rel="stylesheet" href="estilo.css">','<style>'+css+'</style>')
h=re.sub(r'<meta property="og:image"[^>]+>\n','',h)
h=h.replace('src="fotos/noite-apagada.webp"',f'src="{foto("fotos/noite-apagada.webp")}"')
h=re.sub(r'<noscript><img class="semjs"[^>]+></noscript>','',h)
arq={str(p.relative_to(D)):foto(str(p.relative_to(D))) for p in sorted((D/'fotos').rglob('*.webp'))}
js='window.ARQ='+json.dumps(arq)+';\n'+'\n'.join((D/f).read_text() for f in('rota.js','fotos/carro.js','src/motor.js','src/site.js')).replace('</script','<\\/script')
h=re.sub(r'<script src="rota.js" defer>.*<script src="src/site.js" defer></script>',lambda m:'<script>'+js+'</script>',h,flags=re.S)
m=re.search(r'\s(src|href|srcset)="(fotos|fontes|src|rota|estilo)',h); assert not m, h[m.start()-200:m.end()+40]
o=D/'primeira-marcha-arquivo-unico.html'; o.write_text(h); print(round(o.stat().st_size/1e6,2),'MB')
