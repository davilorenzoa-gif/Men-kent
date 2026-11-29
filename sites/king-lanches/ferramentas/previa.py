#!/usr/bin/env python3
"""Prévia da King Lanches num arquivo só (pra abrir no celular, sem internet).

Uso (da raiz do repositório):
  python3 sites/king-lanches/ferramentas/previa.py [saida.html]
  (padrão: sites/king-lanches/king-lanches-arquivo-unico.html)

O que faz:
  1. copia o site pra uma pasta temporária e diminui as fotos (o site original não muda);
  2. tira o preload da fonte e embute favicon e ícone;
  3. roda gudev/ferramentas/previa_embutida.py (embute fotos, fontes e GSAP/Lenis, conferindo o SRI).
Meta: abaixo de ~2 MB, que é o que a prévia do app abre.
"""
import os, re, shutil, subprocess, sys, tempfile, base64
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(AQUI)
RAIZ = os.path.dirname(os.path.dirname(SITE))
saida = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(SITE, 'king-lanches-arquivo-unico.html')

# largura máxima de cada foto na prévia (o resto fica em 720 px)
LARGURA = {'hero-burger': 900, 'essencia-burger': 760, 'sabor-macro': 900, 'brasa-grelha': 900,
           'ed-alto': 680, 'ed-largo': 760,
           'v-frango-crispy': 480, 'v-king-magnifico': 480, 'v-king-pepper': 480, 'v-king-picanha': 480, 'v-king-carnivoro': 480}

with tempfile.TemporaryDirectory() as tmp:
    dst = os.path.join(tmp, 'king-lanches')
    shutil.copytree(SITE, dst, ignore=shutil.ignore_patterns('ferramentas', '*-arquivo-unico.html'))
    for f in os.listdir(os.path.join(dst, 'img')):
        if not f.endswith('.webp') or f == 'logo.webp':
            continue
        p = os.path.join(dst, 'img', f)
        im = Image.open(p)
        w = LARGURA.get(f[:-5], 720)
        if im.width > w:
            im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        if im.mode == 'RGBA':
            im.save(p, 'WEBP', quality=70, alpha_quality=80, method=6)
        else:
            im.convert('RGB').save(p, 'WEBP', quality=64, method=6)
    idx = os.path.join(dst, 'index.html')
    html = open(idx, encoding='utf-8').read()
    html = re.sub(r'<link rel="preload" as="font"[^>]*>\n?', '', html)
    for nome, mime in (('favicon-32.png', 'image/png'), ('apple-touch-icon.png', 'image/png')):
        dado = base64.b64encode(open(os.path.join(dst, nome), 'rb').read()).decode()
        html = html.replace('href="%s"' % nome, 'href="data:%s;base64,%s"' % (mime, dado))
    html = html.replace('href="privacidade.html"', 'href="https://proposta-king-lanches.netlify.app/privacidade.html" target="_blank" rel="noopener"')
    open(idx, 'w', encoding='utf-8').write(html)
    subprocess.run([sys.executable, os.path.join(RAIZ, 'gudev', 'ferramentas', 'previa_embutida.py'), dst, saida], check=True)
print('%s: %.2f MB' % (saida, os.path.getsize(saida) / 1e6))
