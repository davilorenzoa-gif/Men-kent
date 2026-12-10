"""Atelier NØR: gera a prévia num HTML só (JS, fontes e imagens embutidos).
Uso: python3 ferramentas/arquivo_unico.py <saida.html> [largura_max] [qualidade]"""
import base64, io, os, re, sys
from PIL import Image

AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
saida = sys.argv[1]; LARG = int(sys.argv[2]) if len(sys.argv) > 2 else 1200; Q = int(sys.argv[3]) if len(sys.argv) > 3 else 62
html = open(os.path.join(AQUI, 'index.html'), encoding='utf-8').read()
b64 = lambda b: base64.b64encode(b).decode()

def img(nome):
    im = Image.open(os.path.join(AQUI, 'img', nome)); im.load()
    lim = 1600 if nome.startswith('lam-0') and '-prof' not in nome else (720 if nome.endswith('-h.webp') or '-prof' in nome else LARG)
    if im.width > lim: im = im.resize((lim, round(im.height * lim / im.width)), Image.LANCZOS)
    buf = io.BytesIO(); im.convert('L' if im.mode == 'L' else 'RGB').save(buf, 'WEBP', quality=Q if lim > 720 else 70, method=6)
    return 'data:image/webp;base64,' + b64(buf.getvalue())

usadas = sorted(set(re.findall(r"img/([a-z0-9-]+\.webp)", html)))
# nomes montados no JS ('img/' + nome + '.webp'): todas as webp da pasta que aparecem como 'nome' no código
for f in sorted(os.listdir(os.path.join(AQUI, 'img'))):
    if f.endswith('.webp') and f not in usadas and ("'%s'" % f[:-5] in html or ("'%s'" % f[:-7]) in html and f.endswith('-h.webp') or f[:-5] in html):
        usadas.append(f)
midia = {('img/' + f): img(f) for f in usadas}
print('imagens:', len(midia), sum(len(v) for v in midia.values()) // 1024, 'KB')

# fontes
html = re.sub(r"url\((fonts/[^)]+\.woff2)\)", lambda m: "url(data:font/woff2;base64,%s)" % b64(open(os.path.join(AQUI, m.group(1)), 'rb').read()), html)
# imagens fixas do HTML: pixel vazio + data-midia (evita duplicar)
VAZIO = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='
html = re.sub(r'src="(img/[a-z0-9-]+\.webp)"', lambda m: 'src="%s" data-midia="%s"' % (VAZIO, m.group(1)), html)
# scripts locais
def js(m):
    c = open(os.path.join(AQUI, m.group(1)), encoding='utf-8').read().replace('</script', '<\\/script')
    return '<script>' + c + '</script>'
pre = '<script>window.MIDIA=%s;document.querySelectorAll("[data-midia]").forEach(function(i){i.src=MIDIA[i.dataset.midia]||i.src});</script>\n' % (
    '{' + ','.join('"%s":"%s"' % kv for kv in midia.items()) + '}')
html = html.replace('<script src="js/gsap.min.js"></script>', pre + '<script src="js/gsap.min.js"></script>', 1)
html = re.sub(r'<script src="(js/[^"]+)"></script>', js, html)
html = html.replace('href="favicon.svg"', 'href="data:image/svg+xml;base64,%s"' % b64(open(os.path.join(AQUI, 'favicon.svg'), 'rb').read()))
html = re.sub(r'<meta property="og:image"[^>]*>\n?', '', html)
open(saida, 'w', encoding='utf-8').write(html)
print(saida, os.path.getsize(saida) // 1024, 'KB')
