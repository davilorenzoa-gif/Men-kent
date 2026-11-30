"""Mixagem final: narrações (limpas e niveladas) + trilha com ducking + efeitos.
Uso: python3 mix.py WA0046 WA0027 paulin_editado.wav elevenlabs.mp3 musica.wav efeitos.wav saida.wav
(paulin_editado.wav sai do editar_paulin.py)
O texto das falas não muda: só se corta "E aí / Olá a todos" e o "Obrigado" do áudio 1.
"""
import sys, subprocess, wave, json
import numpy as np
from scipy.signal import sosfilt, butter

SR = 48000; DUR = 323.0 + 119.0; N = int(DUR * SR)   # 119 s = capítulo III (Paulin) inserido em 207 s
a46, a27, apa, ael, fmus, fsfx, out = sys.argv[1:8]

# (arquivo, início no áudio, fim no áudio, início no filme)
CLIPS = [
    (a46, 3.15, 14.50, 3.15 + 3.70),
    (a46, 14.70, 101.37, 29.00),
    (a27, 0.75, 87.10, 120.50),
    (apa, 0.00, 116.98, 208.40),
    (ael, 0.00, 78.55, 212.00 + 119.0),
]
VOZ = {a46: 'highpass=f=85,afftdn=nr=10:nf=-48,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.5:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=6:release=140:makeup=2',
       a27: 'highpass=f=85,afftdn=nr=10:nf=-50,equalizer=f=220:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.5:g=3,acompressor=threshold=-24dB:ratio=3:attack=6:release=140:makeup=3',
       apa: 'highpass=f=95,equalizer=f=240:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.5:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=6:release=140:makeup=2',
       ael: 'highpass=f=70,acompressor=threshold=-20dB:ratio=2:attack=8:release=160'}

def load(path, af=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vn'] + (['-af', af] if af else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(np.float64)

def lufs(x):
    """loudness integrada (BS.1770, simplificada: K-weighting + gate absoluto/relativo)."""
    sos1 = butter(2, 1500, 'high', fs=SR, output='sos')
    y = sosfilt(butter(2, 38, 'high', fs=SR, output='sos'), x, axis=0) + 0.58 * sosfilt(sos1, x, axis=0)
    blk = int(0.4 * SR); hop = int(0.1 * SR)
    ms = np.array([np.mean(y[i:i + blk] ** 2) * 2 for i in range(0, len(y) - blk, hop)])
    l = -0.691 + 10 * np.log10(ms + 1e-12)
    g = ms[l > -70]; rel = -0.691 + 10 * np.log10(g.mean() + 1e-12) - 10
    g2 = ms[(l > -70) & (l > rel)]
    return -0.691 + 10 * np.log10(g2.mean() + 1e-12)

voz = np.zeros((N, 2))
cache = {}
for f, a, b, t0 in CLIPS:
    if f not in cache:
        x = load(f, VOZ[f]); cache[f] = x * 10 ** ((-17.0 - lufs(x)) / 20)   # cada voz em -17 LUFS
    x = cache[f][int(a * SR):int(b * SR)].copy()
    fd = int(0.025 * SR); x[:fd] *= np.linspace(0, 1, fd)[:, None]; x[-fd:] *= np.linspace(1, 0, fd)[:, None]
    i = int(t0 * SR); voz[i:i + len(x)] += x[:N - i]

mus = load(fmus); mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))[:N]
sfx = load(fsfx); sfx = np.pad(sfx, ((0, max(0, N - len(sfx))), (0, 0)))[:N]

# envelope da fala → ducking da trilha (ataque 120 ms, soltura 700 ms)
hop = int(0.01 * SR)
e = np.sqrt(np.mean(voz[:len(voz) // hop * hop, 0].reshape(-1, hop) ** 2, axis=1))
on = (20 * np.log10(e + 1e-9) > -42).astype(float)
k = np.zeros_like(on); att, rel = 1 - np.exp(-1 / 12), 1 - np.exp(-1 / 70)
for i in range(1, len(on)):
    k[i] = k[i - 1] + (on[i] - k[i - 1]) * (att if on[i] > k[i - 1] else rel)
duck_db = -11.0 * k
g = np.repeat(10 ** (duck_db / 20), hop); g = np.pad(g, (0, N - len(g)), constant_values=g[-1])

mus_l = lufs(mus[int(25 * SR):int(116 * SR)])
mus = mus * 10 ** ((-23.5 - mus_l) / 20)          # trilha em -23,5 LUFS sem fala
sfx = sfx * 10 ** ((-27.0 - lufs(sfx)) / 20)
mix = voz + mus * g[:, None] + sfx * g[:, None] ** 0.5   # efeitos abaixam menos que a música

L = lufs(mix); mix *= 10 ** ((-16.0 - L) / 20)
pk = np.abs(mix).max()
if pk > 0.89:  # limitador simples (ganho suave nos picos)
    a = np.abs(mix).max(axis=1); gl = np.minimum(1, 0.89 / np.maximum(a, 1e-9))
    win = int(0.005 * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    gl = uniform_filter1d(minimum_filter1d(gl, win * 4), win * 4)
    mix *= gl[:, None]
d = (np.clip(mix, -1, 1) * 32767).astype('<i2')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
print(json.dumps({'lufs_final': round(lufs(mix), 1), 'pico': round(float(np.abs(mix).max()), 3), 'voz_lufs_trecho': round(lufs(voz[int(29 * SR):int(115 * SR)] * 10 ** ((-16.0 - L) / 20)), 1), 'paulin_lufs': round(lufs(voz[int(209 * SR):int(325 * SR)] * 10 ** ((-16.0 - L) / 20)), 1)}))
