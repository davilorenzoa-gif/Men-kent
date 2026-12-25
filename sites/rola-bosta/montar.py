"""ROLA-BOSTA · prévia num arquivo só (abre offline e no app do celular). Uso: python3 montar.py [saida.html]
Antes, se mexeu em src/: NODE_PATH=<pasta com three e esbuild>/node_modules node build.mjs"""
import base64, re, sys
from pathlib import Path
A = Path(__file__).parent; S = Path(sys.argv[1]) if len(sys.argv) > 1 else A / 'rola-bosta-arquivo-unico.html'
h = (A / 'index.html').read_text()
h = re.sub(r'url\((fonts/[\w.-]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((A / m[1]).read_bytes()).decode() + ')', h)
h, n = re.subn(r'<script defer src="([\w/.-]+)"></script>', lambda m: '<script>' + (A / m[1]).read_text().replace('</script', '<\\/script') + '</script>', h)
assert n == 5; S.write_text(h); print(S.name, f'{S.stat().st_size / 1e6:.2f} MB')
