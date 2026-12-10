#!/usr/bin/env python3
"""Prévia da Drive Burguer num arquivo só (pra abrir no celular, sem internet).

Uso (da raiz do repositório):
  python3 sites/drive-burguer/ferramentas/previa.py [saida.html]
  (padrão: sites/drive-burguer/drive-burguer-arquivo-unico.html)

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
saida = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(SITE, 'drive-burguer-arquivo-unico.html')

# largura máxima de cada foto na prévia (o resto fica em 720 px)
LARGURA = {'tela-burger': 1000, 'og': 0}

with tempfile.TemporaryDirectory() as tmp:
    dst = os.path.join(tmp, 'drive-burguer')
    shutil.copytree(SITE, dst, ignore=shutil.ignore_patterns('ferramentas', '*-arquivo-unico.html'))
    for f in os.listdir(os.path.join(dst, 'img')):
        if not f.endswith('.webp') or f.startswith('og'):
            continue
        p = os.path.join(dst, 'img', f)
        im = Image.open(p)
        w = LARGURA.get(f[:-5], 760 if f.startswith('q-') else 520 if f.startswith('r-') else 720)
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
    html = html.replace('href="privacidade.html"', 'href="https://proposta-drive-burguer.netlify.app/privacidade.html" target="_blank" rel="noopener"')
    open(idx, 'w', encoding='utf-8').write(html)
    subprocess.run([sys.executable, os.path.join(RAIZ, 'gudev', 'ferramentas', 'previa_embutida.py'), dst, saida], check=True)
print('%s: %.2f MB' % (saida, os.path.getsize(saida) / 1e6))
