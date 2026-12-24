"""Prévia num arquivo só (abre offline e no app). Uso: NODE_PATH=... node build.mjs && python3 montar.py"""
import base64, re
from pathlib import Path
A = Path(__file__).parent; h = (A / 'index.html').read_text()
h = re.sub(r'url\((fonts/[\w.-]+)\)', lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((A / m[1]).read_bytes()).decode() + ')', h)
t = "<script>addEventListener('load', () => setTimeout(() => { const s = document.createElement('script'); s.src = 'js/varal.js'; document.body.append(s); }, 60));</script>"; assert t in h
h = h.replace(t, '<script>' + (A / 'js/varal.js').read_text().replace('</script', '<\\/script') + '</script>')
S = A / 'varal-claude-arquivo-unico.html'; S.write_text(h); print(S.name, round(S.stat().st_size / 1e6, 2), 'MB')
