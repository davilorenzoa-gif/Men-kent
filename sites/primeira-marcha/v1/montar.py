#!/usr/bin/env python3
"""Junta tudo em primeira-marcha-arquivo-unico.html (abre offline, sem pedir nada pra rede)."""
import base64,re,pathlib
D=pathlib.Path(__file__).parent; h=(D/'index.html').read_text()
b=lambda f,m:f'data:{m};base64,'+base64.b64encode((D/f).read_bytes()).decode()
css=re.sub(r'url\((fontes/[^)]+)\)',lambda m:f'url({b(m[1],"font/woff2")})',(D/'estilo.css').read_text())
h=re.sub(r'<link rel="preload"[^>]+>\n','',h)
h=h.replace('<link rel="stylesheet" href="estilo.css">','<style>'+css+'</style>')
h=re.sub(r'<meta property="og:image"[^>]+>\n','',h)
ac={k:b(f'img/acesa-{k}.webp','image/webp') for k in 'dc'}
# as fotos acesas ficam uma vez só (o noscript usa a de computador)
for k in 'dc':
  h=re.sub(rf'<link id="src-{k}"[^>]+>',lambda m:f'<link id="src-{k}" href="{ac[k]}">',h)
  h=h.replace(f'img/apagada-{k}.webp',b(f'img/apagada-{k}.webp','image/webp'))
h=re.sub(r'<source media="[^"]+" srcset="img/acesa-c.webp">','',h).replace('img/acesa-d.webp',ac['d'])
js=lambda f:(D/f).read_text().replace('</script','<\\/script')
h=h.replace('<script src="site.js" defer></script>','<script type="text/plain" id="serra-js">'+js('serra.js')+'</script>\n<script>'+js('site.js')+'</script>')
m=re.search(r'\s(src|href|srcset)="(img|fontes|site|serra|estilo)',h); assert not m, h[m.start()-200:m.end()+40]
o=D/'primeira-marcha-arquivo-unico.html'; o.write_text(h); print(round(o.stat().st_size/1e6,2),'MB')
