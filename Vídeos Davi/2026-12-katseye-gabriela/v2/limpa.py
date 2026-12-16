"""Tira o 'Slowed Reverb' e o 'slvd' da performance 1080p usando a cópia limpa 720p (mesma performance)."""
import subprocess, numpy as np, cv2
S='src/slvd_1_7707730531043101972.mp4'; K='src/k.popeyekons_7713817731006500126.mp4'
RATE, OFF = 1.112, -0.1
# slvd(1920) -> banda kpop(720x416, y0=431): k = A*s + b  (A=1.027*0.375)
A = 1.027 * 0.375; BX, BY = -8.5, -0.7
REG = [(640, 480, 1260, 665), (870, 990, 1100, 1080)]   # texto, marca
def ler(f, t0, n, w, h, fps, vf=''):
    cmd = ['ffmpeg', '-v', 'error', '-ss', '%.3f' % t0, '-i', f, '-vf', (vf + ',' if vf else '') + f'fps={fps}', '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    a = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.uint8)
    return a[:len(a) // (w * h * 3) * w * h * 3].reshape(-1, h, w, 3)
import os
COR = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cor.npy'))
M = np.array([[A, 0, BX], [0, A, BY]], np.float32)
MASK = np.zeros((1080, 1920), np.float32)
for x0, y0, x1, y1 in REG: MASK[y0:y1, x0:x1] = 1
MASK = cv2.GaussianBlur(MASK, (0, 0), 14)[..., None]
ANEL = (cv2.GaussianBlur(MASK[..., 0], (0, 0), 40) > 0.02) & (MASK[..., 0] < 0.02)
def limpar(s_frames, k_frames):
    out = []
    for s, k in zip(s_frames, k_frames):
        w = cv2.warpAffine(k, M, (1920, 1080), flags=cv2.WARP_INVERSE_MAP | cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        sf = s.astype(np.float32)
        x = w.reshape(-1, 3) / 255.
        f = np.concatenate([x, x ** 2, x[:, [0]] * x[:, [1]], x[:, [1]] * x[:, [2]], x[:, [0]] * x[:, [2]], np.ones((len(x), 1))], 1)
        w = (f @ COR).reshape(1080, 1920, 3) * 255
        d = (sf[ANEL] - w[ANEL]).mean(0).clip(-12, 12)
        w = w + d
        out.append((sf * (1 - MASK) + w * MASK).clip(0, 255).astype(np.uint8))
    return out
_AJ = {}
def ajuste(t0):
    if t0 in _AJ: return _AJ[t0]
    s = ler(S, t0, 1, 1920, 1080, 30)[0]
    sm = cv2.resize(cv2.cvtColor(s, cv2.COLOR_RGB2GRAY), (240, 135)).astype(np.float32)
    msk = np.ones_like(sm, bool); msk[58:85, 78:160] = False; msk[122:, 105:140] = False
    best = None
    ks = ler(K, (t0 - OFF) / RATE - 0.25, 16, 720, 416, 30, vf='crop=720:416:0:431')
    for i, k in enumerate(ks):
        w = cv2.warpAffine(k, M, (1920, 1080), flags=cv2.WARP_INVERSE_MAP)
        km = cv2.resize(cv2.cvtColor(w, cv2.COLOR_RGB2GRAY), (240, 135)).astype(np.float32)
        a, b = sm[msk], km[msk]
        c = np.corrcoef(a, b)[0, 1]
        if best is None or c > best[0]: best = (c, -0.25 + i / 30)
    _AJ[t0] = best[1]; return best[1]
def trecho(t0, dur, fps=30):
    """quadros limpos da performance (tempo da versão lenta), na velocidade da versão lenta"""
    n = int(round(dur * fps))
    s = ler(S, t0, n, 1920, 1080, fps)
    tk = (t0 - OFF) / RATE + ajuste(t0)
    k = ler(K, tk, n, 720, 416, fps * RATE, vf='crop=720:416:0:431')
    # a cópia limpa anda 1,112x mais rápido: ler com fps/RATE dá o mesmo instante por quadro
    m = min(len(s), len(k))
    return limpar(s[:m], k[:m])
if __name__ == '__main__':
    import sys
    from PIL import Image
    t = float(sys.argv[1]); q = trecho(t, 0.1)[0]
    Image.fromarray(q).resize((960, 540)).save('sheets/limpo.jpg')
