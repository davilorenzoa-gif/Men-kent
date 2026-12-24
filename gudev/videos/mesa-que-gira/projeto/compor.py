# Encaixa a tela gravada no notebook, joga a luz da tela no balcão e põe a legenda. compor.py <cena> <site> <saida.mp4> <ini> <fim> [--sem-legenda]
import sys, json, subprocess, os, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
cv2.setNumThreads(1); C, S, OUT = sys.argv[1:4]; A, B = int(sys.argv[4]), int(sys.argv[5]); LEG = '--sem-legenda' not in sys.argv; W, H = 1080, 1920
rd = lambda f: cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
base, glow = rd(C + '/base.png'), rd(C + '/glow.png'); q = np.float32(json.load(open(C + '/cantos.json'))['cantos'])
sh, sw = cv2.imread(S + '/000.jpg').shape[:2]; M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), q)
G = 3; gm = cv2.warpPerspective(np.ones((sh, sw), np.float32), np.diag([G, G, 1.]) @ M, (W * G, H * G)); mk = cv2.resize(gm, (W, H), interpolation=cv2.INTER_AREA)[..., None]; del gm
luz = np.clip(glow - base, 0, None); luz = cv2.GaussianBlur(luz * (1 - mk), (0, 0), 2)
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonte.ttf')
def legenda(linhas):
    im = Image.new('RGBA', (W, H)); s = Image.new('RGBA', (W, H)); f = ImageFont.truetype(F, 88); y = 420
    for l in linhas:
        for d, c, dy in ((ImageDraw.Draw(s), (0, 0, 0, 210), 4), (ImageDraw.Draw(im), (255, 255, 255, 255), 0)): d.text((W / 2, y + dy), l, font=f, fill=c, anchor='ma')
        y += 84
    s = Image.fromarray(cv2.GaussianBlur(np.asarray(s), (0, 0), 14)); s = Image.alpha_composite(s, s); s.alpha_composite(im); a = np.asarray(s).astype(np.float32) / 255; return a[..., :3], a[..., 3:]
L1, L2 = legenda(['Seu cardápio em PDF:']), legenda(['E se ele girasse?'])
r = np.random.default_rng(A); yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); vin = (1 - .22 * (((xx - 540) / 900) ** 2 + ((yy - 900) / 1400) ** 2))[..., None]
ff = subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s {W}x{H} -r 30 -i - -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p {OUT}'.split(), stdin=subprocess.PIPE)
for i in range(A, B):
    raw = rd(f'{S}/{i:03d}.jpg'); s = .025 + raw * .93; z = 1 + .05 * i / 390
    P = np.array([[z, 0, W / 2 * (1 - z)], [0, z, 985 * (1 - z)], [0, 0, 1]])
    cor = np.mean([cv2.resize(rd(f'{S}/{max(0, j):03d}.jpg'), (16, 10), interpolation=cv2.INTER_AREA).mean((0, 1)) for j in (i - 2, i - 1, i)], 0)
    fundo = cv2.warpPerspective(base * (1 - mk) + base * mk * .35 + luz * cor * .5, P, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
    tela = cv2.warpPerspective(s, P @ M, (W, H), flags=cv2.INTER_AREA); m = cv2.warpPerspective(mk[..., 0], P, (W, H))[..., None]
    img = (fundo + tela * m if False else fundo * 1 + tela) * vin + r.normal(0, .008, (H, W, 1)).astype(np.float32)
    if LEG:
        t = i / 30
        for (c, a), ini, fim in ((L1, -1, 2.45), (L2, 2.75, 99)):
            k = np.clip(min((t - ini) / .15, (fim - t) / .12), 0, 1)
            if k > 0: img = img * (1 - a * k) + c * a * k
    ff.stdin.write((np.clip(img, 0, 1) * 255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait()
