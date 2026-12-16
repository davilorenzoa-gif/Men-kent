"""MÃO FIRME · gera a prévia num arquivo só (abre offline e no app do celular).
Uso: python3 montar.py [saida.html]   (padrão: mao-firme-arquivo-unico.html)
Fotos são reduzidas só na prévia; os mapas da rosa e da pele vão sem perda (são dados, não foto)."""
import base64, io, json, re, sys
from pathlib import Path
from PIL import Image

AQUI = Path(__file__).parent
SAIDA = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI / 'mao-firme-arquivo-unico.html'
# largura máxima e qualidade por grupo (só na prévia)
REGRAS = [('img/folha-', 900, 55), ('img/estudio-', 1100, 58), ('img/pele.webp', 1000, 72),
          ('img/flash/', 440, 66), ('img/rosa.webp', 440, 66)]
SEM_PERDA = ('img/rosa-mapa.png', 'img/pele-mascara.png')

def webp(caminho):
    im = Image.open(AQUI / caminho)
    if caminho in SEM_PERDA:
        if caminho == 'img/rosa-mapa.png':  # mapa suave: reduz junto com a rosa (UV, não pixel)
            im = im.resize((440, round(im.height * 440 / im.width)), Image.BILINEAR)
        b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, exact=True, method=6)
        return 'image/webp', b.getvalue()
    larg, q = next(((l, q) for pre, l, q in REGRAS if caminho.startswith(pre)), (1200, 70))
    if im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, alpha_quality=55, method=6)
    return 'image/webp', b.getvalue()

def data(mime, bts): return f'data:{mime};base64,' + base64.b64encode(bts).decode()

html = (AQUI / 'index.html').read_text()
js = {n: (AQUI / 'js' / n).read_text() for n in ['gsap.min.js', 'ScrollTrigger.min.js', 'tinta.js', 'pele.js', 'site.js']}

# imagens citadas no HTML e no JS + as peças da bandeja
todos = set(re.findall(r'img/[\w/.-]+\.(?:webp|png)', html + js['tinta.js'] + js['pele.js'] + js['site.js']))
pecas = re.search(r'PECAS\s*=\s*\[([^\]]*)\]', js['pele.js']).group(1)
todos |= {f'img/flash/{k}.webp' for k in re.findall(r"'([\w-]+)'", pecas)}
mapa = {}
IGUAIS = {'img/rosa.webp': 'img/flash/rosa.webp'}  # mesma imagem, vai uma vez só
for c in sorted(todos - set(IGUAIS)):
    mime, b = webp(c); mapa[c] = data(mime, b)
agulha = (AQUI / 'img/rosa-agulha.json').read_text()

# json da agulha sem fetch (fetch de data URL é bloqueado no app)
js['pele.js'] = js['pele.js'].replace("fetch(A('img/rosa-agulha.json')).then(r => r.json())", 'Promise.resolve(window.__AGULHA)')
assert 'window.__AGULHA' in js['pele.js']

# fontes dentro do CSS
html = re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(' + data('font/woff2', (AQUI / m.group(1)).read_bytes()) + ')', html)
# scripts dentro do HTML
for n, src in js.items():
    tag = f'<script src="js/{n}"></script>'
    assert tag in html, tag
    html = html.replace(tag, '<script>' + src.replace('</script', '<\\/script') + '</script>')
pre = '<script>window.__IMG=' + json.dumps(mapa) + ';' + ''.join(f'__IMG[{json.dumps(a)}]=__IMG[{json.dumps(b)}];' for a, b in IGUAIS.items()) + 'window.__AGULHA=' + agulha.strip() + ';</script>'
html = html.replace('<script>', pre + '<script>', 1)
SAIDA.write_text(html)
print(SAIDA.name, f'{SAIDA.stat().st_size / 1e6:.2f} MB', len(mapa), 'imagens')
