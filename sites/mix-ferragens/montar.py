"""MIX · prévia num arquivo só (abre offline e no app). Uso: python3 montar.py [saida.html]"""
import base64, re, sys
from pathlib import Path
A = Path(__file__).parent; S = Path(sys.argv[1]) if len(sys.argv) > 1 else A / 'mix-ferragens-arquivo-unico.html'
T = {'.woff2': 'font/woff2', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.webp': 'image/webp'}
b = lambda p: f'data:{T[Path(p).suffix]};base64,' + base64.b64encode((A / p).read_bytes()).decode()
h = (A / 'index.html').read_text()
h = re.sub(r'<link rel="preload"[^>]*>\n', '', h)
h = re.sub(r'url\(((?:fonts|midia)/[\w.-]+)\)', lambda m: f'url({b(m[1])})', h)
h = re.sub(r'(src|poster)="(midia/[\w.-]+)"', lambda m: f'{m[1]}="{b(m[2])}"', h)
h, n = re.subn(r'<script defer src="(js/app.js)"></script>', lambda m: '<script>' + (A / m[1]).read_text().replace('</script', '<\\/script') + '</script>', h)
assert n == 1; S.write_text(h); print(S.name, f'{S.stat().st_size / 1e6:.2f} MB')
