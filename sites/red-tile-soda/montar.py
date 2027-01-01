"""Monta a página com as fontes embutidas.
  python3 montar.py                    -> index.html (vídeos e fotos pelos links originais)
  python3 montar.py --local <pasta>    -> prévia com a mídia ao lado (a pasta fica FORA do repo)
"""
import base64, pathlib, re, sys, urllib.parse, urllib.request
D = pathlib.Path(__file__).parent
html = (D / 'src/index.html').read_text()
faces = [('Newsreader', '400 600', 'newsreader'), ('Instrument Sans', '400 600', 'instrument-sans'), ('Gaegu', '400', 'gaegu')]
css = '\n'.join("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}"
                % (n, w, base64.b64encode((D / f'fonts/{f}.woff2').read_bytes()).decode()) for n, w, f in faces)
html = html.replace('/*FONTS*/', css)
if '--local' in sys.argv:
    out = pathlib.Path(sys.argv[sys.argv.index('--local') + 1]); (out / 'media').mkdir(parents=True, exist_ok=True)
    cdn = re.search(r"const CDN = '([^']+)'", html)[1]
    clips = re.findall(r"CDN \+ '(hf_[^']+\.mp4)'", html); pics = re.findall(r"still\('([^']+)'\)", html)
    px = lambda f: 'https://images.higgs.ai/?default=1&output=webp&url=' + urllib.parse.quote(cdn + f, safe='') + '&w=1080&q=85'
    for url, nome in [(cdn + clips[0], 'a.mp4'), (cdn + clips[1], 'b.mp4'), (px(pics[0]), 'empty.webp'), (px(pics[1]), 'full.webp')]:
        p = out / 'media' / nome
        if not p.exists():
            p.write_bytes(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})).read())
    html = re.sub(r'/\*ASSETS\*/.*?/\*END\*/', "{ clips: ['media/a.mp4', 'media/b.mp4'], empty: 'media/empty.webp', full: 'media/full.webp', sheets: 'f/' }", html, flags=re.S)
    (out / 'index.html').write_text(html)
else:
    (D / 'index.html').write_text(html)
