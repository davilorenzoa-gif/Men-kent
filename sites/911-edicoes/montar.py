#!/usr/bin/env python3
"""Gera 911-edicoes-arquivo-unico.html com fotos, fontes e scripts DENTRO, sem reduzir a resolução
(o arquivo_unico.py padrão corta as fotos em 560 px; aqui o Davi pediu nada de imagem fraca)."""
import base64, os, re
aqui = os.path.dirname(os.path.abspath(__file__))
ler = lambda c: open(os.path.join(aqui, c), 'rb').read()
mime = {'webp': 'image/webp', 'woff2': 'font/woff2', 'jpg': 'image/jpeg', 'png': 'image/png'}
uri = lambda c: 'data:%s;base64,%s' % (mime[c.rsplit('.', 1)[1]], base64.b64encode(ler(c)).decode())
html = ler('index.html').decode()
def troca_caminhos(txt):
    return re.sub(r'(?<![\w/])((?:img|fonts)/[\w\-.]+\.(?:webp|woff2|jpg|png))', lambda m: uri(m.group(1)), txt)
def script(m):
    src = m.group(1)
    js = ler(src).decode()
    if src.endswith('site.js'): js = troca_caminhos(js)
    return '<script>' + js.replace('</script', '<\\/script') + '</script>'
html = re.sub(r'<script src="([^"]+)"></script>', script, html)
html = troca_caminhos(html)
saida = os.path.join(aqui, '911-edicoes-arquivo-unico.html')
open(saida, 'w', encoding='utf-8').write(html)
print(saida, round(os.path.getsize(saida) / 1024 / 1024, 2), 'MB')
