#!/usr/bin/env python3
"""Gera lab-arquivo-unico.html: embute o kit e a fonte no index.html (abre offline, no celular)."""
import base64, pathlib
aqui = pathlib.Path(__file__).resolve().parent
s = (aqui / 'index.html').read_text()
kit = (aqui.parent / 'kit' / 'gudev-motion-kit.js').read_text().replace('</script', '<\\/script')
fonte = base64.b64encode((aqui / 'fonts' / 'roboto-flex.woff2').read_bytes()).decode()
s = s.replace('<script src="../kit/gudev-motion-kit.js"></script>', '<script>\n' + kit + '\n</script>')
s = s.replace('url(fonts/roboto-flex.woff2)', 'url(data:font/woff2;base64,' + fonte + ')')
assert '../kit' not in s and 'fonts/roboto' not in s
(aqui / 'lab-arquivo-unico.html').write_text(s)
print('ok', len(s) // 1024, 'KB')
