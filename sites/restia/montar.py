"""Junta tudo em restia-arquivo-unico.html (abre offline). python3 montar.py"""
import base64,io,json,re
from PIL import Image
b=lambda d,m:f'data:{m};base64,'+base64.b64encode(d).decode()
ler=lambda p:open(p,encoding='utf-8').read()
h,css=ler('index.html'),ler('estilo.css')
css=re.sub(r'url\((fontes/[^)]+)\)',lambda m:'url('+b(open(m[1],'rb').read(),'font/woff2')+')',css)
ARQ={}
for n in 'L-sala L-moveis L-luz-sala L-luz-moveis P-sala P-moveis P-luz-sala P-luz-moveis fora mesa foto'.split():
    d=open(f'img/{n}.webp','rb').read()
    if n in('foto','mesa'):   # so aqui: um pouco mais leve pra caber na previa do app
        o=io.BytesIO(); Image.open(io.BytesIO(d)).save(o,'webp',quality=68,method=6); d=min(d,o.getvalue(),key=len)
    ARQ[n]=b(d,'image/webp')
def capa(n):
    o=io.BytesIO(); c=Image.open(f'img/{n}.webp').convert('RGB'); c.thumbnail((960,960)); c.save(o,'webp',quality=66,method=6); return b(o.getvalue(),'image/webp')
h=re.sub(r'<link rel="preload"[^>]*>\n','',h)
h=re.sub(r'<meta property="og:image"[^>]*>','',h)
h=h.replace('src="img/capa.webp"','src="'+capa('capa')+'"').replace('srcset="img/capa-p.webp"','srcset="'+capa('capa-p')+'"')
h=h.replace('<link rel="stylesheet" href="estilo.css">','<style>'+css+'</style>')
js='window.ARQ='+json.dumps(ARQ)+';'
js=[js,ler('dados/sala.js')]+[ler(p) for p in re.findall(r'<script src="([^"]+)" defer></script>',h)]
h=re.sub(r'<script src="[^"]+" defer></script>\n?','',h)
h=h.replace('</body>',''.join('<script>'+x.replace('</script','<\\/script')+'</script>\n' for x in js)+'</body>')
sobra=re.findall(r'(?:src|href)="(?!#|data:|https?:|mailto:)([^"]+)"',h)
assert not sobra,sobra
open('restia-arquivo-unico.html','w',encoding='utf-8').write(h)
print('restia-arquivo-unico.html',round(len(h.encode())/1e6,2),'MB')
