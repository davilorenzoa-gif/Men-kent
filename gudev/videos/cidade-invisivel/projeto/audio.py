#!/usr/bin/env python3
"""Som do THE INVISIBLE CITY: música de referência (filtrada na abertura, na TV e no final, com corte seco)
+ sound design sintetizado aqui, sincronizado com os tempos do film.js.
Saída: audio.wav (mix), efeitos.wav (só os efeitos), musica.wav (só a música editada). Normalizar depois (ver README).
"""
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, fftconvolve, stft, istft

SR = 48000
DUR = 41.4
N = int(DUR * SR)
rng = np.random.default_rng(7)
t_all = np.arange(N) / SR

# ------------------------------------------------------------------ música
mus, sr = sf.read('assets/musica-referencia.wav')
assert sr == SR
STOP = 39.73
mus = mus[:int(STOP * SR)]
mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
# filtro no espectro (corte que varia no tempo, sem zumbido de IIR por bloco)
nfft, hop = 4096, 1024
f, tt, Z = stft(mus.T, fs=SR, nperseg=nfft, noverlap=nfft - hop)
def cutoff(x):
    c = np.full_like(x, 20000.)
    a = (x < 8.71)                                            # abertura: chega de longe
    c[a] = 220 * (20000 / 220) ** (np.clip(x[a] / 8.71, 0, 1) ** 1.7)
    b = (x >= 18.4) & (x < 21.70)                             # SIGNAL NOT FOUND: a música "dentro da TV"
    k = np.clip((x[b] - 18.4) / .3, 0, 1)
    c[b] = 20000 ** (1 - k) * 900 ** k
    d = (x >= 21.0) & (x < 21.70)
    c[d] = np.minimum(c[d], 900 * (350 / 900) ** np.clip((x[d] - 21.0) / .45, 0, 1))
    e = x >= 37.64                                            # preto: a música vai ficando longe até parar
    c[e] = 20000 * (700 / 20000) ** np.clip((x[e] - 37.64) / 1.6, 0, 1)
    return c
C = cutoff(tt)
G = 1 / np.sqrt(1 + (f[:, None] / C[None, :]) ** 8)
_, mus2 = istft(Z * G[None], fs=SR, nperseg=nfft, noverlap=nfft - hop)
mus = mus2.T[:N]
mus = np.pad(mus, ((0, max(0, N - len(mus))), (0, 0)))
# volume: começa baixo, "tela" um pouco mais baixa, saída de 12 ms no corte
env = np.ones(N)
env *= np.interp(t_all, [0, 5.9, 8.71], [.45, .8, 1])
env *= np.interp(t_all, [18.4, 18.7, 21.55, 21.70], [1, .7, .55, 1])
env *= np.interp(t_all, [37.64, 39.6], [1, .75])
env[int(STOP * SR):] = 0
fade = int(.012 * SR); i0 = int(STOP * SR) - fade
env[i0:i0 + fade] *= np.linspace(1, 0, fade)
mus *= env[:, None]

# ------------------------------------------------------------------ síntese
fx = np.zeros((N, 2))
def bp(x, lo, hi, o=2): return sosfiltfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, hi, o=2): return sosfiltfilt(butter(o, hi, 'low', fs=SR, output='sos'), x)
def hp(x, lo, o=2): return sosfiltfilt(butter(o, lo, 'high', fs=SR, output='sos'), x)
def add(t0, sig, g=1., pan=0.):
    i = int(t0 * SR); sig = sig[: max(0, N - i)]
    if sig.ndim == 1: sig = np.stack([sig * np.sqrt((1 - pan) / 2) * 1.414, sig * np.sqrt((1 + pan) / 2) * 1.414], 1)
    fx[i:i + len(sig)] += sig * g
def env_ad(n, a, d, sh=1.):
    x = np.arange(n) / SR; e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) / d) ** sh; return e
def noise(d): return rng.standard_normal(int(d * SR))
def tone(fr, d, ph=0):
    x = np.arange(int(d * SR)) / SR; fr = np.broadcast_to(fr, x.shape) if np.ndim(fr) else np.full_like(x, fr)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR + ph)
# reverb simples (ruído com decaimento) pra dar espaço
def rev(sig, dur=2.2, wet=.35, seed=1):
    r = np.random.default_rng(seed); n = int(dur * SR)
    ir = r.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR / (dur / 6.9))[:, None]
    ir = np.stack([lp(ir[:, 0], 6000), lp(ir[:, 1], 6000)], 1) * .05
    s = sig if sig.ndim == 2 else np.stack([sig, sig], 1)
    w = np.stack([fftconvolve(s[:, 0], ir[:, 0]), fftconvolve(s[:, 1], ir[:, 1])], 1)
    out = np.zeros_like(w); out[:len(s)] = s * (1 - wet); return out + w * wet
def boom(d=2.5, f0=55, f1=32, g=1.):
    n = int(d * SR); x = np.arange(n) / SR
    fr = f1 + (f0 - f1) * np.exp(-x * 6)
    s = tone(fr, d) * np.exp(-x / .7) + lp(noise(d), 160) * np.exp(-x / .25) * .6
    s += hp(noise(d), 2000) * np.exp(-x / .04) * .25
    return s * g
def whoosh(d, f0, f1, g=1., shape=.5):
    n = int(d * SR); x = np.linspace(0, 1, n)
    s = noise(d); out = np.zeros(n); seg = 2048
    for i in range(0, n, seg // 2):  # banda que se move (janelas sobrepostas)
        c = f0 * (f1 / f0) ** x[min(i, n - 1)]
        blk = s[i:i + seg]
        if len(blk) < 64: break
        y = bp(blk, max(40, c * .6), min(20000, c * 1.6)) * np.hanning(len(blk))
        out[i:i + len(y)] += y
    e = np.sin(np.pi * np.clip(x, 0, 1)) ** shape * (x ** .4)
    e = np.minimum(1, x / .7) * np.exp(-np.maximum(0, x - .7) / .08)
    return out * e * g
def riser(d, f0, f1, g=1.):
    x = np.linspace(0, 1, int(d * SR))
    s = whoosh(d, f0, f1) + tone(f0 * .5 * (f1 / f0) ** (x * .4), d) * x ** 2 * .3
    return s * g * x
def metal(d=3.0, f=180., g=1.):
    x = np.arange(int(d * SR)) / SR; s = np.zeros_like(x)
    for k, (r, a, dec) in enumerate([(1, 1, 1.4), (2.41, .6, 1.0), (3.87, .45, .7), (5.13, .3, .5), (7.02, .2, .35), (9.6, .12, .25)]):
        s += a * np.sin(2 * np.pi * f * r * x + k) * np.exp(-x / dec)
    return s * g
def click(g=1., f=3000):
    d = .03; return bp(noise(d), f * .5, min(f * 2, 20000)) * env_ad(int(d * SR), .0005, .006) * g
def static(d, g=1.):
    s = hp(noise(d), 1500); x = np.arange(len(s)) / SR
    s *= (1 + .6 * np.sign(np.sin(2 * np.pi * 37 * x)) * rng.random()) * .5
    return s * g

# 1 · cidade: sub e vento ao longe
amb = lp(noise(9.5), 300) * .5 + lp(noise(9.5), 90) * .8 + tone(41, 9.5) * .25
amb *= np.interp(np.arange(len(amb)) / SR, [0, 3, 7.5, 9.5], [0, .8, .6, 0])
add(0, np.stack([amb, np.roll(amb, 900)], 1), .5)
add(2.1, rev(tone(np.linspace(196, 194, int(3 * SR)), 3) * env_ad(int(3 * SR), .8, 1.2) * .05, 3, .6), 1)   # nota longa no título
add(5.9, rev(whoosh(1.0, 300, 900, .25), 1.5, .5), 1)
# 3 · negócios: cada corte com o som do lugar, baixo
add(8.71, rev(click(.25, 900), 1.2, .5), 1, -.2)
add(10.12, rev(metal(.6, 520, .03), .8, .4), 1, .2)
sp = static(1.3, .18) * env_ad(int(1.3 * SR), .05, .6)               # faíscas do esmeril
sp *= (rng.random(len(sp)) < .02) * 3 + .4
add(11.54, bp(sp, 2500, 9000), .55, .1)
add(11.54, bp(noise(1.3), 300, 1400) * np.sin(2 * np.pi * 7 * np.arange(int(1.3 * SR)) / SR) ** 2 * env_ad(int(1.3 * SR), .05, .5) * .08, 1)
add(12.95, whoosh(1.4, 250, 1400, .3), 1, -.5)                      # carro passando reto
add(13.6, whoosh(1.0, 900, 200, .18), 1, .6)
# 4 · câmera de segurança: servo + bip
servo = tone(150 + 40 * np.sin(np.linspace(0, 6, int(.9 * SR))), .9) * .5 + bp(noise(.9), 500, 2500) * .4
add(14.5, servo * env_ad(len(servo), .05, .4) * .12, 1, .3)
add(15.2, tone(2400, .08) * .05, 1)
# 5 · monitores: zumbido de CRT, relés, chiado quando cai o sinal
d5 = 21.0 - 15.77; x5 = np.arange(int(d5 * SR)) / SR
hum = sum(np.sin(2 * np.pi * 60 * k * x5) / k for k in range(1, 7)) * .05 + np.sin(2 * np.pi * 15734 * x5) * .004
hum *= np.minimum(1, x5 / .2)
add(15.77, hum, 1)
add(15.77, rev(click(.5, 1200), 1, .3), 1)
lost = [16.47, 16.56, 16.82, 16.91, 17.18, 17.27, 17.53, 17.62, 17.88, 17.97, 18.23, 18.32, 18.58, 18.67]
for k, tl in enumerate(lost):
    add(tl, click(.35, 1800), 1, (k % 3 - 1) * .5)
    add(tl, static(.25, .08) * env_ad(int(.25 * SR), .003, .08), 1, (k % 3 - 1) * .5)
add(18.22, static(.4, .14) * env_ad(int(.4 * SR), .005, .15), 1)
# 6 · SIGNAL NOT FOUND
crt = static(2.2, .05) * np.interp(np.arange(int(2.2 * SR)) / SR, [0, .1, 2.0, 2.2], [1, .5, .4, 0])
add(18.58, crt, 1)
for b in [19.30, 19.99, 20.69]: add(b, static(.18, .14) * env_ad(int(.18 * SR), .002, .05), 1)
off = tone(np.geomspace(3200, 40, int(.5 * SR)), .5) * env_ad(int(.5 * SR), .002, .25) * .12 + lp(noise(.5), 200) * env_ad(int(.5 * SR), .001, .08) * .35
add(20.72, rev(off, 1.5, .4), 1)
add(21.41, rev(tone(880, 1.0) * env_ad(int(SR), .002, .3) * .05 + tone(55, 1) * env_ad(int(SR), .01, .25) * .4, 2, .5), 1)
add(21.70 - .5, riser(.5, 200, 4000, .25), 1)
# 7 · o pulso
add(21.70, rev(boom(3.2, 70, 30, .42), 3, .35), 1)
add(21.70, whoosh(1.6, 4000, 300, .22), 1)
add(23.52, whoosh(1.9, 300, 2600, .25), 1, -.3)
# 9 · varreduras: a fachada vira site
for s, extra in [(26.33, 'farol'), (27.75, 'solda'), (29.16, 'rua')]:
    zap = whoosh(.65, 600, 7000, .3) + tone(np.geomspace(300, 2400, int(.65 * SR)), .65) * np.linspace(0, 1, int(.65 * SR)) ** 2 * .05
    add(s - .04, zap, 1, -.6); add(s, rev(boom(1.0, 90, 50, .2), 1.2, .3), 1)
    add(s + .62, click(.3, 5000), 1, .6)
add(26.33, rev(click(.6, 700), .8, .3), 1)                              # farol ligando
arc = hp(noise(.9), 1800) * ((rng.random(int(.9 * SR)) < .06) * 2.2 + .25) * env_ad(int(.9 * SR), .02, .4) * .12
add(27.75, arc, 1, .2)
# 10 · salão
add(29.88, rev(boom(2.2, 45, 28, .22), 3.5, .55), 1)
add(29.88, rev(tone(98, 1.4) * env_ad(int(1.4 * SR), .2, .5) * .06, 3, .7), 1)
add(30.95 - .02, riser(.35, 300, 6000, .25), 1)
# 11 · túnel
add(31.28, whoosh(1.0, 5000, 400, .45), 1)
for k, b in enumerate([31.98, 32.69, 33.41]): add(b - .25, whoosh(.5, 500, 3500, .22 + .06 * k), 1, (-1) ** k * .5)
add(33.4, riser(.69, 400, 9000, .45), 1)
# 12 · logo
add(34.09, rev(boom(3.4, 60, 30, .45) + metal(3.4, 155, .08), 3.5, .4), 1)
add(34.25, rev(whoosh(1.35, 1800, 6000, .1), 1.5, .5), 1, -.4)
add(36.22, rev(tone(523.25, .9) * env_ad(int(.9 * SR), .003, .25) * .07, 1.6, .5), 1); add(36.22, click(.3, 6000), 1)
# 13 · preto e a frase
add(37.64, rev(lp(noise(.5), 140) * env_ad(int(.5 * SR), .002, .1) * .4, 2.5, .5), 1)
add(39.73, rev(boom(3.0, 50, 26, .6), 4, .45), 1)
add(39.73, rev(metal(2.0, 110, .05), 3, .6), 1)

# ------------------------------------------------------------------ mix
fx = fx[:N]
fxg = .55
mix = mus + fx * fxg
peak = np.abs(mix).max()
sf.write('musica.wav', mus.astype(np.float32), SR)
sf.write('efeitos.wav', (fx * fxg).astype(np.float32), SR)
sf.write('audio_bruto.wav', mix.astype(np.float32), SR)
print('pico', peak)
