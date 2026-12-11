#!/usr/bin/env python3
"""Prévia do ORBIT AUDIO num HTML só (JS, CSS, fontes latinas, pôsteres, fotos e vídeos leves embutidos).
Uso (de dentro de sites/orbit-audio):  python3 scripts/single_file.py orbit-audio-arquivo-unico.html
Sem fetch de nada: os vídeos vão como data URL no src (o app bloqueia connect-src, não media-src).
"""
import base64, os, re, subprocess, sys, json

out = sys.argv[1] if len(sys.argv) > 1 else 'orbit-audio-arquivo-unico.html'
subprocess.run('SINGLE=1 npx vite build --outDir dist-single --emptyOutDir', shell=True, check=True, stdout=subprocess.DEVNULL)
D = 'dist-single'
html = open(f'{D}/index.html', encoding='utf-8').read()
b64 = lambda mime, data: f'data:{mime};base64,' + base64.b64encode(data).decode()

css_href = re.search(r'<link rel="stylesheet"[^>]*href="\./(assets/[^"]+\.css)"[^>]*>', html)
css = open(f'{D}/{css_href.group(1)}', encoding='utf-8').read()
def font_face(m):
    block = m.group(0)
    f = re.search(r'url\(\.?/?([^)]+\.woff2)\)', block)
    if not f or '-latin-wght' not in f.group(1):
        return ''
    data = open(os.path.join(D, 'assets', os.path.basename(f.group(1))), 'rb').read()
    return block.replace(f.group(0), f'url({b64("font/woff2", data)})')
css = re.sub(r'@font-face\{[^}]*\}', font_face, css)
html = html.replace(css_href.group(0), '<style>' + css + '</style>')

A = 'public/assets'
emb = {}
files = sorted(os.listdir(A)) + ['tunnel/' + t for t in sorted(os.listdir(f'{A}/tunnel'))]
for f in files:
    if f == 'particles-src.jpg' or f.startswith('tunnel/'):
        # amostragem das partículas é de 560 px e o túnel usa textura pequena: reduz só aqui
        from PIL import Image
        import io
        im = Image.open(f'{A}/{f}').convert('RGB')
        im.thumbnail((600, 600) if f.startswith('p') else (360, 360))
        buf = io.BytesIO()
        if f.startswith('p'):
            im.save(buf, 'JPEG', quality=72); emb[f] = b64('image/jpeg', buf.getvalue())
        else:
            im.save(buf, 'WEBP', quality=42); emb[f] = b64('image/webp', buf.getvalue())
        continue
    if f == 'logo-close.webp' or f.startswith('detail-'):
        continue  # não usados na página
    if f.endswith('.webp'):
        emb[f] = b64('image/webp', open(f'{A}/{f}', 'rb').read())
    elif f.endswith('-m.mp4'):
        # versão ainda mais leve só pra prévia de arquivo único (limite ~2 MB do app)
        # (o fundo ambiente e o close do logo descem pra 480 px; os outros ficam como estão)
        src = f'{A}/{f}'
        if f.startswith(('ambient', 'logo-reveal')):
            src = f'{D}/{f}'
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{A}/{f}', '-an', '-vf', 'scale=480:-2', '-c:v', 'libx264', '-crf', '36', '-preset', 'slow', '-pix_fmt', 'yuv420p', src], check=True)
        emb[f] = b64('video/mp4', open(src, 'rb').read())
html = html.replace('<head>', '<head>\n<script>window.__ORBIT=' + json.dumps(emb) + '</script>', 1)
html = html.replace('href="./favicon.svg"', 'href="' + b64('image/svg+xml', open('public/favicon.svg', 'rb').read()) + '"')

js_tag = re.search(r'<script type="module" crossorigin src="\./(assets/[^"]+\.js)"></script>', html)
js = open(f'{D}/{js_tag.group(1)}', encoding='utf-8').read().replace('</script', '<\\/script')
html = html.replace(js_tag.group(0), '')
html = html.replace('</body>', '<script type="module">' + js + '</script>\n</body>')
open(out, 'w', encoding='utf-8').write(html)
print(out, round(os.path.getsize(out) / 1024), 'KB')
