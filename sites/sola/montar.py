#!/usr/bin/env python3
"""Gera sola-arquivo-unico.html: fontes, modelo 3D, texturas, HDRI e JS dentro de um arquivo só.
Antes: node build.mjs (gera js/app.js). O app.js lê data: URL sem fetch (o app do Claude bloqueia)."""
import base64, os, re
aqui = os.path.dirname(os.path.abspath(__file__))
ler = lambda c: open(os.path.join(aqui, c), 'rb').read()
mime = {'bin': 'application/octet-stream', 'exr': 'application/octet-stream', 'webp': 'image/webp', 'png': 'image/png', 'woff2': 'font/woff2'}
uri = lambda c: 'data:%s;base64,%s' % (mime[c.rsplit('.', 1)[1]], base64.b64encode(ler(c)).decode())
html = ler('index.html').decode()
js = ler('js/app.js').decode()
for c in re.findall(r'modelo/[\w\-]+\.\w+', js):
    js = js.replace('"%s"' % c, '"%s"' % uri(c)).replace("'%s'" % c, "'%s'" % uri(c))
html = html.replace('<script src="js/app.js"></script>', '<script>' + js.replace('</script', '<\\/script') + '</script>')
html = re.sub(r'url\((fonts/[\w\-.]+\.woff2)\)', lambda m: 'url(%s)' % uri(m.group(1)), html)
saida = os.path.join(aqui, 'sola-arquivo-unico.html')
open(saida, 'w').write(html)
assert 'modelo/' not in js, 'sobrou caminho de modelo no JS'
print('ok', saida, round(os.path.getsize(saida) / 1048576, 2), 'MB')
