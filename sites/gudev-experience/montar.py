#!/usr/bin/env python3
"""Gera gudev-experience-arquivo-unico.html: tudo dentro de um HTML só (pra abrir no celular).
Fontes, fotos e o modelo 3D entram como base64 UMA vez; o Three.js entra como script
que só define window.GuDev3D; a cena só monta quando o site pede (no site normal, js/cena3d.js baixa sob demanda).
Uso: python3 montar.py   (depois de node build.mjs)"""
import base64, json, os, re
aqui = os.path.dirname(os.path.abspath(__file__))
ler = lambda c: open(os.path.join(aqui, c), 'rb').read()
MIME = {'webp': 'image/webp', 'woff2': 'font/woff2', 'svg': 'image/svg+xml', 'jpg': 'image/jpeg'}
uri = lambda c: 'data:%s;base64,%s' % (MIME[c.rsplit('.', 1)[1]], base64.b64encode(ler(c)).decode())

html = ler('index.html').decode()
css = ler('css/site.css').decode()
css = re.sub(r'url\(\.\./(fonts/[\w\-.]+\.woff2)\)', lambda m: 'url(%s)' % uri(m.group(1)), css)
html = re.sub(r'<!--css-->.*?<!--/css-->', lambda m: '<style>%s</style>' % css, html, flags=re.S)
html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)
html = html.replace('href="favicon.svg"', 'href="%s"' % uri('favicon.svg'))
# pôster: no arquivo único fica só WebP (celular e computador)
html = re.sub(r'<picture class="heroi-poster" data-poster>.*?</picture>',
              '<picture class="heroi-poster" data-poster><source media="(max-aspect-ratio: 9/10)" srcset="%s">'
              '<img src="%s" width="1920" height="1080" alt="Logo da GuDev em 3D: o Gu em cromo, o Dev em laranja anodizado e o cursor aceso, sobre um piso escuro que reflete as letras." fetchpriority="high"></picture>'
              % (uri('img/poster-mobile.webp'), uri('img/poster-desktop.webp')), html, flags=re.S)
# fotos usadas pelo JS: mapa window.__ASSET
fotos = ['img/poster-desktop.webp', 'img/poster-mobile.webp'] + sorted('img/' + f for f in os.listdir(os.path.join(aqui, 'img')) if f.startswith('site-'))
mapa = {f: uri(f) for f in fotos}
glb = base64.b64encode(ler('modelo/gudev-logo.glb')).decode()
cena = ler('js/cena3d.js').decode().replace('</script', '<\\/script')
main = ler('js/main.js').decode().replace('</script', '<\\/script')
import re
html = re.sub(r'<!--main-->[\s\S]*?<!--/main-->', lambda m: '%%MAIN%%', html)
assert '%%MAIN%%' in html
html = html.replace('%%MAIN%%',
                    '<script>window.__ASSET=%s;window.__GLB_B64="%s";</script>\n'
                    '<script>%s</script>\n<script>%s</script>'
                    % (json.dumps(mapa), glb, cena, main))
saida = os.path.join(aqui, 'gudev-experience-arquivo-unico.html')
open(saida, 'w', encoding='utf-8').write(html)
print('ok', saida, '%.2f MB' % (os.path.getsize(saida) / 1e6))
