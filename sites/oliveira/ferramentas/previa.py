#!/usr/bin/env python3
"""Prévia da Oliveira num arquivo só (abre no celular sem internet: app, WhatsApp, e-mail).

Uso (da raiz do repositório):
  python3 sites/oliveira/ferramentas/previa.py [saida.html]
  (padrão: sites/oliveira/oliveira-arquivo-unico.html)

O que faz:
  1. copia o site pra uma pasta temporária e diminui as fotos (o site original não muda);
  2. cada foto entra UMA vez num mapa (window.__IMG) e as tags apontam pra ele (data-a):
     a mesma foto aparece em vários lugares (vitrine, galeria, cardápio, 3D) e embutir em cada
     um estouraria o tamanho; as fotos que o JS monta usam F(caminho), que lê o mesmo mapa;
  3. roda gudev/ferramentas/previa_embutida.py (fontes, GSAP/Lenis com SRI conferido, js/cena3d.js).
Meta: ~2 MB, que é o que a prévia do app abre.
"""
import base64, json, os, re, shutil, subprocess, sys, tempfile
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(AQUI)
RAIZ = os.path.dirname(os.path.dirname(SITE))
saida = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(SITE, 'oliveira-arquivo-unico.html')

# largura e qualidade de cada foto na prévia (o resto: 560 px, q 66)
TAM = {
    'selo': (768, 82), 'forno-mesa': (1000, 56), 'forno-pizza': (768, 74), 'forno-pizza-h': (256, 80),
    'topo-pao': (560, 72), 'topo-pizza': (480, 72), 'padaria-trigo': (900, 56), 'logo': (256, 82),
    'pizza-tabua': (760, 60), 'cesta-paes': (700, 60), 'paes-baguete': (640, 62),
}

with tempfile.TemporaryDirectory() as tmp:
    dst = os.path.join(tmp, 'oliveira')
    shutil.copytree(SITE, dst, ignore=shutil.ignore_patterns('ferramentas', 'node_modules', 'src', '*-arquivo-unico.html', 'og.jpg'))
    pasta_img = os.path.join(dst, 'img')
    mapa = {}
    for f in sorted(os.listdir(pasta_img)):
        nome, ext = os.path.splitext(f)
        if ext != '.webp':
            continue
        larg, q = TAM.get(nome, (720 if nome.startswith('cat-') else 640, 66 if not nome.startswith('cat-') else 70))
        im = Image.open(os.path.join(pasta_img, f))
        if im.width > larg:
            im = im.resize((larg, round(larg * im.height / im.width)), Image.LANCZOS)
        p = os.path.join(pasta_img, f)
        im.save(p, 'WEBP', quality=q, method=6)
        mapa['img/' + f] = 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
    html = open(os.path.join(dst, 'index.html'), encoding='utf-8').read()
    usados = set(re.findall(r'img/[\w.-]+\.webp', html))
    mapa = {k: v for k, v in mapa.items() if k in usados}
    print('fotos no mapa:', len(mapa), sum(len(v) for v in mapa.values()) // 1024, 'KB')
    # tags: src/href="img/x.webp" -> data-a (o JS do topo põe o data URI de volta)
    def troca(m):
        attr, caminho = m.group(1), m.group(2)
        if caminho not in mapa:
            return m.group(0)
        return f'{attr}="data:image/gif;base64,R0lGODlhAQABAAAAACw=" data-a="{caminho}"'
    html = re.sub(r'\b(src|href)="(img/[\w.-]+\.webp)"', troca, html)
    html = re.sub(r'<link rel="preload" href="fonts/[^"]+"[^>]*>\n?', '', html)
    favicon = 'data:image/png;base64,' + base64.b64encode(open(os.path.join(dst, 'favicon-32.png'), 'rb').read()).decode()
    html = html.replace('href="favicon-32.png"', f'href="{favicon}"').replace('<link rel="apple-touch-icon" href="apple-touch-icon.png">\n', '')
    carga = '<script>window.__IMG=' + json.dumps(mapa) + ';</script>\n'
    aplica = ('<script>/* prévia: põe as fotos do mapa nas tags */(function(){var I=window.__IMG;'
              'document.querySelectorAll("[data-a]").forEach(function(e){var v=I[e.getAttribute("data-a")];if(!v)return;'
              'e.setAttribute(e.tagName.toLowerCase()==="image"?"href":"src",v);});})();</script>\n')
    html = html.replace('</head>', carga + '</head>', 1)
    html = html.replace('<script src="https://cdnjs', aplica + '<script src="https://cdnjs', 1)
    open(os.path.join(dst, 'index.html'), 'w', encoding='utf-8').write(html)
    subprocess.run([sys.executable, os.path.join(RAIZ, 'gudev/ferramentas/previa_embutida.py'), dst, saida], check=True)
print('prévia:', saida, os.path.getsize(saida) // 1024, 'KB')
