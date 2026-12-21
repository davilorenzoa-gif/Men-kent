# Junta tudo: placa do Blender (mesa) + site gravado encaixado na tela + luz da tela na mesa + mão tremendo + legenda.
# python3 compor.py <cena_dir> <site_dir> <saida.mp4> [--sem-legenda]
import sys, json, math, subprocess
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont

CENA, SITE, SAIDA = sys.argv[1:4]
LEGENDA = '--sem-legenda' not in sys.argv
TEXTO = ['Desculpa, mas o Claude Code', 'não consegue fazer isso 😅']
W, H, FPS, N = 1080, 1920, 30, 450

rd = lambda f: cv2.cvtColor(cv2.imread(f, cv2.IMREAD_COLOR), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
base = rd(f'{CENA}/base.png'); glow = rd(f'{CENA}/glow.png')
luz = np.clip(glow - base, 0, None)                       # quanto a tela acesa (branca) ilumina a sala
cantos = np.float32(json.load(open(f'{CENA}/cantos.json'))['cantos'])
SW, SH = 1280, 720
M = cv2.getPerspectiveTransform(np.float32([[0, 0], [SW, 0], [SW, SH], [0, SH]]), cantos)
mask = cv2.warpPerspective(np.ones((SH, SW), np.float32), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
reflexo = base * mask                                       # o vidro preto guarda o reflexo da janela

def legenda():
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f = ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', 46)
    fe = ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf', 109)
    y = 430
    for linha in TEXTO:
        txt, emo = (linha[:-2], linha[-1]) if linha.endswith('😅') else (linha, None)
        tw = d.textlength(txt, font=f); ew = 56 if emo else 0
        x0 = (W - tw - ew) / 2
        d.rounded_rectangle([x0 - 18, y - 8, x0 + tw + ew + 18, y + 58], 12, fill=(0, 0, 0, 235))
        d.text((x0, y), txt, font=f, fill=(255, 255, 255, 255))
        if emo:
            e = Image.new('RGBA', (140, 140), (0, 0, 0, 0)); ImageDraw.Draw(e).text((0, 0), emo, font=fe, embedded_color=True)
            e = e.crop(e.getbbox()).resize((46, 46), Image.LANCZOS); im.alpha_composite(e, (int(x0 + tw + 10), y + 4))
        y += 70
    a = np.asarray(im).astype(np.float32) / 255
    return a[..., :3], a[..., 3:]
LEG = legenda() if LEGENDA else None

def mao(t):   # tremida de celular na mão: soma de senos lentos, mais um leve empurrão pra frente
    dx = 5 * math.sin(t * 1.3 + .4) + 2.5 * math.sin(t * 3.1 + 1.7) + 1.0 * math.sin(t * 7.3)
    dy = 4 * math.sin(t * 1.1 + 2.2) + 2.0 * math.sin(t * 2.7 + .3) + .8 * math.sin(t * 6.1 + 1)
    rot = .28 * math.sin(t * .9 + 1.1) + .1 * math.sin(t * 2.3)
    z = 1.045 + .025 * t / 15
    A = cv2.getRotationMatrix2D((W / 2, H * .45), rot, z); A[0, 2] += dx; A[1, 2] += dy
    return A

rng = np.random.default_rng(7)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIN = (1 - .28 * (((xx - W / 2) / (W * .75)) ** 2 + ((yy - H * .45) / (H * .7)) ** 2))[..., None]   # vinheta de lente de celular
QUENTE = np.float32([1.03, 1.0, .94])                                                             # fim de tarde
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', SAIDA], stdin=subprocess.PIPE)
cor_media = None
for i in range(N):
    s = rd(f'{SITE}/{i:03d}.jpg')
    s = cv2.resize(s, (SW, SH), interpolation=cv2.INTER_AREA)
    s = .03 + s * .90                                        # tela real: preto não é preto, branco um pouco abaixo
    tela = cv2.warpPerspective(s, M, (W, H), flags=cv2.INTER_LINEAR)
    c = s.reshape(-1, 3).mean(0)                             # cor média do quadro (luz que vai pra mesa)
    cor_media = c if cor_media is None else cor_media * .6 + c * .4
    img = base * (1 - mask) + (tela + reflexo * .55) * mask + luz * cor_media * .55
    img = cv2.warpAffine(img, mao(i / FPS), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    img = img * VIN * QUENTE
    img += rng.normal(0, .012, img.shape).astype(np.float32)  # grão de câmera de celular
    if LEG: img = img * (1 - LEG[1]) + LEG[0] * LEG[1]
    ff.stdin.write((np.clip(img, 0, 1) * 255).astype(np.uint8).tobytes())
    if i % 90 == 0: print('quadro', i, flush=True)
ff.stdin.close(); ff.wait(); print('ok', SAIDA)
