#!/usr/bin/env python3
"""Edit "Gabriela" (KATSEYE), 9:16, 146 bpm. Uso: edit.py <raiz> preview|render [ini fim]"""
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = sys.argv[1]; MODO = sys.argv[2]
W, H, FPS = 1080, 1920, 30
P = 60 / 146; B = lambda k: 0.205 + k * P
SRC = {
    'mv': 'src/aeri3lle__7518067176339754262.mp4',
    'zl': 'src/zara.moons_7566436951147040022.mp4',
    'ff': 'src/fragilefangs_7698388765479292191.mp4',
    'tf': 'src/that_one_felix_7700678809636408607.mp4',
    'bd': 'src/bellahan121_7707173183606033695.mp4',
}
# (inicio na música, fonte, segundo na fonte, centro x (0-1 da largura), modo, velocidade)
CORTES = [
    (0.000, 'mv', 289.2, .48, 'fitz', .6),
    (B(3), 'mv', 257.0, .5, 'crop', 1),
    (2.400, None, 0, 0, 'black', 1),
    (2.550, 'mv', 80.3, .5, 'crop', 1),
    (B(7), 'mv', 130.0, .47, 'crop', 1),
    (B(9), 'zl', 30.0, .5, 'crop', 1),
    (B(11), 'mv', 110.0, .70, 'crop', 1),
    (B(13), 'zl', 77.0, .5, 'crop', 1),
    (B(15), 'mv', 132.0, .5, 'crop', 1),
    (B(17), 'ff', 51.0, .5, 'crop', 1),
    (B(18), 'ff', 56.0, .5, 'crop', 1),
    (B(19), 'mv', 181.0, .5, 'crop', 1),
    (B(20), 'mv', 87.1, .33, 'crop', 1),
    (B(21.5), 'mv', 88.3, .5, 'crop', 1),
    (B(23), 'mv', 100.5, .5, 'crop', 1),
    (B(26), 'mv', 133.5, .5, 'crop', 1),
    (B(28), 'zl', 100.0, .5, 'crop', 1),
    (B(30), 'mv', 113.0, .5, 'crop', 1),
    (B(32), 'mv', 172.0, .5, 'crop', 1),
    (B(33), 'mv', 176.0, .5, 'crop', 1),
    (B(34), 'mv', 183.0, .5, 'crop', 1),
    (B(35), 'mv', 185.0, .5, 'crop', 1),
    (B(36), 'mv', 198.5, .27, 'crop', .8),
    (B(40), 'mv', 209.0, .5, 'crop', .8),
    (B(44), 'mv', 203.0, .5, 'crop', .8),
    (B(48), 'mv', 191.3, .5, 'crop', 1),
    (B(52), 'tf', 13.0, .5, 'crop', 1),
    (B(54), 'zl', 108.0, .5, 'crop', 1),
    (B(56), 'mv', 253.0, .5, 'crop', 1),
    (B(58), 'mv', 160.0, .5, 'crop', 1),
    (B(60), 'zl', 85.0, .5, 'crop', 1),
    (B(62), 'zl', 131.0, .5, 'crop', 1),
    (B(64), 'mv', 182.0, .5, 'crop', 1),
    (B(65), 'mv', 174.0, .5, 'crop', 1),
    (B(66), 'zl', 46.0, .5, 'crop', 1),
    (B(67), 'mv', 179.0, .5, 'crop', 1),
    (B(68), 'zl', 92.0, .5, 'crop', 1),
    (B(69), 'ff', 117.0, .5, 'crop', 1),
    (B(70), 'mv', 186.0, .5, 'crop', 1),
    (B(71), 'mv', 289.9, .48, 'fitz', .7),
]
FIM = 31.0
if os.path.exists(os.path.join(R, 'cortes.py')):
    exec(open(os.path.join(R, 'cortes.py')).read())


def tamanho(f):
    o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout
    return tuple(int(x) for x in o.strip().split(',')[:2])


def filtro(fonte, cx, modo):
    w, h = tamanho(os.path.join(R, SRC[fonte]))
    if modo == 'fit':
        return f'scale={W}:-2:flags=lanczos'
    if modo == 'fitz':
        z = .78; cw, ch = int(w * z) // 2 * 2, int(h * z) // 2 * 2
        x = int(min(max(cx * w - cw / 2, 0), w - cw)); y = int(min(max(.53 * h - ch / 2, 0), h - ch))
        return f'crop={cw}:{ch}:{x}:{y},scale={W}:{int(round(h * W / w / 2) * 2)}:flags=lanczos'
    cw = int(h * 9 / 16) // 2 * 2
    if cw > w: cw = w
    x = int(min(max(cx * w - cw / 2, 0), w - cw))
    sharp = ',unsharp=5:5:0.8' if h < 1000 else ''
    return f'crop={cw}:{h}:{x}:0,scale={W}:{H}:flags=lanczos{sharp}'


def ler(fonte, t0, n, cx, modo, vel, i=None):
    d = os.path.join(R, 'up', 'out', str(i))
    if i is not None and os.path.isdir(d):
        fs = sorted(os.listdir(d))
        if len(fs) >= n - 2:
            arr = np.stack([np.asarray(Image.open(os.path.join(d, f)).convert('RGB').resize((W, H), Image.LANCZOS)) for f in fs[:n]])
            if len(arr) < n: arr = np.concatenate([arr, np.repeat(arr[-1:], n - len(arr), 0)])
            return arr
    dur = n / FPS * vel + 0.2
    vf = filtro(fonte, cx, modo) + f',setpts=PTS/{vel},fps={FPS}'
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(dur), '-i', os.path.join(R, SRC[fonte]), '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    fw = W
    if modo in ('fit', 'fitz'):
        w, h = tamanho(os.path.join(R, SRC[fonte])); fh = int(round(h * W / w / 2) * 2)
    else:
        fh = H
    arr = np.frombuffer(raw, np.uint8)
    k = len(arr) // (fw * fh * 3)
    arr = arr[:k * fw * fh * 3].reshape(k, fh, fw, 3)
    if len(arr) < n:
        arr = np.concatenate([arr, np.repeat(arr[-1:], n - len(arr), 0)])
    return arr[:n]


def fit_quadro(q):
    """quadro horizontal no meio + fundo borrado e ampliado"""
    fh = q.shape[0]
    im = Image.fromarray(q)
    fundo = im.resize((int(W * H / fh), H), Image.BILINEAR)
    l = (fundo.width - W) // 2
    fundo = fundo.crop((l, 0, l + W, H)).filter(ImageFilter.GaussianBlur(40))
    fundo = Image.fromarray((np.asarray(fundo) * 0.45).astype(np.uint8))
    fundo.paste(im, (0, (H - fh) // 2))
    return np.asarray(fundo)


# ---------- texto ----------
FD = os.path.join(R, 'fonts')
def fonte(nome, tam, var=None):
    f = ImageFont.truetype(os.path.join(FD, nome), tam)
    if var: f.set_variation_by_name(var)
    return f

TEXTOS = []  # (ini, fim, texto, estilo)
def T(a, b, txt, est): TEXTOS.append((a, b, txt, est))
T(0.20, 1.40, "i'm begging you", 'letra')
T(2.55, 3.05, 'hands off', 'letra')
T(B(7), B(9), 'GABRIELA', 'gigante')
T(B(15), B(17), 'Gabriela', 'italico')
T(B(17), B(18), 'la', 'la1'); T(B(18), B(19), 'la la', 'la2'); T(B(19), B(20), 'la la la', 'la3')
T(B(21), B(23) - .05, 'back off', 'letra')
T(B(23), B(25) + .2, 'of my fella', 'letra')
T(B(26), B(28), 'GABRIELA', 'gigante')
T(B(32), B(33), 'la', 'la1'); T(B(33), B(34), 'la la', 'la2'); T(B(34), B(35), 'la la la', 'la3')
T(B(40) + .05, B(44) - .1, 'you can have', 'letra')
T(B(44), B(48) - .1, 'anyone else you want', 'letra')
T(B(48) + .05, B(52), "i'm begging you", 'letra')
T(B(52), B(54), 'hands off', 'letra')
T(B(58), B(60), 'GABRIELA', 'gigante')
T(B(65), B(66), 'la', 'la1'); T(B(66), B(67), 'la la', 'la2'); T(B(67), B(68), 'la la la', 'la3'); T(B(68), B(70), 'la la la la', 'la3')
T(B(71) + .25, FIM, 'KATSEYE', 'assinatura')

CACHE = {}
def camada_texto(txt, est):
    chave = (txt, est)
    if chave in CACHE: return CACHE[chave]
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if est == 'gigante':
        f = fonte('PlayfairDisplay-Italic[wght].ttf', 230, b'Black Italic')
        bb = d.textbbox((0, 0), txt, font=f); tw = bb[2] - bb[0]
        s = min(1, (W - 60) / tw)
        f = fonte('PlayfairDisplay-Italic[wght].ttf', int(230 * s), b'Black Italic')
        bb = d.textbbox((0, 0), txt, font=f)
        x = (W - (bb[2] - bb[0])) / 2 - bb[0]; y = H * .50 - (bb[3] - bb[1]) / 2 - bb[1]
        brilho = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(brilho).text((x, y), txt, font=f, fill=(255, 40, 80, 255))
        brilho = brilho.filter(ImageFilter.GaussianBlur(28))
        im = Image.alpha_composite(im, brilho); im = Image.alpha_composite(im, brilho)
        d = ImageDraw.Draw(im)
        d.text((x, y), txt, font=f, fill=(255, 245, 247, 255), stroke_width=3, stroke_fill=(200, 0, 40, 255))
    elif est == 'italico' or est == 'assinatura':
        tam = 170 if est == 'italico' else 120
        f = fonte('PlayfairDisplay-Italic[wght].ttf', tam, b'Bold Italic')
        bb = d.textbbox((0, 0), txt, font=f)
        x = (W - (bb[2] - bb[0])) / 2 - bb[0]; y = (H * .72 if est == 'italico' else H * .80) - bb[1]
        brilho = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(brilho).text((x, y), txt, font=f, fill=(255, 30, 90, 255))
        brilho = brilho.filter(ImageFilter.GaussianBlur(18))
        im = Image.alpha_composite(im, brilho); d = ImageDraw.Draw(im)
        d.text((x, y), txt, font=f, fill=(255, 240, 245, 255))
    elif est.startswith('la'):
        f = fonte('PlayfairDisplay-Italic[wght].ttf', 150, b'Black Italic')
        bb = d.textbbox((0, 0), txt, font=f)
        x = (W - (bb[2] - bb[0])) / 2 - bb[0]; y = H * .40 - bb[1]
        d.text((x, y), txt, font=f, fill=(255, 255, 255, 255), stroke_width=4, stroke_fill=(220, 0, 50, 255))
    else:  # letra
        f = fonte('Montserrat[wght].ttf', 66, b'ExtraBold')
        txt2 = txt.lower()
        bb = d.textbbox((0, 0), txt2, font=f)
        x = (W - (bb[2] - bb[0])) / 2 - bb[0]; y = H * .74 - bb[1]
        sombra = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sombra).text((x, y + 4), txt2, font=f, fill=(0, 0, 0, 200))
        sombra = sombra.filter(ImageFilter.GaussianBlur(8)); im = Image.alpha_composite(im, sombra); d = ImageDraw.Draw(im)
        d.text((x, y), txt2, font=f, fill=(255, 255, 255, 255))
    a = np.asarray(im).astype(np.float32) / 255
    CACHE[chave] = a
    return a


def comp(fundo, cam, esc=1.0, dx=0):
    if esc != 1.0 or dx:
        im = Image.fromarray((cam * 255).astype(np.uint8))
        nw, nh = int(W * esc), int(H * esc)
        im = im.resize((nw, nh), Image.BILINEAR)
        c = Image.new('RGBA', (W, H), (0, 0, 0, 0)); c.paste(im, ((W - nw) // 2 + int(dx), (H - nh) // 2))
        cam = np.asarray(c).astype(np.float32) / 255
    a = cam[..., 3:4]
    return fundo * (1 - a) + cam[..., :3] * 255 * a


rng = np.random.default_rng(7)
GRAO = [rng.normal(0, 7, (H // 2, W // 2, 1)).astype(np.float32) for _ in range(6)]
yy, xx = np.mgrid[0:H, 0:W]
VIN = (1 - 0.35 * (((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2) ** 1.4).clip(0.5, 1)[..., None].astype(np.float32)
del yy, xx

def efeitos(q, t, ini, n_corte, fonte_corte):
    q = q.astype(np.float32)
    dt = t - ini
    # soco de zoom no corte (depois do drop)
    if t >= B(7) - .01 and fonte_corte is not None and dt < .3 and n_corte not in (0,):
        s = 1 + 0.10 * (1 - dt / .3) ** 2
        im = Image.fromarray(q.clip(0, 255).astype(np.uint8)); nw, nh = int(W * s), int(H * s)
        im = im.resize((nw, nh), Image.BILINEAR); l, tp = (nw - W) // 2, (nh - H) // 2
        q = np.asarray(im.crop((l, tp, l + W, tp + H))).astype(np.float32)
    # RGB separado nos "la"
    for a, b, txt, est in TEXTOS:
        if est.startswith('la') and a <= t < b and t - a < .18:
            k = int(26 * (1 - (t - a) / .18))
            q[..., 0] = np.roll(q[..., 0], k, 1); q[..., 2] = np.roll(q[..., 2], -k, 1)
    # textos
    for a, b, txt, est in TEXTOS:
        if a <= t < b:
            cam = camada_texto(txt, est); u = t - a
            if est == 'gigante':
                esc = 1.35 - 0.35 * min(1, u / .12) + 0.04 * u
                tremor = (np.sin(t * 90) * 8) if u < .25 else 0
                q = comp(q, cam, esc, tremor)
            elif est.startswith('la'):
                q = comp(q, cam, 1.12 - 0.12 * min(1, u / .08))
            elif est in ('italico', 'assinatura'):
                al = min(1, u / .25); c2 = cam.copy(); c2[..., 3] *= al
                q = comp(q, c2, 1.0 + 0.03 * u)
            else:
                al = min(1, u / .08, (b - t) / .08); c2 = cam.copy(); c2[..., 3] *= max(0, al)
                q = comp(q, c2, 1.0, 0)
    # flash no drop e nos GABRIELA
    for fl in (B(7), B(26), B(58), 2.55):
        if 0 <= t - fl < .2:
            k = 1 - (t - fl) / .2
            q = q + (255 - q) * ((0.45 if fl == 2.55 else 0.85) * k * k)
    # cor: um pouco mais de vermelho e contraste
    q = (q - 128) * 1.06 + 128
    q[..., 0] *= 1.03
    q *= VIN
    g = GRAO[int(t * FPS) % 6]
    g = np.repeat(np.repeat(g, 2, 0), 2, 1)
    q += g
    if t > FIM - .7:
        q *= max(0, (FIM - t) / .7)
    return q.clip(0, 255).astype(np.uint8)


def quadros(t_ini=0, t_fim=FIM):
    lista = CORTES + [(FIM, None, 0, 0, 'end', 1)]
    for i in range(len(CORTES)):
        ini, fnt, s0, cx, modo, vel = lista[i]; fim = lista[i + 1][0]
        f0, f1 = int(round(ini * FPS)), int(round(fim * FPS))
        if f1 / FPS <= t_ini or f0 / FPS >= t_fim: continue
        n = f1 - f0
        if modo == 'black':
            arr = np.zeros((n, H, W, 3), np.uint8)
        else:
            arr = ler(fnt, s0, n, cx, modo, vel, i)
        for j in range(n):
            t = (f0 + j) / FPS
            if t < t_ini or t >= t_fim: continue
            q = arr[j]
            if modo in ('fit', 'fitz'): q = fit_quadro(q)
            yield f0 + j, efeitos(q, t, ini, i, fnt)


if MODO == 'prep':
    lista = CORTES + [(FIM, None, 0, 0, 'end', 1)]
    tot = 0
    for i, (ini, fnt, s0, cx, modo, vel) in enumerate(CORTES):
        if fnt != 'mv' or modo != 'crop': continue
        n = int(round(lista[i + 1][0] * FPS)) - int(round(ini * FPS))
        d = os.path.join(R, 'up', 'in', str(i)); os.makedirs(d, exist_ok=True)
        vf = filtro(fnt, cx, modo).split(',scale=')[0] + f',setpts=PTS/{vel},fps={FPS}'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s0), '-t', str(n / FPS * vel + .2), '-i', os.path.join(R, SRC[fnt]), '-vf', vf, '-frames:v', str(n), os.path.join(d, '%04d.png')], check=True)
        tot += n
    print('quadros', tot)
    sys.exit()

if MODO == 'preview':
    ts = [float(x) for x in sys.argv[3:]]
    if not ts:
        ts = [c[0] + 0.12 for c in CORTES]
    os.makedirs(os.path.join(R, 'prev'), exist_ok=True)
    thumbs = []
    for t in ts:
        for k, q in quadros(t, t + 1 / FPS):
            thumbs.append((t, Image.fromarray(q).resize((216, 384))))
    cols = 10; rows = (len(thumbs) + cols - 1) // cols
    sh = Image.new('RGB', (216 * cols, 384 * rows))
    for i, (t, im) in enumerate(thumbs):
        ImageDraw.Draw(im).text((4, 4), '%.2f' % t, fill=(255, 255, 0))
        sh.paste(im, ((i % cols) * 216, (i // cols) * 384))
    sh.save(os.path.join(R, 'prev', 'folha.jpg'), quality=85)
    print('ok', len(thumbs))
else:
    t0 = float(sys.argv[3]) if len(sys.argv) > 3 else 0
    t1 = float(sys.argv[4]) if len(sys.argv) > 4 else FIM
    out = sys.argv[5] if len(sys.argv) > 5 else os.path.join(R, 'video_mudo.mp4')
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for k, q in quadros(t0, t1):
        enc.stdin.write(q.tobytes())
    enc.stdin.close(); enc.wait(); print('ok', out)
