"""Junta tudo em quentura-arquivo-unico.html (abre offline). python3 montar.py"""
import base64,io,json,re
from PIL import Image
b=lambda d,m:f'data:{m};base64,'+base64.b64encode(d).decode()
ler=lambda p:open(p,encoding='utf-8').read()
def foto(n,w,q=74):
    i=Image.open(f'img/{n}.webp'); i.thumbnail((w,w),3); o=io.BytesIO(); i.save(o,'webp',quality=q,method=6); return b(o.getvalue(),'image/webp')
h,css=ler('index.html'),ler('estilo.css')
css=re.sub(r'url\((fontes/[^)]+)\)',lambda m:'url('+b(open(m[1],'rb').read(),'font/woff2')+')',css)
css=css.replace('url(img/papelao.webp)','url('+foto('papelao',512)+')')
ARQ={'heroi':foto('heroi',1150,76),'papelao':foto('papelao',768)}
for n in 'dacasa margherita brava folha horta napolitana'.split(): ARQ[n]=foto(n,560,70)
h=re.sub(r'<link rel="preload"[^>]*>\n|<meta property="og:image"[^>]*>\n','',h)
h=h.replace('srcset="img/capa-p.webp"','srcset="'+foto('capa-p',1100,60)+'"').replace('src="img/capa.webp"','src="'+foto('capa',1100,60)+'"')
h=h.replace('<link rel="stylesheet" href="estilo.css">','<style>'+css+'</style>')
js=['window.ARQ='+json.dumps(ARQ)+';',ler('pedido.js'),ler('dados/cidade.js'),ler('cena.js')]
h=re.sub(r'<script src="[^"]+" defer></script>\n?','',h)
h=h.replace('</body>',''.join('<script>'+x.replace('</script','<\\/script')+'</script>\n' for x in js)+'</body>')
sobra=[x for x in re.findall(r'(?:src|href)="(?!#|data:|https?:|mailto:)([^"]+)"',h) if '${' not in x]; assert not sobra,sobra
open('quentura-arquivo-unico.html','w',encoding='utf-8').write(h); print(round(len(h.encode())/1e6,2),'MB')
