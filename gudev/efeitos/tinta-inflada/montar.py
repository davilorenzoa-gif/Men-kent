#!/usr/bin/env python3
"""Monta gudev/efeitos/tinta-inflada.html (arquivo único, abre offline) a partir de fonte.html + assets/."""
import base64, pathlib
aqui = pathlib.Path(__file__).resolve().parent
def b64(nome, mime):
    return f"data:{mime};base64," + base64.b64encode((aqui / 'assets' / nome).read_bytes()).decode()
html = (aqui / 'fonte.html').read_text(encoding='utf-8')
trocas = {
    '__FONTE_BLACK__': b64('archivo-black-latin-400-normal.woff2', 'font/woff2'),
    '__FONTE_TEXTO__': b64('archivo-latin-500-normal.woff2', 'font/woff2'),
    '__FONTE_MONO__': b64('jetbrains-mono-latin-500-normal.woff2', 'font/woff2'),
    '__HDRI__': b64('studio-L.jpg', 'image/jpeg'),
}
for k, v in trocas.items():
    assert k in html, k
    html = html.replace(k, v)
saida = aqui.parent / 'tinta-inflada.html'
saida.write_text(html, encoding='utf-8')
print(saida, len(html) // 1024, 'KB')
