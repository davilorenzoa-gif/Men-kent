#!/usr/bin/env python3
"""Gera faceta-arquivo-unico.html (abre offline no celular): fontes, pôster e favicon em base64;
o Three.js entra inteiro mas a cena só monta no 1º gesto, igual ao site normal.
Uso: NODE_PATH=/tmp/fx/node_modules node build.mjs && python3 montar.py"""
import base64, os, re
aqui = os.path.dirname(os.path.abspath(__file__))
ler = lambda c: open(os.path.join(aqui, c), 'rb').read()
MIME = {'webp': 'image/webp', 'woff2': 'font/woff2', 'svg': 'image/svg+xml'}
uri = lambda c: 'data:%s;base64,%s' % (MIME[c.rsplit('.', 1)[1]], base64.b64encode(ler(c)).decode())
html = ler('index.html').decode()
html = re.sub(r'url\((fonts/[\w\-.]+\.woff2)\)', lambda m: 'url(%s)' % uri(m.group(1)), html)
html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)
html = html.replace('href="favicon.svg"', 'href="%s"' % uri('favicon.svg'))
html = html.replace('srcset="img/poster-mobile.webp"', 'srcset="%s"' % uri('img/poster-mobile.webp'))
html = html.replace('src="img/poster-desktop.webp"', 'src="%s"' % uri('img/poster-desktop.webp'))
html = re.sub(r'<meta property="og:image"[^>]*>\n', '', html)
cena = ler('js/cena.js').decode().replace('</script', '<\\/script')
main = ler('js/main.js').decode().replace('</script', '<\\/script')
fotos = {'img/fotos/' + f: uri('img/fotos/' + f) for f in sorted(os.listdir(os.path.join(aqui, 'img/fotos'))) if f.endswith('.webp')}
mapa = '<script>window.__ASSET=%s</script>' % __import__('json').dumps(fotos)
html = re.sub(r'<!--main-->[\s\S]*?<!--/main-->', lambda m: '%s\n<script>%s</script>\n<script>%s</script>' % (mapa, cena, main), html)
saida = os.path.join(aqui, 'faceta-arquivo-unico.html')
open(saida, 'w', encoding='utf-8').write(html)
print('ok', saida, '%.2f MB' % (os.path.getsize(saida) / 1e6))
