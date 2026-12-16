#!/usr/bin/env python3
"""Junta um HTML desta pasta num arquivo só (CSS, fontes e fotos dentro) pra abrir no celular.

Uso: python3 sites/pecai/cardapio/montar.py direcao.html saida.html [lado_max_px]
Fotos viram WebP (lado maior até 1000 px por padrão); PNG com transparência continua com alfa.
"""
import base64, io, os, re, sys
from PIL import Image

aqui = os.path.dirname(os.path.abspath(__file__))
ent, sai = sys.argv[1], sys.argv[2]
LADO = int(sys.argv[3]) if len(sys.argv) > 3 else 1000
html = open(os.path.join(aqui, ent), encoding='utf-8').read()

def uri(mime, dados):
    return 'data:%s;base64,%s' % (mime, base64.b64encode(dados).decode())

cache = {}
def foto(rel):
    if rel in cache:
        return cache[rel]
    im = Image.open(os.path.join(aqui, rel))
    im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
    im.thumbnail((LADO, LADO), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=82, method=6)
    cache[rel] = uri('image/webp', b.getvalue())
    return cache[rel]

def css(rel):
    txt = open(os.path.join(aqui, rel), encoding='utf-8').read()
    def fonte(m):
        return 'url(%s)' % uri('font/woff2', open(os.path.join(aqui, m.group(1)), 'rb').read())
    return re.sub(r'url\((fontes/[^)]+\.woff2)\)', fonte, txt)

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>%s</style>' % css(m.group(1)), html)
html = re.sub(r'src="(img/[^"]+)"', lambda m: 'src="%s"' % foto(m.group(1)), html)
html = re.sub(r"url\((img/[^)]+)\)", lambda m: 'url(%s)' % foto(m.group(1)), html)
open(os.path.join(aqui, sai), 'w', encoding='utf-8').write(html)
print(sai, round(os.path.getsize(os.path.join(aqui, sai)) / 1e6, 2), 'MB')
