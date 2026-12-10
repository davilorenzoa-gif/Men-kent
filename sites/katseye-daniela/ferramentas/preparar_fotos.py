#!/usr/bin/env python3
"""Converte as fotos do Wikimedia Commons (licença livre) e grava img/fotos.js.
Uso: python3 sites/katseye-daniela/ferramentas/preparar_fotos.py <pasta-das-fotos-originais>
A pasta precisa de meta.json {arquivo: {licenca, autor}} (baixado junto com as fotos).
Edite a lista FOTOS abaixo: id, arquivo, recorte (x0,y0,x1,y1 em fração), uso no edit, posição.
"""
import json, os, sys
from PIL import Image, ImageOps
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
orig = sys.argv[1]
meta = json.load(open(os.path.join(orig, 'meta.json')))
FOTOS = json.load(open(os.path.join(raiz, 'ferramentas', 'fotos.json')))
saida = []
for f in FOTOS:
    im = ImageOps.exif_transpose(Image.open(os.path.join(orig, f['arquivo']))).convert('RGB')
    if 'recorte' in f:
        x0, y0, x1, y1 = f['recorte']; W, H = im.size
        im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
    im.thumbnail((f.get('max', 1000),) * 2, Image.LANCZOS)
    nome = 'img/%s.webp' % f['id']
    im.save(os.path.join(raiz, nome), 'WEBP', quality=f.get('q', 70), method=6)
    m = meta.get(f['arquivo'], {})
    cred = '%s, %s (Wikimedia Commons)' % (m.get('autor', '?'), m.get('licenca', '?'))
    saida.append({'id': f['id'], 'src': nome, 'alt': f['alt'], 'edit': f.get('edit', False), 'pos': f.get('pos', '50% 30%'), 'credito': cred})
    print(nome, im.size, os.path.getsize(os.path.join(raiz, nome)) // 1024, 'KB')
open(os.path.join(raiz, 'img', 'fotos.js'), 'w', encoding='utf-8').write('window.FOTOS_SITE = ' + json.dumps(saida, ensure_ascii=False, indent=1) + ';\n')
