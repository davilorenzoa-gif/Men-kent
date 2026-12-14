#!/usr/bin/env python3
"""Som do MÁRMORE VIVO 5.0: música do vídeo de referência do Davi + efeitos REAIS do Mixkit (licença grátis Mixkit).
Sem estalo de pedra rachando, sem cliques de cacos e sem os sons sintetizados do 2.x.
Uso: python3 audio4.py <musica.wav 44.1k estéreo> <pasta com os wav do Mixkit> <saida.wav> [saida_efeitos.wav]
Os arquivos do Mixkit ficam fora do repo (público): baixar pelo id (mixkit.co/free-sound-effects) e converter pra wav 44.1k."""
import sys, wave, os, numpy as np
from scipy.signal import lfilter
SR = 44100; DUR = 38.0; N = int(SR * DUR)
def rd(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x.reshape(-1, w.getnchannels())
def wr(p, x):
    w = wave.open(p, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def lp(x, fc):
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
D = sys.argv[2]; cache = {}
import json; TVON, TVX = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tvon.json')))
def S(i):
    if i not in cache:
        x = rd(os.path.join(D, f'{i}.wav')); cache[i] = x / (np.abs(x).max() + 1e-9)
    return cache[i]
fx = np.zeros((N, 2), np.float32)
def sfx(i, t, g=1.0, a=0.0, b=None, pan=0.0, fi=.01, fo=.08, peak=None):
    """toca o trecho [a,b] do som i começando em t (ou com o pico 'peak' do arquivo caindo em t)."""
    x = S(i); b = len(x) / SR if b is None else b; s = x[int(a * SR):int(b * SR)].copy()
    if peak is not None: t = t - (peak - a)
    n = len(s); e = np.ones(n, np.float32); k1 = max(1, int(fi * SR)); k2 = max(1, int(fo * SR))
    e[:k1] *= np.linspace(0, 1, k1); e[-k2:] *= np.linspace(1, 0, k2); s *= e[:, None]
    s[:, 0] *= (1 - pan) ** .5; s[:, 1] *= (1 + pan) ** .5
    i0 = int(t * SR)
    if i0 < 0: s = s[-i0:]; i0 = 0
    j = min(N, i0 + len(s)); fx[i0:j] += s[:j - i0] * g
# cama: vento grave bem baixo o filme todo
sfx(1177, 0.0, .14, 4.0, 42.0, fi=1.5, fo=1.0)
# 1 o relógio volta no tempo (fita rebobinando) e a luz acha o busto
sfx(1092, .05, .32, peak=.41, fi=.15); sfx(1095, 1.1, .22, fi=.2, fo=.6)
sfx(1481, 1.35, .25, peak=.87, pan=-.2)
sfx(1464, 3.92, .7, peak=.11, pan=.4)                       # chicote pra multidão
# 2 a multidão: um acende em ouro; mergulho
sfx(2350, 5.59, .55, peak=.45); sfx(1468, 5.55, .3, peak=.31)
sfx(2608, 7.81, .6, peak=.45)
# 3 holofotes: repórteres e flashes na batida
sfx(432, 7.81, .32, a=9.2, b=13.2, fi=.15, fo=.4)
for k, tt in enumerate([7.81, 8.37, 8.93, 9.2, 9.77, 10.05, 10.6, 10.88, 11.15, 11.42]): sfx(1133 if k % 2 else 1430, tt, .55, peak=.19 if k % 2 else .14, pan=((k * 7) % 5 - 2) * .2)
for tt in [7.81, 8.93, 9.77, 10.6, 11.15]: sfx(1481, tt, .18, a=.5, peak=.87, pan=.3)   # o celular gira
sfx(1464, 11.7, .6, peak=.11, pan=-.4)
# 4 as TVs ligam em cascata; mergulho no 911 pelo chiado
sfx(2602, 11.7, .25, a=0, b=1.6, peak=.35)
for k, tt in enumerate(TVON): sfx(1456, tt, .16, a=0, b=.3, fo=.15, pan=TVX[k] * .5)
sfx(1457, 16.6, .35, peak=.15); sfx(1454, 16.99, .45, peak=1.99, fo=.3)
# 5 a venda de ouro parte; a luz sai dos olhos
sfx(1468, 17.0, .3, peak=.31)
sfx(1464, 20.58, .65, peak=.11); sfx(2350, 20.6, .6, peak=.45); sfx(1481, 20.95, .45, peak=.87)
# 6 o túnel: atravessa cada site na batida
for k, tt in enumerate([22.26, 23.93, 25.03, 26.7]): sfx(2608, tt, .55, peak=.45); sfx(1482 if k % 2 else 1481, tt + .05, .3, peak=.87, pan=(-1) ** k * .45)
# 7 a pedra: racha em silêncio, estilhaça na batida, os cacos viram o logo
sfx(1468, 26.95, .4, peak=.31)
sfx(786, 29.48, .7, a=1.6, b=4.1, peak=3.86, fi=.5, fo=.15)
sfx(1143, 29.48, 1.0, peak=.63)
sfx(1482, 31.0, .35, peak=.87, pan=.4); sfx(1481, 31.9, .35, peak=.87, pan=-.3)
sfx(2350, 32.45, .5, peak=.45)
sfx(1492, 33.9, .35, peak=1.08)
sfx(2900, 34.7, .85, a=3.6, peak=4.34, fi=.3, fo=1.2)
mus = rd(sys.argv[1])[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
t = np.arange(N) / SR
# respiros da música: dentro do cérebro/testa (~18,5–21) e na volta dos cacos (~27,4–28,4)
fc = np.full(N, 18000.0)
fc = np.where((t > 18.4) & (t < 20.58), 18000 - 17000 * np.clip((t - 18.4) / .3, 0, 1) * np.clip((20.58 - t) / .06, 0, 1), fc)
fc = np.where((t > 28.0) & (t < 29.48), 18000 - 16000 * np.clip((t - 28.0) / .25, 0, 1) * np.clip((29.48 - t) / .1, 0, 1), fc)
musf = lpf(mus, fc, 2)
gain = np.ones(N, np.float32); gain *= np.where((t > 18.4) & (t < 20.58), .72, 1); gain *= 1 - np.clip((t - 37.0) / 1.0, 0, 1)
fxo = fx * (1 - np.clip((t - 37.3) / .7, 0, 1))[:, None]
m_rms = np.sqrt(np.mean(musf ** 2)); f_rms = np.sqrt(np.mean(fxo ** 2)) + 1e-9
fxo = fxo * (m_rms * .5 / f_rms)
mixd = musf * gain[:, None] + fxo
mixd = np.tanh(mixd / np.percentile(np.abs(mixd), 99.95) * .9) * .95
wr(sys.argv[3], mixd)
if len(sys.argv) > 4: wr(sys.argv[4], np.tanh(fxo * .9))
print('ok')
