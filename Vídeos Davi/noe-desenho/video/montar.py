"""Monta o vídeo vertical da Arca de Noé a partir dos 7 clipes do Flow (16:9, 8 s cada).

Vertical 1080x1920, 24 q/s: fundo com o próprio clipe desfocado, clipe numa moldura branca
no meio, título "A ARCA DE NOÉ" com letras arco-íris que pulam, legenda que entra palavra
por palavra (nas falas do Noé, a palavra falada acende em amarelo), selo "VLOG DO NOÉ" nos
vlogs e cartão de FIM. Som: áudio dos clipes + musiquinha (musica.py), que abaixa nas falas.

Uso: python3 montar.py <pasta_dos_clipes> <fonte_lilita.ttf> <fonte_fredoka.ttf> <saida.mp4>
Os clipes são achados pelo número do arquivo (ORDEM abaixo).
"""
import sys, os, glob, json, math, subprocess, wave, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

PASTA, F_LILITA, F_FREDOKA, SAIDA = sys.argv[1:5]
AQUI = os.path.dirname(os.path.abspath(__file__))
TMP = tempfile.mkdtemp()

FPS = 24
W, H = 1080, 1920
CLIP_S = 8
FIM_S = 3.5
ORDEM = ['1000385148', '1000385146', '1000385144', '1000385142', '1000385140', '1000385133', '1000385130']
CLIPS = [glob.glob(os.path.join(PASTA, f'*{n}.mp4'))[0] for n in ORDEM]
TOTAL = len(CLIPS) * CLIP_S + FIM_S
NF = int(round(TOTAL * FPS))

# ---------- textos ----------
FALA1 = [["Gente,", 0.0, 0.6], ["lembra", 1.34, 1.74], ["que", 1.74, 1.86], ["vocês", 1.86, 2.1], ["riram", 2.1, 2.54],
         ["da", 2.54, 2.7], ["minha", 2.7, 2.88], ["arca?", 2.88, 3.5], ["Então...", 3.98, 4.6], ["começou", 5.08, 6.1],
         ["a", 6.1, 6.28], ["chover!", 6.28, 6.82]]
FALA7 = [["Dia", 0.0, 0.26], ["quarenta.", 0.26, 1.24], ["A", 1.8, 1.88], ["chuva", 1.88, 2.38], ["não", 2.38, 2.54],
         ["parou...", 2.54, 3.08], ["mas", 3.72, 4.4], ["Deus", 4.72, 5.08], ["também", 5.08, 5.64], ["não.", 5.64, 5.88]]
HIST = {
    1: "Deus pediu, e Noé obedeceu: construiu uma arca ENORME!",
    2: "Os bichinhos chegaram de dois em dois!",
    3: "Choveu 40 dias e 40 noites... mas Deus cuidou de todos.",
    4: "A pombinha voltou com um raminho de oliveira!",
    5: "E Deus pintou um arco-íris no céu: uma promessa pra sempre!",
}
# frase de cada fala dividida em "telas" (índices de palavras)
TELAS1 = [(0, 8), (8, 12)]
TELAS7 = [(0, 6), (6, 10)]

ARCO = [(239, 68, 68), (249, 115, 22), (250, 204, 21), (34, 197, 94), (59, 130, 246), (168, 85, 247)]
CONTORNO = (30, 27, 75)
AMARELO = (253, 224, 71)

lil = lambda s: ImageFont.truetype(F_LILITA, s)
fre = lambda s, w=600: ImageFont.truetype(F_FREDOKA, s)


def fredoka(size, peso=600):
    f = ImageFont.truetype(F_FREDOKA, size)
    try:
        f.set_variation_by_axes([100, peso])
    except Exception:
        pass
    return f


def texto_img(txt, font, fill, stroke=8, stroke_fill=CONTORNO, sombra=True, box_stroke=None):
    """Caixa de altura fixa pela métrica da fonte: todas as palavras/letras ficam na mesma linha de base."""
    bs = stroke if box_stroke is None else box_stroke
    asc, desc = font.getmetrics()
    l, _, r, _ = font.getbbox(txt, stroke_width=bs)
    pad = 12
    im = Image.new('RGBA', (r - l + pad * 2, asc + desc + bs * 2 + pad * 2 + 8), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    o = (pad - l, pad + bs)
    if sombra:
        d.text((o[0], o[1] + 7), txt, font=font, fill=(0, 0, 0, 110), stroke_width=stroke, stroke_fill=(0, 0, 0, 110), anchor='la')
    d.text(o, txt, font=font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill, anchor='la')
    return im


def pop(p):
    """0..1 -> escala com estouro (overshoot)."""
    if p <= 0:
        return 0.0
    if p >= 1:
        return 1.0
    c = 2.2
    return 1 + (c + 1) * (p - 1) ** 3 + c * (p - 1) ** 2


def colar(base, im, cx, cy, escala=1.0, alpha=1.0):
    if escala <= 0.01 or alpha <= 0.01:
        return
    if abs(escala - 1) > 0.01:
        im = im.resize((max(1, int(im.width * escala)), max(1, int(im.height * escala))), Image.BICUBIC)
    if alpha < 0.99:
        a = im.getchannel('A').point(lambda v: int(v * alpha))
        im = im.copy(); im.putalpha(a)
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


# ---------- título ----------
F_TIT = lil(118)
TITULO = "A ARCA DE NOÉ"
letras = []
x = 0
for i, ch in enumerate(TITULO):
    if ch == ' ':
        x += F_TIT.getlength(' ')
        continue
    cor = ARCO[len(letras) % len(ARCO)]
    # contorno duplo: escuro por fora + branco + cor (mesma caixa pros três)
    big = texto_img(ch, F_TIT, CONTORNO + (255,), stroke=17, stroke_fill=CONTORNO)
    im = texto_img(ch, F_TIT, cor + (255,), stroke=11, stroke_fill=(255, 255, 255), sombra=False, box_stroke=17)
    base = big.copy()
    base.alpha_composite(im, (0, 0))
    letras.append((base, x + F_TIT.getlength(ch) / 2))
    x += F_TIT.getlength(ch) + 4
LARG_TIT = x
TIT_Y = 300

f_pill = fredoka(40, 600)
pill_txt = "Gênesis 6 a 9"
pw = int(f_pill.getlength(pill_txt)) + 56
PILL = Image.new('RGBA', (pw, 72), (0, 0, 0, 0))
dp = ImageDraw.Draw(PILL)
dp.rounded_rectangle((0, 0, pw - 1, 71), 36, fill=(255, 255, 255, 235))
dp.text((28, 36), pill_txt, font=f_pill, fill=CONTORNO, anchor='lm')

# selo vlog
f_vlog = fredoka(34, 700)
vt = "VLOG DO NOÉ"
vw = int(f_vlog.getlength(vt)) + 92
VLOG = Image.new('RGBA', (vw, 62), (0, 0, 0, 0))
dv = ImageDraw.Draw(VLOG)
dv.rounded_rectangle((0, 0, vw - 1, 61), 31, fill=(220, 38, 38, 240))
dv.text((60, 31), vt, font=f_vlog, fill='white', anchor='lm')

# ---------- legendas ----------
F_LEG = lil(74)
LEG_Y = 1370
LEG_MAXW = 900


def quebra(palavras):
    linhas, atual = [], []
    for i, p in enumerate(palavras):
        teste = ' '.join([palavras[j] for j in atual + [i]])
        if atual and F_LEG.getlength(teste) > LEG_MAXW:
            linhas.append(atual); atual = [i]
        else:
            atual.append(i)
    linhas.append(atual)
    return linhas


_cache = {}


def palavra_img(p, cor):
    k = (p, cor)
    if k not in _cache:
        _cache[k] = texto_img(p, F_LEG, cor + (255,), stroke=9)
    return _cache[k]


def desenha_legenda(base, palavras, aparece, acesa=None, alpha=1.0):
    """palavras: lista; aparece: lista de tempos (s) desde o aparecer de cada palavra (negativo = ainda não)."""
    linhas = quebra(palavras)
    esp = F_LEG.getlength(' ')
    alt = 92
    y0 = LEG_Y - (len(linhas) - 1) * alt / 2
    for li, linha in enumerate(linhas):
        larg = sum(F_LEG.getlength(palavras[i]) for i in linha) + esp * (len(linha) - 1)
        x = W / 2 - larg / 2
        for i in linha:
            wl = F_LEG.getlength(palavras[i])
            p = aparece[i]
            if p >= 0:
                s = pop(min(1, p / 0.2))
                cor = AMARELO if (acesa is not None and i == acesa) else (255, 255, 255)
                colar(base, palavra_img(palavras[i], cor), x + wl / 2, y0 + li * alt, s, alpha)
            x += wl + esp


# ---------- fim ----------
F_FIM = lil(170)
FIM_LETRAS = []
for i, ch in enumerate("FIM!"):
    cor = ARCO[i % 6]
    big = texto_img(ch, F_FIM, CONTORNO + (255,), stroke=20, stroke_fill=CONTORNO)
    im = texto_img(ch, F_FIM, cor + (255,), stroke=12, stroke_fill=(255, 255, 255), sombra=False, box_stroke=20)
    b = big.copy(); b.alpha_composite(im, (0, 0))
    FIM_LETRAS.append((b, F_FIM.getlength(ch)))
F_SEG = fredoka(54, 700)
SEGUE = texto_img("Segue pra próxima história!", F_SEG, (255, 255, 255, 255), stroke=6)


def estrela(r, cor):
    im = Image.new('RGBA', (r * 2 + 4, r * 2 + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = r + 2
    pts = []
    for k in range(8):
        ang = math.pi / 4 * k - math.pi / 2
        rr = r if k % 2 == 0 else r * 0.32
        pts.append((c + rr * math.cos(ang), c + rr * math.sin(ang)))
    d.polygon(pts, fill=cor)
    return im


ESTRELAS = [estrela(r, c + (255,)) for r, c in [(26, (253, 224, 71)), (18, (255, 255, 255)), (22, (253, 186, 116))]]
POS_EST = [(140, 250, 0, 0.0), (950, 220, 1, 0.7), (980, 380, 2, 1.4), (90, 410, 1, 2.1)]

# ---------- moldura do clipe ----------
VW, VH = 1008, 567
VX, VY = (W - VW) // 2, 640
RAIO = 34
mask = Image.new('L', (VW, VH), 0)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, VW - 1, VH - 1), RAIO, fill=255)
MOLDURA = Image.new('RGBA', (VW + 28, VH + 28), (0, 0, 0, 0))
ImageDraw.Draw(MOLDURA).rounded_rectangle((0, 0, VW + 27, VH + 27), RAIO + 14, fill=(255, 255, 255, 255))
SOMBRA = Image.new('RGBA', (W, H), (0, 0, 0, 0))
ImageDraw.Draw(SOMBRA).rounded_rectangle((VX - 14, VY - 14 + 18, VX + VW + 14, VY + VH + 14 + 18), RAIO + 14, fill=(0, 0, 0, 120))
SOMBRA = SOMBRA.filter(ImageFilter.GaussianBlur(22))
VIN = Image.new('L', (W // 8, H // 8), 0)
for yy in range(VIN.height):
    for xx in range(VIN.width):
        dx = (xx - VIN.width / 2) / (VIN.width / 2); dy = (yy - VIN.height / 2) / (VIN.height / 2)
        VIN.putpixel((xx, yy), int(min(255, max(0, (dx * dx * 0.6 + dy * dy * 0.5) * 150))))
VIN = VIN.resize((W, H), Image.BILINEAR)
PRETO = Image.new('RGBA', (W, H), (10, 8, 30, 255))
PRETO.putalpha(VIN)

# transições: flash depois do corte em 8/24/48; mergulho no branco em 16/32/40
FLASH = {8, 24, 48}
DIP = {16, 32, 40}


def branco_em(t):
    a = 0.0
    for c in FLASH:
        if 0 <= t - c < 0.3:
            a = max(a, 0.85 * (1 - (t - c) / 0.3))
    for c in DIP:
        if -0.17 <= t - c < 0:
            a = max(a, 0.9 * (1 + (t - c) / 0.17))
        if 0 <= t - c < 0.25:
            a = max(a, 0.9 * (1 - (t - c) / 0.25))
    return a


def ler_frames():
    """Gera os quadros 1024x576 dos clipes em ordem; no fim repete o último."""
    ultimo = None
    for c in CLIPS:
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', c, '-vf', f'fps={FPS}', '-frames:v', str(CLIP_S * FPS),
                              '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
        n = 0
        while n < CLIP_S * FPS:
            b = p.stdout.read(1024 * 576 * 3)
            if len(b) < 1024 * 576 * 3:
                break
            ultimo = Image.frombuffer('RGB', (1024, 576), b, 'raw', 'RGB', 0, 1)
            n += 1
            yield ultimo
        while n < CLIP_S * FPS:  # clipe mais curto: segura o último quadro
            n += 1
            yield ultimo
        p.wait()
    while True:
        yield ultimo


def quadro(i, src):
    t = i / FPS
    clip = min(int(t // CLIP_S), len(CLIPS) - 1) if t < len(CLIPS) * CLIP_S else None
    tl = t - (clip * CLIP_S if clip is not None else len(CLIPS) * CLIP_S)

    # fundo: recorte central do clipe, borrado
    cw = int(576 * W / H)
    bg = src.crop(((1024 - cw) // 2, 0, (1024 + cw) // 2, 576)).resize((54, 96), Image.BILINEAR)
    bg = bg.filter(ImageFilter.GaussianBlur(2.5)).resize((W, H), Image.BICUBIC).convert('RGBA')
    if t >= len(CLIPS) * CLIP_S:  # no fim o fundo escurece um pouco mais
        pass
    bg.alpha_composite(PRETO)
    escuro = Image.new('RGBA', (W, H), (12, 10, 40, 95))
    bg.alpha_composite(escuro)
    bg.alpha_composite(SOMBRA)
    bg.alpha_composite(MOLDURA, (VX - 14, VY - 14))

    # clipe (no fim, leve zoom no último quadro)
    v = src
    if t >= len(CLIPS) * CLIP_S:
        z = 1 + 0.04 * min(1, (t - len(CLIPS) * CLIP_S) / FIM_S)
        cw2, ch2 = 1024 / z, 576 / z
        v = src.crop((512 - cw2 / 2, 288 - ch2 / 2, 512 + cw2 / 2, 288 + ch2 / 2))
    v = v.resize((VW, VH), Image.BICUBIC)
    a = branco_em(t)
    if a > 0:
        v = Image.blend(v, Image.new('RGB', v.size, (255, 255, 255)), a)
    bg.paste(v, (VX, VY), mask)

    # selo VLOG (clipes 0 e 6)
    if clip in (0, 6):
        s = pop(min(1, tl / 0.3))
        colar(bg, VLOG, VX + 30 + VLOG.width / 2, VY + 30 + VLOG.height / 2, s)
        if s > 0.9 and int(t * 2) % 2 == 0:  # bolinha piscando
            d = ImageDraw.Draw(bg)
            d.ellipse((VX + 30 + 22, VY + 30 + 19, VX + 30 + 46, VY + 30 + 43), fill=(255, 255, 255))

    # título com letras pulando
    x0 = W / 2 - LARG_TIT / 2
    for k, (im, cx) in enumerate(letras):
        p = (t - 0.05 * k) / 0.35
        s = pop(min(1, max(0, p)))
        dy = 9 * math.sin(t * 4.2 - k * 0.55)
        colar(bg, im, x0 + cx, TIT_Y + dy, s)
    sp = pop(min(1, max(0, (t - 0.7) / 0.3)))
    colar(bg, PILL, W / 2, 445, sp)
    for (ex, ey, kk, fase) in POS_EST:
        tw = 0.55 + 0.45 * math.sin(t * 3 + fase * 2)
        colar(bg, ESTRELAS[kk], ex, ey, tw * pop(min(1, max(0, (t - 1.0 - fase * 0.2) / 0.3))), 0.95)

    # legendas
    if clip == 0 or clip == 6:
        fala, telas = (FALA1, TELAS1) if clip == 0 else (FALA7, TELAS7)
        for ti, (a0, a1) in enumerate(telas):
            inicio = fala[a0][1] - 0.05
            fim = fala[telas[ti + 1][0]][1] - 0.08 if ti + 1 < len(telas) else CLIP_S
            if inicio <= tl < fim:
                pal = [w[0] for w in fala[a0:a1]]
                ap = [tl - (w[1] - 0.05) for w in fala[a0:a1]]
                acesa = None
                for j, w in enumerate(fala[a0:a1]):
                    if w[1] - 0.05 <= tl < w[2] + 0.15:
                        acesa = j
                alpha = 1.0 if clip == 0 or tl < CLIP_S - 0.25 else max(0, (CLIP_S - tl) / 0.25)
                desenha_legenda(bg, pal, ap, acesa, alpha)
    elif clip is not None:
        pal = HIST[clip].split(' ')
        ini = 0.35
        passo = min(0.22, 2.2 / len(pal))
        ap = [tl - (ini + j * passo) for j in range(len(pal))]
        alpha = 1.0 if tl < CLIP_S - 0.2 else max(0, (CLIP_S - tl) / 0.2)
        desenha_legenda(bg, pal, ap, None, alpha)
    else:  # FIM
        tf = t - len(CLIPS) * CLIP_S
        tot = sum(w for _, w in FIM_LETRAS) + 10 * (len(FIM_LETRAS) - 1)
        x = W / 2 - tot / 2
        for k, (im, wl) in enumerate(FIM_LETRAS):
            s = pop(min(1, max(0, (tf - 0.1 - 0.09 * k) / 0.3)))
            dy = 10 * math.sin(t * 5 - k * 0.8)
            colar(bg, im, x + wl / 2, 1360 + dy, s)
            x += wl + 10
        colar(bg, SEGUE, W / 2, 1520, pop(min(1, max(0, (tf - 0.8) / 0.3))))
        for k, (ex, ey) in enumerate([(230, 1300), (850, 1290), (300, 1450), (800, 1460)]):
            s = pop(min(1, max(0, (tf - 0.3 - 0.12 * k) / 0.3))) * (0.6 + 0.4 * math.sin(t * 6 + k))
            colar(bg, ESTRELAS[k % 3], ex, ey, s)
    return bg.convert('RGB')


def audio(saida_wav):
    SR = 44100
    # áudio dos clipes, cada um com seu volume
    VOL = [1.0, 0.45, 0.4, 0.85, 0.35, 0.5, 1.0]
    partes = []
    for c, vol in zip(CLIPS, VOL):
        r = subprocess.run(['ffmpeg', '-v', 'error', '-i', c, '-t', str(CLIP_S), '-ac', '2', '-ar', str(SR),
                            '-f', 's16le', '-'], capture_output=True).stdout
        a = np.frombuffer(r, np.int16).astype(np.float32).reshape(-1, 2) / 32768
        if len(a) < CLIP_S * SR:
            a = np.vstack([a, np.zeros((CLIP_S * SR - len(a), 2), np.float32)])
        a = a[:CLIP_S * SR] * vol
        f = int(0.02 * SR)
        a[:f] *= np.linspace(0, 1, f)[:, None]; a[-f:] *= np.linspace(1, 0, f)[:, None]
        partes.append(a)
    sfx = np.vstack(partes + [np.zeros((int(FIM_S * SR), 2), np.float32)])
    # resmungo sem sentido no fim do clipe dos animais (22,4 a 24 s): abaixa
    i0, i1 = int(22.3 * SR), int(24 * SR)
    sfx[i0:i1] *= 0.3
    w = wave.open(os.path.join(TMP, 'musica.wav'))
    mus = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, 2) / 32768
    n = len(sfx)
    mus = np.vstack([mus, np.zeros((max(0, n - len(mus)), 2), np.float32)])[:n]
    # música abaixa nas falas, com rampas suaves
    t = np.arange(n) / SR
    g = np.full(n, 0.62)
    for a0, a1 in [(0, 7.0), (48, 54.2)]:
        g = np.where((t >= a0) & (t < a1), 0.22, g)
    g = np.where(t >= 56, 0.8, g)
    k = int(0.25 * SR)
    g = np.convolve(g, np.ones(k) / k, mode='same')
    mix = sfx + mus * g[:, None]
    mix /= max(1e-9, np.max(np.abs(mix)))
    mix = np.tanh(mix * 1.3) / np.tanh(1.3) * 0.93
    w = wave.open(saida_wav, 'wb')
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()


if __name__ == '__main__':
    subprocess.run([sys.executable, os.path.join(AQUI, 'musica.py'), os.path.join(TMP, 'musica.wav')], check=True)
    wav = os.path.join(TMP, 'mix.wav')
    audio(wav)
    so = os.environ.get('SO_QUADROS')  # ex.: "30,200,700" pra testar só alguns quadros
    gen = ler_frames()
    if so:
        alvo = sorted(int(x) for x in so.split(','))
        for i in range(max(alvo) + 1):
            src = next(gen)
            if i in alvo:
                quadro(i, src).save(os.path.join(os.path.dirname(SAIDA), f'teste_{i:04d}.jpg'), quality=85)
        sys.exit(0)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                            '-r', str(FPS), '-i', '-', '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
                            '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '44100', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
                            SAIDA], stdin=subprocess.PIPE)
    for i in range(NF):
        enc.stdin.write(quadro(i, next(gen)).tobytes())
        if i % 120 == 0:
            print(f'{i}/{NF}', flush=True)
    enc.stdin.close(); enc.wait()
    print('ok', SAIDA)
