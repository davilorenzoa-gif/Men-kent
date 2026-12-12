#!/usr/bin/env python3
"""Gera 911-edicoes-arquivo-unico.html com fotos, fontes e scripts DENTRO, sem reduzir a resolução
(o arquivo_unico.py padrão corta as fotos em 560 px; aqui o Davi pediu nada de imagem fraca).
Cada foto entra UMA vez (num mapa window.__IMG); HTML e JS apontam pra ela, sem repetir o base64."""
import base64, os, re
aqui = os.path.dirname(os.path.abspath(__file__))
ler = lambda c: open(os.path.join(aqui, c), 'rb').read()
mime = {'bin': 'application/octet-stream', 'webp': 'image/webp', 'woff2': 'font/woff2', 'jpg': 'image/jpeg', 'png': 'image/png'}
uri = lambda c: 'data:%s;base64,%s' % (mime[c.rsplit('.', 1)[1]], base64.b64encode(ler(c)).decode())
IMG = r'img/[\w\-.]+\.(?:webp|jpg|png)'
html = ler('index.html').decode()
usadas = set()

def js_img(txt):
    def f(m):
        usadas.add(m.group(2)); return 'window.__IMG[%s%s%s]' % (m.group(1), m.group(2), m.group(1))
    return re.sub(r"(['\"])(" + IMG + r")\1", f, txt)

def script(m):
    src = m.group(1)
    js = ler(src).decode()
    if src.endswith('site.js'):
        js = js_img(js)
        # modelo 3D, estúdios (noite e claro), sombra e texturas do Estúdio 3D: entram uma vez, como data URI (o estudio3d.js lê data: sem fetch)
        for c in ('modelo/carro911.bin', 'modelo/estudio-noite.jpg', 'modelo/estudio-claro.jpg', 'modelo/sombra.png',
                  'modelo/lanterna-cor.webp', 'modelo/lanterna-luz.jpg', 'modelo/pneu-normal.jpg', 'modelo/emblema.webp'):
            js = js.replace("'%s'" % c, "'%s'" % uri(c))
    return '<script>' + js.replace('</script', '<\\/script') + '</script>'

html = html.replace('<script src="modelo/carro911.js"></script>\n', '')  # no arquivo único o modelo entra pelo site.js
html = re.sub(r'<script src="([^"]+)"></script>', script, html)
# <img src="img/..."> e style="background-image:url(img/...)" viram data-im / data-bg
def attr(m):
    usadas.add(m.group(1)); return 'data-im="%s"' % m.group(1)
html = re.sub(r'src="(' + IMG + r')"', attr, html)
def bg(m):
    usadas.add(m.group(1)); return 'data-bg="%s"' % m.group(1)
html = re.sub(r'style="background-image:url\((' + IMG + r')\)"', bg, html)
# fontes (só no CSS, uma vez cada)
html = re.sub(r'(?<![\w/])(fonts/[\w\-.]+\.woff2)', lambda m: uri(m.group(1)), html)
# 3.1: quadros da seção Cores (um a cada dois, pro arquivo não passar de ~6 MB; o artifact usa os 81)
cores = ['img/cores/c%02d.webp' % (i - i % 2) for i in range(81)]
mapa_cores = '<script>window.__CORES=(function(){var u={%s};return %s.map(function(c){return u[c]})})();</script>' % (
    ','.join('"%s":"%s"' % (c, uri(c)) for c in sorted(set(cores))), str(cores).replace("'", '"'))
html = html.replace('</head>', mapa_cores + '\n</head>', 1)
# 3.2: quadros da Abertura (os 54 da lanterna acendendo + a volta, um a cada dois, pra caber)
ab = ['img/abertura/a%03d.webp' % (i if i < 54 else i - (i - 54) % 2) for i in range(200)]
mapa_ab = '<script>window.__ABERTURA=(function(){var u={%s};return %s.map(function(c){return u[c]})})();</script>' % (
    ','.join('"%s":"%s"' % (c, uri(c)) for c in sorted(set(ab))), str(ab).replace("'", '"'))
html = html.replace('</head>', mapa_ab + '\n</head>', 1)
mapa = '<script>window.__IMG={%s};</script>' % ','.join('"%s":"%s"' % (c, uri(c)) for c in sorted(usadas))
preenche = ('<script>document.querySelectorAll("[data-im]").forEach(function(e){e.src=window.__IMG[e.dataset.im]});'
            'document.querySelectorAll("[data-bg]").forEach(function(e){e.style.backgroundImage="url("+window.__IMG[e.dataset.bg]+")"});</script>')
html = html.replace('</head>', mapa + '\n</head>', 1)
primeiro = html.index('<script>', html.index('<body'))
html = html[:primeiro] + preenche + '\n' + html[primeiro:]
saida = os.path.join(aqui, '911-edicoes-arquivo-unico.html')
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1024 / 1024, 2), 'MB', len(usadas), 'fotos')
