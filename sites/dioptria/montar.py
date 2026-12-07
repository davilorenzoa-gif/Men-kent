#!/usr/bin/env python3
"""Gera dioptria-arquivo-unico.html: fotos e fontes dentro do HTML (abre offline no celular).

  python3 sites/dioptria/montar.py

As fotos entram como data URL nas strings do objeto FOTOS (o site carrega com <img>,
nunca com fetch: fetch de data URL é bloqueado no app, lição no gudev/05).
"""
import base64, os, re, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36"}
html = open(os.path.join(AQUI, "index.html"), encoding="utf-8").read()

MIME = {"webp": "image/webp", "png": "image/png", "jpg": "image/jpeg"}
def foto(m):
    caminho = m.group(1)
    dados = open(os.path.join(AQUI, caminho), "rb").read()
    return "'data:%s;base64,%s'" % (MIME[caminho.rsplit(".", 1)[1]], base64.b64encode(dados).decode())
html, n = re.subn(r"'(img/[\w.-]+)'", foto, html)

m = re.search(r'<link href="(https://fonts\.googleapis\.com/css2[^"]+)" rel="stylesheet">', html)
css = urllib.request.urlopen(urllib.request.Request(m.group(1).replace("&amp;", "&"), headers=UA), timeout=30).read().decode()
blocos = []
for subset, bloco in re.findall(r"/\* ([\w-]+) \*/\s*(@font-face\s*\{[^}]*\})", css):
    if subset != "latin":
        continue
    url = re.search(r"url\((https://[^)]+)\)", bloco).group(1)
    dados = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
    blocos.append(bloco.replace(url, "data:font/woff2;base64," + base64.b64encode(dados).decode()))
html = html.replace(m.group(0), "<style>\n" + "\n".join(blocos) + "\n</style>")
html = re.sub(r'<link rel="preconnect"[^>]*>\n?', "", html)

saida = os.path.join(AQUI, "dioptria-arquivo-unico.html")
open(saida, "w", encoding="utf-8").write(html)
print(n, "fotos,", len(blocos), "fontes,", round(len(html.encode()) / 1024), "KB ->", saida)
