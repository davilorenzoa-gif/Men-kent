#!/usr/bin/env python3
"""Som do MÁRMORE VIVO: música do vídeo de referência do Davi + efeitos sintetizados (numpy).
Uso: python3 audio.py <musica.wav 44.1k estéreo> <saida.wav> [saida_efeitos.wav]"""
import sys, wave, numpy as np
from scipy.signal import lfilter
SR = 44100; DUR = 38.0; N = int(SR * DUR); rng = np.random.default_rng(3)
def rd(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x.reshape(-1, w.getnchannels())
def wr(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def lp(x, fc):  # passa-baixa 1 polo; fc fixo ou variável (em blocos de 256)
    x = np.asarray(x, np.float32)
    if np.ndim(fc) == 0:
        a = np.exp(-2 * np.pi * fc / SR); return lfilter([1 - a], [1, -a], x, axis=0).astype(np.float32)
    fc = np.broadcast_to(np.asarray(fc, np.float32), x.shape[:1]); y = np.empty_like(x); zi = np.zeros((1,) + x.shape[1:])
    for i in range(0, len(x), 256):
        a = float(np.exp(-2 * np.pi * fc[i] / SR)); y[i:i + 256], zi = lfilter([1 - a], [1, -a], x[i:i + 256], axis=0, zi=zi)
    return y
def lpf(x, fc, n=2):
    for _ in range(n): x = lp(x, fc)
    return x
def env(n, a, r, sh=2.0):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / max(r, 1e-4)); return e.astype(np.float32)
fx = np.zeros((N, 2), np.float32)
def put(t, s, g=1.0, pan=0.0):
    i = int(t * SR); s = s if s.ndim == 2 else np.stack([s * (1 - pan) ** .5, s * (1 + pan) ** .5], 1) / 1.0
    j = min(N, i + len(s)); fx[i:j] += s[:j - i] * g
def noise(n): return rng.standard_normal(n).astype(np.float32)
def whoosh(dur, f0=300, f1=2500, g=1.0):
    n = int(dur * SR); x = noise(n); t = np.linspace(0, 1, n)
    fc = f0 * (f1 / f0) ** np.sin(np.pi * t) ; y = lpf(x[:, None], fc, 2)[:, 0]; y -= lpf(y[:, None], fc * .25, 1)[:, 0]
    return y * np.sin(np.pi * t) ** 1.5 * g
def wind(dur, g=1.0):  # vento nas aproximações
    n = int(dur * SR); t = np.linspace(0, 1, n); x = noise(n)
    fc = 250 + 900 * np.sin(np.pi * t) ** 2 + 120 * np.sin(t * 23); y = lpf(x[:, None], fc, 2)[:, 0]
    return y * np.sin(np.pi * t) ** 2 * g
def boom(dur=2.5, f=48, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; fr = f * (1 + 1.5 * np.exp(-t * 18)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return (np.sin(ph) * np.exp(-t * 2.2) + .4 * lpf(noise(n)[:, None], 180)[:, 0] * np.exp(-t * 5)) * g
def crack(g=1.0):  # estalo de pedra
    n = int(.12 * SR); t = np.arange(n) / SR; x = noise(n) * np.exp(-t * 60); x = x - lpf(x[:, None], 900)[:, 0]
    return x * g
def tink(f, g=1.0, d=1.6):  # tilintar metálico (parciais inarmônicas)
    n = int(d * SR); t = np.arange(n) / SR; y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * (3 + m * 1.5)) for m, a in [(1, 1), (2.76, .5), (5.4, .25), (8.93, .12)])
    return y * np.minimum(1, t / .002) * g
def ping(g=1.0):
    n = int(.6 * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 9) * (t < .3) + np.sin(2 * np.pi * 1760 * np.maximum(0, t - .09)) * np.exp(-np.maximum(0, t - .09) * 8) * (t > .09)) * g
def riser(dur, g=1.0):
    n = int(dur * SR); t = np.linspace(0, 1, n); x = noise(n); y = lpf(x[:, None], 200 + 5000 * t ** 2, 2)[:, 0]
    return y * t ** 2.5 * g

def flap(g=1.0):  # página virando: papel batendo no ar
    n = int(.32 * SR); t = np.arange(n) / SR; x = noise(n); y = lpf(x[:, None], 3800, 1)[:, 0]; y -= lpf(y[:, None], 700, 1)[:, 0]
    return y * np.sin(np.pi * np.clip(t / .32, 0, 1)) ** 2 * (1 + .6 * np.sin(2 * np.pi * 22 * t)) * g
def shimmer(dur, g=1.0):
    n = int(dur * SR); t = np.linspace(0, 1, n); y = noise(n); y -= lpf(y[:, None], 5000, 2)[:, 0]
    return y * np.sin(np.pi * t) ** 2 * (1 + .5 * np.sin(2 * np.pi * 9 * t * dur)) * g
def drone(dur, f=55, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; e = np.sin(np.pi * np.linspace(0, 1, n)) ** .8
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t + 1) + .25 * np.sin(2 * np.pi * f * 2.01 * t)) * e * g
# 1 memória
put(0.0, drone(7.0, 55, .18)); put(0.1, wind(4.0, .35)); put(1.2, shimmer(2.4, .25)); put(1.3, boom(3, 36, .25))
put(3.5, wind(3.2, .4), pan=.2); put(6.2, riser(.8, .45)); put(6.4, whoosh(.6, 200, 2600, .5))
# 2 conhecimento: a batida solta as páginas
put(7.0, boom(2.4, 52, .6)); put(7.0, tink(1568, .08, 2.4)); put(7.0, whoosh(1.2, 300, 4000, .5))
for i in range(14):
    st = 7.0 + i * .19 + (max(0, i - 9)) * .25; put(st + .3, flap(.42 + .1 * rng.random()), pan=float(rng.uniform(-.6, .6)))
put(7.6, wind(4.0, .38), pan=-.2); put(11.3, whoosh(.75, 250, 3000, .75), pan=.3); put(11.97, boom(.9, 70, .25))
# 3 presença
put(12.0, drone(3.3, 49, .14)); put(12.0, wind(3.2, .32), pan=.2); put(12.7, shimmer(1.2, .15)); put(14.85, whoosh(.6, 300, 3200, .55))
# 4 inteligência
put(15.3, boom(1.2, 60, .3)); put(15.3, wind(3.0, .4), pan=-.3); put(15.6, shimmer(2.4, .18))
# 5 transformação
put(18.65, drone(2.4, 41, .16)); put(18.65, wind(2.4, .3))
ts = np.sort(18.95 + 2.0 * rng.random(30) ** 1.5)
for k, tc in enumerate(ts): put(tc, crack(.22 + .5 * k / len(ts)), pan=float(rng.uniform(-.5, .5)))
put(20.3, riser(.7, .5))
put(21.0, boom(3.8, 40, 1.0)); n = int(1.3 * SR); burst = noise(n) * env(n, .003, .28); put(21.0, burst - lpf(burst[:, None], 700)[:, 0], .75)
for k in range(80):
    tc = 21.02 + rng.exponential(.7)
    if tc < 27: put(tc, crack(.13 * np.exp(-(tc - 21) * .45)), pan=float(rng.uniform(-.8, .8)))
put(21.3, wind(2.0, .45)); put(22.8, wind(4.7, .55))
# 6 assinatura
put(27.3, whoosh(2.4, 120, 1600, .6))
for k in range(36): put(27.6 + 2.0 * (k / 36) ** .8, crack(.07), pan=float(rng.uniform(-.6, .6)))
for k, f in enumerate([1046, 1318, 1568, 2093]): put(28.3 + k * .35, tink(f, .08, 2.2), pan=(k % 3 - 1) * .4)
put(29.7, shimmer(1.4, .45)); put(30.4, whoosh(1.6, 600, 6000, .4), pan=-.2); put(30.9, riser(1.1, .35))
put(32.0, boom(3.8, 38, .85)); put(32.05, tink(1568, .1, 3.5)); put(32.1, tink(2349, .06, 3.5), pan=.3)
for k in range(3): put(34.6 + k * .91, tink(3136, .015, .25))
mus = rd(sys.argv[1])[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
t = np.arange(N) / SR
# respiros: abafa a música enquanto o busto racha (~19–21) e no instante em que volta (~27,5–28,3)
fc = np.full(N, 18000.0)
fc = np.where((t > 18.65) & (t < 21.0), 18000 - 17200 * np.clip((t - 18.65) / .25, 0, 1) * np.clip((21.0 - t) / .08, 0, 1), fc)
fc = np.where((t > 27.4) & (t < 28.4), 18000 - 16000 * np.clip((t - 27.4) / .2, 0, 1) * np.clip((28.4 - t) / .6, 0, 1), fc)
musf = lpf(mus, fc, 2)
gain = np.ones(N, np.float32); gain *= np.where((t > 18.65) & (t < 21), .7, 1)
gain *= 1 - np.clip((t - 37.0) / 1.0, 0, 1)
fxo = fx * (1 - np.clip((t - 37.3) / .7, 0, 1))[:, None]
m_rms = np.sqrt(np.mean(musf ** 2)); f_rms = np.sqrt(np.mean(fxo ** 2)) + 1e-9
fxo = fxo * (m_rms * .55 / f_rms)          # efeitos ~5 dB abaixo da música na média
mixd = musf * gain[:, None] + fxo
pk = np.abs(mixd).max(); mixd = np.tanh(mixd / np.percentile(np.abs(mixd), 99.95) * .9) * .95
wr(sys.argv[2], mixd)
if len(sys.argv) > 3: wr(sys.argv[3], np.tanh(fxo * .9))
print('ok', pk)
