"""Mania de Churrasco! · estudo num arquivo só (abre offline e no app do celular). Uso: python3 montar.py [saida.html]
Antes, se mexeu em src/: NODE_PATH=<pasta com three@0.170 e esbuild>/node_modules node build.mjs · se mexeu no texto: python3 ferramentas/pagina.py"""
import base64, json, re, sys
from pathlib import Path
A = Path(__file__).parent; S = Path(sys.argv[1]) if len(sys.argv) > 1 else A / 'mania-de-churrasco-arquivo-unico.html'
b = lambda p, m: f'data:{m};base64,' + base64.b64encode((A / p).read_bytes()).decode()
h = (A / 'index.html').read_text()
h = re.sub(r'<link rel="preload"[^>]*>\n', '', h)
h = re.sub(r'url\((fonts/[\w.-]+)\)', lambda m: f'url({b(m[1], "font/woff2")})', h)
h = re.sub(r'url\((img/[\w.-]+)\)', lambda m: f'url({b(m[1], "image/webp")})', h)
# foto repetida (monte seu prato) usa a que já está na página
h = h.replace('id="fotoPrato" src="img/picanha.webp"', 'id="fotoPrato" src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA="')
h = re.sub(r'src="(img/[\w.-]+)"', lambda m: f'src="{b(m[1], "image/webp")}"', h)
tex = 'window.TEX=' + json.dumps({n: b(f'tex/{n}.webp', 'image/webp') for n in ('fogo', 'bola', 'crua')})
h, n = re.subn(r'<script defer src="js/app.js"></script>', lambda m: '<script>' + tex + '</script><script>' + (A / 'js/app.js').read_text().replace('</script', '<\\/script') + '</script>', h)
assert n == 1 and 'img/' not in re.sub(r'base64,[A-Za-z0-9+/=]+', '', h).replace('text/', ''), 'sobrou caminho'
S.write_text(h); print(S.name, f'{S.stat().st_size / 1e6:.2f} MB')
