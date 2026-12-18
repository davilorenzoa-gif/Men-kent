"""FACEIRA · gera a prévia num arquivo só (abre offline e no app do celular).
Uso: python3 montar.py [saida.html]   (padrão: faceira-arquivo-unico.html)
Antes, se mexeu em src/app.js: NODE_PATH=<pasta>/node_modules node build.mjs"""
import base64, io, json, re, sys
from pathlib import Path
from PIL import Image

AQUI = Path(__file__).parent
SAIDA = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI / 'faceira-arquivo-unico.html'
def data(mime, b): return f'data:{mime};base64,' + base64.b64encode(b).decode()
def webp(c):
    im = Image.open(AQUI / c); im.thumbnail((760, 760), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=68, alpha_quality=70, method=6); return data('image/webp', b.getvalue())

html = (AQUI / 'index.html').read_text()
js = (AQUI / 'js/app.js').read_text()
# imagens do HTML vão direto no src; as do JS (flash dos sabores) vão em window.__IMG
for c in sorted(set(re.findall(r'src="(img/[\w/.-]+\.webp)"', html))):
    html = html.replace(f'src="{c}"', f'src="{webp(c)}"')
nomes = re.findall(r"img: '(\w+)'", (AQUI / 'src/app.js').read_text())
mapa = {f'img/flash/{n}.webp': webp(f'img/flash/{n}.webp') for n in nomes}
html = re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(' + data('font/woff2', (AQUI / m.group(1)).read_bytes()) + ')', html)
tag = '<script src="js/app.js"></script>'
assert tag in html
html = html.replace(tag, '<script>window.__IMG=' + json.dumps(mapa) + '</script><script>' + js.replace('</script', '<\\/script') + '</script>')
SAIDA.write_text(html)
print(SAIDA.name, f'{SAIDA.stat().st_size / 1e6:.2f} MB', len(mapa), 'imagens no JS')
