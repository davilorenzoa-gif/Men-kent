#!/usr/bin/env python3
"""Gera o arquivo único da Vereda (abre offline e na prévia do app): fonte, fotos e o vídeo do topo entram dentro do HTML
como data:. Cada foto entra UMA vez: no código, cada caminho img/... aparece uma vez só (mapa ARQ no JS);
quem reaproveita a mesma foto usa data-usa="nome" e o JS copia o src.

Uso: python3 sites/vereda/ferramentas/montar.py [saida.html]
     (padrão: sites/vereda/vereda-arquivo-unico.html)
"""
import base64, pathlib, re, sys

R = pathlib.Path(__file__).resolve().parents[1]
SAIDA = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else R / 'vereda-arquivo-unico.html'
TIPOS = {'.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4'}
FORA = {'img/og.jpg'}  # só serve publicado (og:image precisa de URL de verdade)

html = (R / 'index.html').read_text(encoding='utf-8')
usados, vezes = {}, {}

# 1) tira o preload (no arquivo único não tem o que pré-carregar)
html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)

# 2) caminhos locais entre aspas ou dentro de url(...) viram data:
PADRAO = re.compile(r'''(?<=["'(])((?:img|fonts)/[\w\-./]+\.(?:webp|jpg|png|woff2|mp4))(?=["')])''')
def troca(m):
    rel = m.group(1)
    if rel in FORA: return rel
    f = R / rel
    if not f.exists(): raise SystemExit(f'faltando: {rel}')
    usados[rel] = f.stat().st_size
    vezes[rel] = vezes.get(rel, 0) + 1
    return f'data:{TIPOS[f.suffix]};base64,' + base64.b64encode(f.read_bytes()).decode()
html = PADRAO.sub(troca, html)

repetidos = {k: v for k, v in vezes.items() if v > 1}
if repetidos:
    print('ATENÇÃO: foto embutida mais de uma vez (use data-usa):', repetidos)
SAIDA.write_text(html, encoding='utf-8')
tam = SAIDA.stat().st_size
for rel, b in sorted(usados.items(), key=lambda x: -x[1]):
    print(f'  {b / 1024:7.0f} KB  {rel}')
print(f'{SAIDA.name}: {tam / 1024 / 1024:.2f} MB ({len(usados)} arquivos embutidos)')
if tam > 2.05 * 1024 * 1024:
    print('ATENÇÃO: passou de ~2 MB, a prévia do app pode não abrir')
