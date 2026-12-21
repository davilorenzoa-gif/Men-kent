"""RESPIGA · gera a prévia num arquivo só (abre offline e no app do celular).
Uso: python3 montar.py [saida.html]   (padrão: respiga-arquivo-unico.html)
Antes, se mexeu em src/respiga.js: NODE_PATH=<pasta>/node_modules node build.mjs"""
import base64, re, sys
from pathlib import Path
AQUI = Path(__file__).parent
SAIDA = Path(sys.argv[1]) if len(sys.argv) > 1 else AQUI / 'respiga-arquivo-unico.html'
data = lambda mime, b: f'data:{mime};base64,' + base64.b64encode(b).decode()
html = (AQUI / 'index.html').read_text()
html = re.sub(r'url\((fonts/[\w.-]+\.woff2)\)', lambda m: 'url(' + data('font/woff2', (AQUI / m.group(1)).read_bytes()) + ')', html)
for tag, arq in [('<script defer src="modelo/cadeira.js"></script>', 'modelo/cadeira.js'), ('<script defer src="js/respiga.js"></script>', 'js/respiga.js')]:
    assert tag in html, tag
    html = html.replace(tag, '<script>' + (AQUI / arq).read_text().replace('</script', '<\\/script') + '</script>')
SAIDA.write_text(html)
print(SAIDA.name, f'{SAIDA.stat().st_size / 1e6:.2f} MB')
