#!/usr/bin/env python3
"""Gera o arquivo único da Aureon (abre offline e na prévia do app): fontes, fotos, HDRI, modelo 3D e o
decodificador entram dentro do HTML como data:. Cada arquivo entra UMA vez (o reflexo do carro e a foto
reserva do estúdio reaproveitam a mesma imagem pelo JS).

Uso: python3 sites/aureon/ferramentas/montar.py [saida.html]
     (padrão: sites/aureon/aureon-arquivo-unico.html)

Não usa fetch em data: (o app bloqueia, lição do Fio): o JS lê o modelo com atob quando a URL é data:.
"""
import base64, pathlib, re, sys

R = pathlib.Path(__file__).resolve().parents[1]
SAIDA = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else R / 'aureon-arquivo-unico.html'
TIPOS = {'.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.bin': 'application/octet-stream'}
FORA = {'img/og.jpg'}  # só serve publicado (og:image precisa de URL de verdade)

html = (R / 'index.html').read_text(encoding='utf-8')
usados, cache = {}, {}

def data_url(rel):
    if rel not in cache:
        f = R / rel
        cache[rel] = f'data:{TIPOS[f.suffix]};base64,' + base64.b64encode(f.read_bytes()).decode()
        usados[rel] = f.stat().st_size
    return cache[rel]

# 1) o decodificador do meshoptimizer vai inline
def inline(m):
    js = (R / m.group(1)).read_text(encoding='utf-8').replace('</script', '<\\/script')
    return f'<script>/* {m.group(1)} (MIT) */\n{js}\n</script>'
html = re.sub(r'<script src="(vendor/[^"]+\.js)"></script>', inline, html)

# 2) tira o preload (no arquivo único não tem o que pré-carregar)
html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)

# 3) caminhos locais entre aspas ou dentro de url(...) viram data:
PADRAO = re.compile(r'''(?<=["'(])((?:img|fonts|modelo)/[\w\-./]+\.(?:webp|jpg|png|woff2|bin))(?=["')])''')
def troca(m):
    rel = m.group(1)
    if rel in FORA: return rel
    if not (R / rel).exists(): raise SystemExit(f'faltando: {rel}')
    return data_url(rel)
html = PADRAO.sub(troca, html)

SAIDA.write_text(html, encoding='utf-8')
tam = SAIDA.stat().st_size
for rel, b in sorted(usados.items(), key=lambda x: -x[1]):
    print(f'  {b / 1024:7.0f} KB  {rel}')
print(f'{SAIDA.name}: {tam / 1024 / 1024:.2f} MB ({len(usados)} arquivos embutidos)')
if tam > 2.05 * 1024 * 1024:
    print('ATENÇÃO: passou de ~2 MB, a prévia do app pode não abrir')
