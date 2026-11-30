"""Prepara as fotos baixadas para o filme: 16:9 (retratos ganham fundo desfocado), 2560 px, JPEG,
mapa de profundidade (Depth Anything V2) e o arquivo de créditos (creditos.js).
Uso: python3 prep_fotos.py <pasta_originais> <modelo_profundidade.onnx>
"""
import sys, os, json, html, subprocess
from PIL import Image, ImageFilter, ImageOps, ImageEnhance

orig, modelo = sys.argv[1], sys.argv[2]
aqui = os.path.dirname(os.path.abspath(__file__))
dst = os.path.join(aqui, 'assets', 'fotos'); os.makedirs(dst, exist_ok=True)
# retrato: lado em que a foto fica (o texto entra do outro lado)
LADO = {'ebola': .70, 'phumzile': .70, 'shakahola': .68, 'barro': .66, 'solar2': .68}
ALTURA = {'ebola': .66}   # fração da altura ocupada pelo retrato (foto pequena fica menor, sem perder nitidez)
# recortes: Joanesburgo sem o carro; mina de coltan sem a legenda do relatório
RECORTE = {'joburg': (.20, .02, 1.0, .64), 'coltan': (0, 0, 1, .965), 'berlim': (0, 0, 1, .955)}
feitas = []
for f in sorted(os.listdir(orig)):
    if not f.endswith('.jpg'): continue
    k = f[:-4]; im = ImageOps.exif_transpose(Image.open(os.path.join(orig, f))).convert('RGB')
    if k in RECORTE:   # (esq, topo, dir, baixo) em fração da foto
        a, b, c, d = RECORTE[k]; im = im.crop((int(a * im.width), int(b * im.height), int(c * im.width), int(d * im.height)))
    W, H = 2560, 1440
    if im.width / im.height < 1.25:     # retrato ou quase quadrado → fundo desfocado
        bg = ImageOps.fit(im, (W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(42))
        bg = ImageEnhance.Brightness(bg).enhance(.42)
        h = int(H * ALTURA.get(k, .94)); w = int(im.width * h / im.height)
        fg = im.resize((w, h), Image.LANCZOS)
        cx = int(W * LADO.get(k, .66)); x = min(W - w - 40, max(40, cx - w // 2)); y = (H - h) // 2
        sh = Image.new('L', (W, H), 0); sh.paste(255, (x + 18, y + 24, x + w + 18, y + h + 24)); sh = sh.filter(ImageFilter.GaussianBlur(30))
        bg = Image.composite(Image.new('RGB', (W, H)), bg, sh.point(lambda v: v * .6))
        bg.paste(fg, (x, y)); out = bg
    else:
        out = im if im.width <= W else im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    p = os.path.join(dst, k + '.jpg'); out.save(p, quality=90); feitas.append(p)
    print('foto', k, out.size)
# profundidade
subprocess.run([sys.executable, os.path.join(aqui, 'profundidade.py'), modelo] + feitas, check=True)
# créditos
C = json.load(open(os.path.join(orig, '_creditos.json')))
NOMES = {'nairobi': 'Nairóbi', 'kinshasa': 'Kinshasa', 'sahara': 'Saara', 'mina': 'Mina de Musonoi', 'g20': 'Cúpula do G20', 'ua': 'Sede da União Africana',
         'ebola': 'Unidade de tratamento de ebola, Libéria', 'hiv': 'Oficina sobre HIV e tuberculose', 'navio': 'Canal de Suez', 'cartum': 'Cartum',
         'refugiados': 'Refugiados sudaneses em Adré', 'goma': 'Goma e lago Kivu', 'coltan': 'Mina artesanal de tântalo', 'sahel': 'Guesselbodi, Níger',
         'bamenda': 'Bamenda', 'joburg': 'Joanesburgo', 'union': 'Union Buildings', 'phumzile': 'Phumzile Mlambo-Ngcuka', 'shakahola': 'Rio Galana, Shakahola',
         'cairo': 'Anel Viário do Cairo', 'barro': 'Refrigerador de barro, Ouahigouya', 'lagos': 'Lagos', 'solar': 'Energia solar', 'saude': 'Agente de saúde', 'unsc': 'Conselho de Segurança da ONU',
         'berlim': 'Conferência de Berlim (ilustração, 1884)', 'tas': 'Tribunal Arbitral do Esporte', 'solar2': 'Sistema solar no Quênia'}
linhas = []
for k, c in C.items():
    a = c['artist'] or 'autor não identificado'
    linhas.append(f"{NOMES.get(k, k)}: {html.escape(a)} · {html.escape(c['lic'])}")
js = 'window.CREDITOS_FOTOS = ' + json.dumps(linhas, ensure_ascii=False) + ';\n'
open(os.path.join(aqui, 'creditos_fotos.js'), 'w').write(js)
print('créditos:', len(linhas))
