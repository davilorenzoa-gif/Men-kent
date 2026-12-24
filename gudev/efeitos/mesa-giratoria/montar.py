# Gera mesa-giratoria-arquivo-unico.html (fotos, madeira e fontes dentro). python3 montar.py
import base64, json, re, pathlib
A = pathlib.Path(__file__).parent; h = (A / 'index.html').read_text()
b = lambda p, t: f'data:{t};base64,' + base64.b64encode((A / p).read_bytes()).decode()
fotos = {i: b(f'img/{i}.webp', 'image/webp') for i in re.findall(r"\{id:'(\w+)'", h)}
h = h.replace('img/${p.id}.webp', '${F[p.id]}').replace('/* ===== TROQUE AQUI', 'const F = ' + json.dumps(fotos) + ';\n/* ===== TROQUE AQUI', 1)
h = h.replace('img/madeira.webp', b('img/madeira.webp', 'image/webp'))
h = re.sub(r'fontes/[\w-]+\.woff2', lambda m: b(m[0], 'font/woff2'), h)
assert 'img/' not in re.sub(r'data:[^"\')]+', '', h)
o = A / 'mesa-giratoria-arquivo-unico.html'; o.write_text(h); print(o.stat().st_size // 1024, 'KB')
