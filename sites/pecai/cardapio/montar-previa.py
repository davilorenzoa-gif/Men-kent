#!/usr/bin/env python3
"""Junta o cardápio impresso num HTML só (fotos menores, fontes e dados dentro) pra ver no celular.
Uso: python3 montar-previa.py [saida.html]   (padrão: cardapio-previa-arquivo-unico.html)
É só prévia de tela: pra imprimir, use os PDFs do gerar-pdf.js (fotos em resolução cheia)."""
import base64, io, json, os, re, sys
from PIL import Image
raiz = os.path.dirname(os.path.abspath(__file__))
saida = sys.argv[1] if len(sys.argv) > 1 else os.path.join(raiz, 'cardapio-previa-arquivo-unico.html')
def uri(b, mime): return f'data:{mime};base64,' + base64.b64encode(b).decode()
def img(rel, lado=760, q=70):
    im = Image.open(os.path.join(raiz, rel)); im.thumbnail((lado, lado), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=q, method=6); return uri(buf.getvalue(), 'image/webp')
html = open(os.path.join(raiz, 'cardapio.html'), encoding='utf-8').read()
css = open(os.path.join(raiz, 'impresso.css'), encoding='utf-8').read()
css = re.sub(r'url\((fontes/[^)]+)\)', lambda m: 'url(' + uri(open(os.path.join(raiz, m.group(1)), 'rb').read(), 'font/woff2') + ')', css)
html = html.replace('<link rel="stylesheet" href="impresso.css">', '<style>' + css + '</style>')
arq = {}
html_fonte = open(os.path.join(raiz, 'cardapio.html'), encoding='utf-8').read()
dados_fonte = open(os.path.join(raiz, 'dados/cardapio.json'), encoding='utf-8').read()
for f in sorted(os.listdir(os.path.join(raiz, 'img/fotos'))):
    if f.startswith(('f-salgados-mesa', 'f-tigela-morango', 'g-pote')): continue  # sem uso (o 2 L usa img/pote-2l.webp)
    nome = f.rsplit('.', 1)[0]
    if ("'" + nome + "'") not in html_fonte and ('"' + nome + '"') not in dados_fonte: continue  # foto que nenhuma página usa
    lado = 820 if f.startswith(('f-barca', 'loja', 'f-copo-morango', 'f-banana-split')) else 500
    arq['img/fotos/' + f] = img('img/fotos/' + f, lado, 60)
for f in sorted(os.listdir(os.path.join(raiz, 'img/comp'))):
    arq['img/comp/' + f] = img('img/comp/' + f, 200, 72)
for f in ['img/logo-capa.webp', 'img/pote-1l.webp', 'img/pote-2l.webp', 'img/copo-p.webp', 'img/copo-m.webp', 'img/copo-g.webp']: arq[f] = img(f, 380 if 'copo-' in f else 700, 80)
dados = json.load(open(os.path.join(raiz, 'dados/cardapio.json'), encoding='utf-8'))
inj = '<script>window.CARDAPIO=' + json.dumps(dados, ensure_ascii=False) + ';window.ARQ=' + json.dumps(arq) + ';</script>\n<script>\n(function(){'
assert '<script>\n(function(){' in html
html = html.replace('<script>\n(function(){', inj, 1)
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1048576, 2), 'MB')
