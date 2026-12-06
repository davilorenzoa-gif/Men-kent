#!/usr/bin/env python3
"""Som do PORTA ABERTA.

Foley sintetizado no tempo exato dos eventos do filme (events.json) e do trajeto
da câmera (campath.json), mais a música de referência entrando em 3,0 s.

  W=320 H=180 node render.js events      -> events.json
  W=320 H=180 node render.js campath     -> campath.json
  python3 som.py <musica.wav> <pasta_saida>

Saída: musica.wav (só a música no lugar), efeitos.wav (só o foley), mix.wav.
Nada aqui é sample de terceiro: todo efeito é gerado por código.
"""
import json, sys, os
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
ev = json.load(open('events.json')); T = ev['T']; BP = ev['BP']; O = ev['O']
cam = np.array(json.load(open('campath.json')))           # t, px, py, pz, qx, qy, qz
DUR = T['end'] + .1
N = int(DUR * SR)
rng = np.random.default_rng(87)
FX = np.zeros((N, 2))      # bus seco
REV = np.zeros((N, 2))     # envio pro reverb
tt = np.arange(N) / SR

# ------------------------------------------------------------------ utilitários
def filt(x, kind, f, order=2):
    sos = butter(order, f, kind, fs=SR, output='sos')
    return sosfilt(sos, x, axis=0)

def noise(n, ch=1):
    return rng.standard_normal((n, ch)) if ch > 1 else rng.standard_normal(n)

def adsr(n, a, d, curve=4.):
    """ataque linear em a s, queda exponencial (constante d s)."""
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1.) * np.exp(-np.maximum(t - a, 0) / d)
    return e

def panlr(sig, pan):
    """pan -1 (esq) .. 1 (dir), potência constante; pan pode ser vetor."""
    a = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.stack([sig * np.cos(a), sig * np.sin(a)], 1)

def put(sig, t0, gain=1., pan=0., rev=0., bus=None):
    if sig.ndim == 1: sig = panlr(sig, pan)
    i = int(round(t0 * SR)); s = 0
    if i < 0: s = -i; i = 0
    j = min(N, i + len(sig) - s)
    if j <= i: return
    (bus if bus is not None else FX)[i:j] += sig[s:s + j - i] * gain
    if rev: REV[i:j] += sig[s:s + j - i] * gain * rev

def db(x): return 10 ** (x / 20)

def note(n):   # nome -> Hz (A4 = 440)
    names = {'C': -9, 'C#': -8, 'Db': -8, 'D': -7, 'D#': -6, 'Eb': -6, 'E': -5, 'F': -4, 'F#': -3, 'Gb': -3, 'G': -2, 'G#': -1, 'Ab': -1, 'A': 0, 'A#': 1, 'Bb': 1, 'B': 2}
    k, o = n[:-1], int(n[-1])
    return 440 * 2 ** ((names[k] + (o - 4) * 12) / 12)

# câmera no tempo de amostra
ct = cam[:, 0]
def cam_at(ts):
    p = np.stack([np.interp(ts, ct, cam[:, k]) for k in (1, 2, 3)], -1)
    q = np.stack([np.interp(ts, ct, cam[:, k]) for k in (4, 5, 6)], -1)
    return p, q

def ear(ts, P):
    """distância e pan (direita da tela = -x quando a câmera olha +z) de um ponto P(t) visto da câmera."""
    p, q = cam_at(ts)
    f = q - p; f /= np.linalg.norm(f, axis=-1, keepdims=True)
    r = np.cross(f, np.array([0, 1., 0])); r /= np.linalg.norm(r, axis=-1, keepdims=True) + 1e-9
    v = P - p; d = np.linalg.norm(v, axis=-1)
    return d, np.clip(np.sum(v * r, -1) / (d + 1e-6) * 1.4, -1, 1)

# ------------------------------------------------------------------ sons-base
def click(bright=1., body=180., n=.09):
    m = int(n * SR); t = np.arange(m) / SR
    tr = noise(m) * np.exp(-t / .0016)
    tr = filt(tr, 'highpass', 1800 * bright)
    ring = np.sin(2 * np.pi * 2900 * bright * t) * np.exp(-t / .006) * .5
    th = np.sin(2 * np.pi * body * t) * np.exp(-t / .018) * .8
    return (tr * .9 + ring + th) * .7

def wood_tick(f=2600, n=.06):
    m = int(n * SR); t = np.arange(m) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t / .007) + .5 * np.sin(2 * np.pi * f * 1.51 * t) * np.exp(-t / .004)
    s += filt(noise(m) * np.exp(-t / .002), 'highpass', 3000) * .4
    return s * .6

def bell(f0, n=2.6, bright=1.):
    m = int(n * SR); t = np.arange(m) / SR
    s = np.zeros(m)
    for r, a, d in [(1, 1, 1.4), (2.0, .55, .9), (2.76, .4, .6), (4.07, .25, .35), (5.43, .18, .22), (6.8, .1, .14)]:
        s += a * bright ** (r > 2) * np.sin(2 * np.pi * f0 * r * t + rng.random() * 6) * np.exp(-t / d)
    s += filt(noise(m) * np.exp(-t / .003), 'highpass', 4000) * .3
    return s * .35

def pluck(f, n=1.2, d=.35):
    m = int(n * SR); t = np.arange(m) / SR
    s = np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t) * np.exp(-t / (d * .4)) + .12 * np.sin(6 * np.pi * f * t) * np.exp(-t / (d * .25))
    return s * np.minimum(t / .003, 1) * np.exp(-t / d) * .5

def ui_blip(f=2400, n=.12):
    m = int(n * SR); t = np.arange(m) / SR
    return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2 * t)) * np.minimum(t / .002, 1) * np.exp(-t / .025) * .35

def metal_hit(n=.12, f0=1.):
    m = int(n * SR); t = np.arange(m) / SR
    x = noise(m) * np.exp(-t / .006)
    s = np.zeros(m)
    for f, q in [(820, .5), (2100, .35), (3600, .25), (5200, .15)]:
        ff = f * f0 * (1 + .06 * (rng.random() - .5))
        s += q * filt(x, 'bandpass', [ff * .93, ff * 1.07]) * 6
    s += np.sin(2 * np.pi * 140 * t) * np.exp(-t / .02) * .3
    return s

# ------------------------------------------------------------------ 1) ambiente: tom de sala, cidade ao longe, pássaros na aurora
dawn = np.clip((tt - T['dawn']) / 2.0, 0, 1)
brown = np.cumsum(noise(N)) ; brown = filt(brown, 'highpass', 25); brown /= np.abs(brown).max()
room = filt(brown, 'lowpass', 260) * 4
city = filt(noise(N), 'bandpass', [180, 900]) * (.55 + .45 * np.sin(2 * np.pi * tt / 7.3) * np.sin(2 * np.pi * tt / 3.1))
amb = room * db(-40) + city * db(-50) * (1 - .6 * dawn)
fade_in = np.clip(tt / .6, 0, 1)
put(np.stack([amb, np.roll(amb, 1500)], 1) * fade_in[:, None], 0)

for k in range(70):                      # pássaros: grupos de pios curtos (FM descendente)
    t0 = T['dawn'] + .3 + rng.random() * (T['end'] - T['dawn'] - .8)
    g = db(-36) * (1.4 if t0 > T['shaft'] else 1.)
    pan = rng.uniform(-.9, .9); f = rng.uniform(2800, 5200)
    for j in range(rng.integers(2, 6)):
        m = int(.05 * SR); t = np.arange(m) / SR
        fr = f * (1.25 - .45 * t / .05) * (1 + .06 * np.sin(2 * np.pi * 70 * t))
        s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .05) ** 2
        put(s, t0 + j * rng.uniform(.06, .1), g, pan, rev=.5)

# ------------------------------------------------------------------ 2) vento: acompanha a velocidade da câmera (toda aproximação e afastamento)
pv = cam[:, 1:4]; vel = np.gradient(pv, ct, axis=0)
spd = np.linalg.norm(vel, axis=1)
k = np.ones(15) / 15; spd = np.convolve(spd, k, 'same')
fwd = cam[:, 4:7] - pv; fwd /= np.linalg.norm(fwd, axis=1, keepdims=True)
toward = np.sum(vel * fwd, 1) / (np.linalg.norm(vel, axis=1) + 1e-6)          # +1 aproximando, -1 afastando
right = np.cross(fwd, [0, 1., 0]); right /= np.linalg.norm(right, axis=1, keepdims=True) + 1e-9
lat = np.sum(vel * right, 1) / (np.linalg.norm(vel, axis=1) + 1e-6)
S = np.interp(tt, ct, spd); TW = np.interp(tt, ct, np.convolve(toward, k, 'same')); LT = np.interp(tt, ct, np.convolve(lat, k, 'same'))
# força do vento: velocidade linear e a angular percebida (velocidade / distância até o alvo)
Dq = np.linalg.norm(cam[:, 4:7] - pv, axis=1); ang = np.convolve(spd / np.maximum(Dq, 3), k, 'same')
A = np.interp(tt, ct, ang)
amp = np.clip(np.maximum((S - 8) / 30, (A - .3) / 1.2), 0, 1) ** .8
wn = noise(N, 2)
w_lo = filt(wn, 'bandpass', [120, 520]); w_mid = filt(wn, 'bandpass', [450, 1500]); w_hi = filt(wn, 'bandpass', [1400, 4200])
bright = np.clip(.5 + .5 * TW, 0, 1)                        # aproximando: mais agudo; afastando: mais grave
wind = w_lo * (amp * 1.0)[:, None] + w_mid * (amp ** 1.4 * (.35 + .5 * bright))[:, None] + w_hi * (amp ** 2.2 * .45 * bright)[:, None]
gust = 1 + .25 * np.sin(2 * np.pi * tt * .7)[:, None] * np.sin(2 * np.pi * tt * 1.9 + 1)[:, None]
panw = np.clip(-LT * .6, -1, 1)          # o ar passa pro lado contrário do movimento
a = (panw + 1) * np.pi / 4
wind = wind * gust * np.stack([np.cos(a), np.sin(a)], 1) * 1.41
put(wind * db(-17), 0)

# ------------------------------------------------------------------ 3) os dois cliques e a luz da janela
put(click(1.0, 150), T['click1'], db(-12), 0, rev=.25)                       # interruptor
hum_n = int(4.5 * SR); th = np.arange(hum_n) / SR
hum = sum(np.sin(2 * np.pi * 120 * h * th) / h for h in (1, 2, 3, 5)) * np.minimum(th / .05, 1) * np.clip(1 - (th - 2.5) / 2, 0, 1)
put(hum * .5, T['click1'] + .01, db(-42), 0)
put(click(1.5, 300, .05), T['click2'], db(-17), .15, rev=.15)                  # mouse
put(ui_blip(1568), T['click2'] + .05, db(-26), .15, rev=.3)                   # a tela acende (G6)

# ------------------------------------------------------------------ 4) postes acendendo (relé + zumbido de vapor de sódio)
def lamp_on(t0, x):
    d, pan = ear(np.array([t0]), np.array([[x, 9.4, -3.5]]))
    g = db(-16) / (1 + (d[0] / 25) ** 2) ** .5
    put(click(.8, 220, .06), t0, g * .8, pan[0], rev=.3)
    m = int(1.4 * SR); t = np.arange(m) / SR
    bz = sum(np.sin(2 * np.pi * 120 * h * t + rng.random()) / h for h in (1, 2, 3, 4, 6)) * (1 + .3 * noise(m) * .2)
    bz *= np.minimum(t / .03, 1) * np.exp(-t / .5) * (1 + .5 * np.exp(-t / .08))
    put(filt(bz, 'bandpass', [100, 2000]), t0 + .01, g * .45, pan[0], rev=.2)
for key, x in [('lamp10', 10), ('lampM10', -10), ('lampM30', -30)]: lamp_on(T[key], x)
for t0, x in zip(T['lampPing'], [30, 50]): lamp_on(t0, x)

# ------------------------------------------------------------------ 5) porta da Andrade (trinco + rangido)
def door(t0, x, g=db(-20), creak=True):
    d, pan = ear(np.array([t0]), np.array([[x, 2, 8]]))
    g = g / (1 + (d[0] / 25) ** 2) ** .5
    put(click(.6, 160, .08), t0, g, pan[0], rev=.3)
    if creak:
        m = int(.55 * SR); t = np.arange(m) / SR
        f = 260 + 140 * t / .55 + 25 * np.sin(2 * np.pi * 9 * t)
        ph = np.cumsum(f * (1 + .05 * noise(m) * .3)) / SR
        cr = np.sign(np.sin(2 * np.pi * ph)) * (.6 + .4 * np.abs(noise(m)))
        cr = filt(cr, 'bandpass', [400, 2600]) * np.sin(np.pi * np.clip(t / .55, 0, 1)) ** 1.5
        put(cr, t0 + .05, g * .35, pan[0], rev=.3)
door(T['andDoor'], 5)

# ------------------------------------------------------------------ 6) carros passando (motor + pneu, doppler, pan)
def car(t0, t1, xfun, z=1.3, g=db(-12), base=52):
    ts = np.arange(int(t0 * SR), min(N, int(t1 * SR))) / SR
    X = xfun(ts); P = np.stack([X, np.ones_like(X), np.full_like(X, z)], -1)
    d, pan = ear(ts, P)
    vr = np.gradient(d, ts)                                            # cm/s, + se afastando
    f = base * (1 - .12 * np.tanh(vr / 25))
    ph = np.cumsum(f) / SR
    eng = sum(np.sin(2 * np.pi * h * ph) * (.8 / h) for h in range(1, 9))
    eng = filt(eng, 'lowpass', 900)
    tire = filt(rng.standard_normal(len(ts)), 'bandpass', [250, 2500]) * .6
    a = 1 / (1 + (d / 7) ** 2)
    edge = np.minimum(np.minimum(ts - t0, t1 - ts) / .3, 1)
    s = (eng * .7 + tire) * a * edge
    put(panlr(s, pan), t0, g)
c1 = T['car1']
car(c1 - .6, c1 + 2.8, lambda t: -60 + (45 + 60) * (t - c1 + .4) / 3.0)
eio = lambda u: np.where(u < .5, 2 * u * u, 1 - (-2 * u + 2) ** 2 / 2)
c2 = T['car2']
car(c2 - .2, T['time'] + 1, lambda t: -34 + 80 * eio(np.clip((t - c2) / (T['time'] - c2 + .6), 0, 1)), g=db(-15), base=60)

# ------------------------------------------------------------------ 7) chuva no vidro da Péçaí
r0, r1 = T['push'] - 1.2, T['fly'] + 3.0
ts = np.arange(int(r0 * SR), int(r1 * SR)) / SR
dE = np.clip((ts - r0) / 1.2, 0, 1) * (1 - np.clip((ts - (T['fly'] + 1.5)) / 1.5, 0, 1))
dd, _ = ear(ts, np.array([-34, 1.6, 8.4]))
near = 1 / (1 + (dd / 9) ** 2) ** .5
bed = filt(rng.standard_normal((len(ts), 2)), 'highpass', 2500) * .12
put(bed * (dE * near)[:, None], r0, db(-24))
nd = int((r1 - r0) * 70)
for k in range(nd):
    t0 = r0 + rng.random() * (r1 - r0); i = int((t0 - r0) * SR)
    if i >= len(ts): continue
    m = int(.012 * SR); t = np.arange(m) / SR
    s = np.sin(2 * np.pi * rng.uniform(2200, 6500) * t) * np.exp(-t / .0025) + noise(m) * np.exp(-t / .001) * .5
    put(s, t0, db(-22) * dE[i] * near[i] * rng.uniform(.3, 1), rng.uniform(-.8, .8))

# ------------------------------------------------------------------ 8) a borda que varre o vidro + o desenho que voa
m = int(1.3 * SR); t = np.arange(m) / SR
f = 380 * 2 ** (2 * t / 1.25)
sw = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)) * np.sin(np.pi * np.clip(t / 1.3, 0, 1)) ** .7
sw += filt(noise(m), 'bandpass', [3000, 8000]) * .15 * np.sin(np.pi * np.clip(t / 1.3, 0, 1))
put(np.stack([sw, np.roll(sw, 240)], 1), T['border'], db(-30), rev=.4)
put(pluck(note('G5'), 1.5, .5), T['border'] + 1.25, db(-26), 0, rev=.5)
m = int(1.1 * SR); t = np.arange(m) / SR                                   # swoosh subindo
x = noise(m, 2); env = np.sin(np.pi * np.clip(t / 1.1, 0, 1)) ** 2
swo = filt(x, 'bandpass', [700, 2600]) * env[:, None] + filt(x, 'bandpass', [2500, 7000]) * (env * t / 1.1)[:, None] * .7
put(swo, T['fly'] - .15, db(-24), rev=.3)
pent = [note(n) for n in ('C6', 'Eb6', 'F6', 'G6', 'Bb6', 'C7', 'Eb7')]
for k in range(46):                                                        # faíscas: grãos na pentatônica de Dó menor
    t0 = T['fly'] + rng.random() ** 1.3 * 1.9
    put(pluck(rng.choice(pent), .5, .09), t0, db(-34) * rng.uniform(.4, 1), rng.uniform(-.9, .9), rev=.6)
for t0, n in zip(T['win3'], ('C5', 'Eb5', 'G5')):                          # três janelas se acendem no desenho
    put(pluck(note(n), 1.6, .45), t0, db(-24), 0, rev=.5)

# ------------------------------------------------------------------ 9) os três negócios respondem
# Péçaí: porta de vidro + sininho
d, pan = ear(np.array([T['peDoor']]), np.array([[-34, 2, 8]]))
door(T['peDoor'], -34, db(-24), creak=False)
put(bell(note('C6')), T['peDoor'] + .08, db(-19), pan[0], rev=.6)
put(bell(note('G6')), T['peDoor'] + .2, db(-23), pan[0], rev=.6)
# Katraka: porta de aço enrolando (chacoalho em semicolcheias) + baque no topo
d, pan = ear(np.array([T['kaShut']]), np.array([[-17, 2.5, 8]]))
g = db(-16) / (1 + (d[0] / 25) ** 2) ** .5
for j in range(8):
    put(metal_hit(.14, 1 + .02 * j), T['kaShut'] + j * BP / 4 + rng.uniform(-.008, .008), g * (.65 + .35 * rng.random()), pan[0], rev=.25)
m = int(1.35 * SR); t = np.arange(m) / SR
roll = filt(noise(m), 'bandpass', [90, 700]) * np.sin(np.pi * np.clip(t / 1.35, 0, 1)) * (1 + .5 * np.sin(2 * np.pi * t / (BP / 4)))
put(roll, T['kaShut'], g * .5, pan[0])
put(metal_hit(.2, .7), T['kaShut'] + 8 * BP / 4 + .02, g * 1.1, pan[0], rev=.35)
# Andrade: fita de LED acendendo (zíper elétrico da esquerda pra direita)
m = int(.5 * SR); t = np.arange(m) / SR
buzz = sum(np.sign(np.sin(2 * np.pi * 100 * h * t)) / h for h in (1, 2, 3)) * (1 + .4 * np.sin(2 * np.pi * 50 * t))
z = np.zeros(m)
for i0 in range(0, m, 1200):                                               # passa-alta que sobe em blocos
    fc = 200 * 15 ** (i0 / m)
    z[i0:i0 + 1200] = filt(buzz[i0:i0 + 1200], 'highpass', fc)
z *= np.minimum(t / .01, 1) * np.exp(-t / .3)
panz = np.linspace(.6, -.6, m)                                             # +x vira esquerda da tela; a fita cresce pra +x
put(panlr(z, panz), T['anStrip'], db(-25), rev=.2)
put(click(.7, 90, .1), T['anStrip'], db(-20), 0)
# fichas dos sites aparecendo (tique de interface)
for key in ('peDoor', 'kaShut', 'anStrip'):
    put(ui_blip(2093), T[key] + .32, db(-31), .5, rev=.3); put(ui_blip(3136), T[key] + .39, db(-35), .5, rev=.3)

# ------------------------------------------------------------------ 10) relógio: tique-taque na batida, depois o tempo dispara (time-lapse)
t0 = T['time']; k = 0
while t0 < T['lapse']:
    put(wood_tick(2600 if k % 2 == 0 else 1950), t0, db(-17), -.1, rev=.3); t0 += BP / 2; k += 1
t0 = T['lapse']; per = BP / 2; L = T['dawn'] - T['lapse']
while t0 < T['dawn'] - .05:
    u = (t0 - T['lapse']) / L
    put(wood_tick((2600 if k % 2 == 0 else 1950) * (1 + .5 * u), .04), t0, db(-17) * (1 - .55 * u), -.1)
    per = max(BP / 2 * (1 - u) ** 2.4, 1 / 45); t0 += per; k += 1
m = int((L + .9) * SR); t = np.arange(m) / SR
u = np.clip(t / L, 0, 1)
rush = np.zeros((m, 2)); x = noise(m, 2)
for i0 in range(0, m, 2400):
    fc = 300 * 12 ** u[i0]
    rush[i0:i0 + 2400] = filt(x[i0:i0 + 2400], 'bandpass', [fc * .6, min(fc * 1.6, 20000)])
rush *= (u ** 2 * np.exp(-np.maximum(t - L, 0) / .25))[:, None]
put(rush, T['lapse'], db(-23), rev=.3)
m = int(3.0 * SR); t = np.arange(m) / SR                                   # a aurora "floresce"
bloom = (np.sin(2 * np.pi * note('C3') * t) + .5 * np.sin(2 * np.pi * note('G3') * t)) * np.minimum(t / .08, 1) * np.exp(-t / 1.1)
put(bloom, T['dawn'], db(-28), rev=.5)

# ------------------------------------------------------------------ 11) o trem: buzina ao longe, trilhos no tempo da música, passagem
def horn(n=.38):
    m = int(n * SR); t = np.arange(m) / SR
    s = sum(np.sign(np.sin(2 * np.pi * note(nn) * t)) * .3 + np.sin(2 * np.pi * note(nn) * t) for nn in ('G4', 'Bb4', 'D5'))
    s = filt(s, 'lowpass', 1800) * np.minimum(t / .03, 1) * np.minimum((n - t) / .06, 1)
    return s * .2
put(horn(.34), T['train'] + .25, db(-27), -.7, rev=.9)
put(horn(.6), T['train'] + .72, db(-27), -.7, rev=.9)
xfront = lambda t: -7 + (t - (T['trainHit'] - .6)) * 18
def train_near(ts):
    p, _ = cam_at(ts)
    xf = xfront(ts); xr = xf - 58
    nx = np.clip(p[:, 0], xr, xf)
    P = np.stack([nx, np.full_like(nx, 3.), np.full_like(nx, -16.)], -1)
    return ear(ts, P)
TR_END = T['demo'][0]                                                      # o trem sai de cena antes das demonstrações
ts = np.arange(int(T['train'] * SR), int((TR_END + 1.2) * SR)) / SR
d, pan = train_near(ts)
a = 1 / (1 + (d / 14) ** 2)
rum = filt(rng.standard_normal(len(ts)), 'lowpass', 220) * 1.6 + filt(rng.standard_normal(len(ts)), 'bandpass', [300, 1400]) * .4
put(panlr(rum * a, pan * .7), T['train'], db(-14))
t0 = T['train'] + BP
while t0 < TR_END + 1.0:                                                   # clack-clack nas colcheias
    i = int((t0 - T['train']) * SR)
    if 0 <= i < len(ts):
        for dt in (0, .075):
            put(metal_hit(.08, .55), t0 + dt, db(-13) * a[i] * (1 if dt == 0 else .7), pan[i] * .7)
    t0 += BP / 2
m = int(1.6 * SR); t = np.arange(m) / SR                                   # o vento do trem passando
pw = filt(noise(m, 2), 'bandpass', [300, 3000]) * (np.exp(-((t - .5) / .3) ** 2))[:, None]
put(pw, T['trainHit'] - .7, db(-18))

# ------------------------------------------------------------------ 11b) as demonstrações: o celular entra, os sites funcionam, a maquete responde
ACT = ev['ACT']; D1, D2, D3 = T['demo']
def whoosh(n, f0, f1, up=True):
    m = int(n * SR); t = np.arange(m) / SR; u = t / n
    x = noise(m, 2); out = np.zeros((m, 2))
    for i0 in range(0, m, 1200):
        fc = f0 * (f1 / f0) ** u[i0]
        out[i0:i0 + 1200] = filt(x[i0:i0 + 1200], 'bandpass', [fc * .6, min(fc * 1.7, 20000)])
    env = np.sin(np.pi * np.clip(u, 0, 1)) ** (1.2 if up else 2)
    return out * env[:, None]
def glass_tap(f=3400):
    m = int(.08 * SR); t = np.arange(m) / SR
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .006) + .6 * np.sin(2 * np.pi * f * 1.37 * t) * np.exp(-t / .004) + filt(noise(m) * np.exp(-t / .0015), 'highpass', 2500) * .5) * .5
def thud(f=95, n=.18, wood=0.):
    m = int(n * SR); t = np.arange(m) / SR
    s = np.sin(2 * np.pi * f * t * (1 + .4 * np.exp(-t / .01))) * np.exp(-t / .035)
    s += filt(noise(m) * np.exp(-t / .006), 'lowpass', 1400) * .5
    if wood: s += wood * (np.sin(2 * np.pi * 520 * t) * np.exp(-t / .012) + .5 * np.sin(2 * np.pi * 870 * t) * np.exp(-t / .008))
    return s
def rattle(k, f0=1., spread=.05):
    m = int((spread * k + .25) * SR); s = np.zeros(m)
    for j in range(k):
        h = metal_hit(.14, f0 * (1 + .08 * (rng.random() - .5))); i = int(rng.random() * spread * k * SR); s[i:i + len(h)] += h[:m - i] * rng.uniform(.4, 1)
    return s
def at(P, t0):
    d, pan = ear(np.array([t0]), np.array([P])); return 1 / (1 + (d[0] / 22) ** 2) ** .5, float(pan[0]) * .8
PHX = .45                                                                  # o celular fica à direita (H) / no centro (V)
META = {k: json.load(open(f'assets/demo/{k}/meta.json')) for k in ('pecai', 'katraka', 'andrade')}
def fly(t0, t1, pan1, g=db(-27), f0=700, f1=3400):
    """o objeto sai da tela e voa até a maquete: sopro que acompanha (pan do celular até o destino)"""
    w = whoosh(t1 - t0 + .12, f0, f1); n = len(w); pp = np.linspace(PHX, pan1, n)
    w[:, 0] *= np.sqrt((1 - pp) / 2) * 1.41; w[:, 1] *= np.sqrt((1 + pp) / 2) * 1.41
    put(w, t0 - .02, g, 0, rev=.3)
def land(t0, f, P, g, wood=0.):
    gg, pan = at(P, t0)
    put(thud(f, .2, wood), t0, g * gg, pan, rev=.2)
    put(thud(f * 1.2, .07, wood * .6), t0 + .26, g * gg * .3, pan)
    return gg, pan
# o celular cai do alto e quica no asfalto; nas trocas de loja ele salta (vento que acompanha a câmera) e assenta; sai subindo
put(whoosh(.55, 2600, 600, up=False), D1 - .42, db(-26), PHX, rev=.3)
put(thud(150, .14), D1 + .15, db(-22), PHX, rev=.15); put(glass_tap(2200), D1 + .15, db(-33), PHX, rev=.2)
put(thud(170, .06), D1 + .15 + .26, db(-32), PHX)
for a_, b_ in ((37.2, 38.8), (42.1, 43.7)):
    w = whoosh(b_ - a_ + .2, 320, 1400); w[:, 0] *= np.linspace(1.2, .6, len(w)); w[:, 1] *= np.linspace(.6, 1.2, len(w))
    put(w, a_ - .05, db(-24), 0, rev=.3)                                                 # vento do salto
    put(thud(140, .12), b_, db(-23), PHX, rev=.15); put(glass_tap(2300), b_, db(-34), PHX, rev=.2)
    put(ui_blip(2637), b_ + .1, db(-33), PHX, rev=.3)                                     # o site novo acende
put(whoosh(.75, 500, 2800), T['songEnd'] - .2, db(-27), PHX, rev=.3)
# toque no vidro (o dedo invisível): blip que sobe na pentatônica em cada site
for nm, scale in (('pecai', ['C6', 'Eb6', 'F6', 'G6']), ('katraka', ['G5', 'Bb5', 'D6']), ('andrade', ['C6', 'D6', 'Eb6', 'G6'])):
    for k, tp in enumerate(META[nm]['taps']):
        put(glass_tap(), tp['t'] - .02, db(-26), PHX, rev=.15)
        put(ui_blip(note(scale[k % len(scale)])), tp['t'] + .02, db(-29), PHX, rev=.3)
# Péçaí: a caixa (e o pote) sai da tela, voa e cai no palete
PE = [-33.6, .5, 5.6]
for k, a0 in enumerate(ACT['pecai']):
    tp = META['pecai']['taps'][k]['t']; _, pan = at(PE, a0)
    fly(tp, a0, pan, db(-26))
    land(a0, 110 - 8 * k, PE, db(-15), wood=.35)
# Katraka: duas luzes saem da tela e entram nos faróis do Fusca (lanterna -> baixo -> alto)
KAP = [-17.2, .8, 3.4]
for k, a0 in enumerate(ACT['katraka']):
    tp = META['katraka']['taps'][k]['t']; g, pan = at(KAP, a0)
    fly(tp, a0, pan, db(-28), 1200, 5200)
    put(click(.9 + .15 * k, 140, .07), a0, db(-18) * g, pan, rev=.25)                  # relé do farol
    m = int(1.2 * SR); t = np.arange(m) / SR                                        # zumbido quente que acende
    hm = sum(np.sin(2 * np.pi * 60 * (k + 1) * h * t) / h for h in (1, 2, 3)) * np.minimum(t / .04, 1) * np.exp(-t / (.25 + .2 * k))
    put(filt(hm, 'lowpass', 1400), a0 + .01, db(-32 + 3 * k) * g, pan, rev=.3)
    if k == 2:
        m = int(.9 * SR); t = np.arange(m) / SR                                     # farol alto: o facho "abre"
        put(np.sin(2 * np.pi * note('G2') * t) * np.minimum(t / .02, 1) * np.exp(-t / .3), a0, db(-23), pan, rev=.3)
        put(whoosh(.5, 900, 5000), a0 - .05, db(-32), pan, rev=.3)
# Andrade: o desenho do site sai da tela e vira o vergalhão (corte), depois estribos, armação e a etiqueta de entrega
AN = [4.6, .4, 5.7]
s0, s1, s2, s3 = ACT['andrade']
for k, a0 in enumerate(ACT['andrade']):
    tp = META['andrade']['taps'][k]['t']; _, pan = at(AN, a0)
    fly(tp, a0, pan, db(-25 if k == 0 else -28), 600 if k == 0 else 1000, 3000 if k == 0 else 4200)
g, pan = at(AN, s0)
put(thud(120, .16, wood=.6), s0 - .06 + .09, db(-19) * g, pan, rev=.2)                  # caibros
put(rattle(9, .8, .012), s0 + .09, db(-16) * g, pan, rev=.3)                            # feixe de vergalhão
put(thud(70, .25), s0 + .09, db(-18) * g, pan)
put(rattle(6, 1.5, .02), s1 + .09, db(-22) * g, pan, rev=.3)                            # estribos (leves)
put(rattle(12, .9, .01), s2 + .09, db(-15) * g, pan, rev=.35)                           # a armação montada
put(thud(80, .3), s2 + .09, db(-17) * g, pan)
m = int(.12 * SR); t = np.arange(m) / SR                                                # etiqueta: papel + tique de entrega
put(filt(noise(m), 'bandpass', [1500, 5000]) * np.exp(-t / .03), s3 + .09, db(-26) * g, pan)
put(ui_blip(2093), s3 + .15, db(-29), PHX, rev=.3); put(ui_blip(3136), s3 + .23, db(-32), PHX, rev=.3)

# ------------------------------------------------------------------ 12) a música acaba: grave que floresce, pad e o letreiro de luz
m = int(4.0 * SR); t = np.arange(m) / SR
sub = np.sin(2 * np.pi * note('C2') * t + 3 * np.exp(-t / .2)) * np.minimum(t / .4, 1) * np.exp(-t / 1.3)
put(sub, T['songEnd'] - .05, db(-21), rev=.2)

def pad(notes, t0, t1, g):
    m = int((t1 - t0) * SR); t = np.arange(m) / SR
    s = np.zeros((m, 2))
    for j, nn in enumerate(notes):
        f = note(nn)
        for c, det in ((0, -.004), (1, .004)):
            ph = 2 * np.pi * f * (1 + det) * t + j
            v = sum(np.sin(h * ph) / h ** 1.6 for h in range(1, 7))
            s[:, c] += v * (1 + .15 * np.sin(2 * np.pi * (.2 + .05 * j) * t + c))
    s = filt(s, 'lowpass', 2200) / len(notes)
    env = np.minimum(t / 1.6, 1) * np.minimum((t1 - t0 - t) / 1.2, 1)
    put(s * env[:, None], t0, g, rev=.4)
pad(['C3', 'G3', 'Bb3', 'D4', 'Eb4'], T['songEnd'] + 1.3, T['sub'] + 1.0, db(-27))       # Dó menor com nona (entra quando a música cai)
pad(['Ab2', 'Eb3', 'G3', 'Bb3', 'C4'], T['sub'] - .2, T['end'] + .1, db(-26))           # Lá bemol maior com nona: termina aberto

chime = [note(n) for n in ('C6', 'Eb6', 'G6', 'Bb6', 'D7', 'G7')]
for k in range(60):                                                         # o brilho dos feixes, letra por letra (esq -> dir)
    u = rng.random()                                      # as letras acendem de 0,84 a ~1,9 s depois do início dos raios
    t0 = T['shaft'] + .84 + u * .55 + abs(rng.normal(0, .12))
    put(pluck(rng.choice(chime), 1.4, .55), t0, db(-33) * rng.uniform(.5, 1), -.75 + 1.5 * u, rev=.7)
m = int(2.6 * SR); t = np.arange(m) / SR                                    # ar dos feixes descendo
sh = filt(noise(m, 2), 'bandpass', [4000, 11000]) * (np.sin(np.pi * np.clip(t / 2.6, 0, 1)) ** 2)[:, None]
put(sh, T['shaft'], db(-35), rev=.3)

put(ui_blip(1568), T['sub'] + .05, db(-30), 0, rev=.4)
put(ui_blip(2093), T['sign'] + .05, db(-30), 0, rev=.4)
m = int(.5 * SR); t = np.arange(m) / SR
put(np.sin(2 * np.pi * note('C3') * t) * np.exp(-t / .12), T['sign'], db(-24))

# ------------------------------------------------------------------ 13) o clique final: o trinco da porta abre + o sininho
dp = T['door']
put(click(.55, 120, .12), dp, db(-9), 0, rev=.35)
put(metal_hit(.12, .9), dp + .055, db(-17), 0, rev=.3)
m = int(.3 * SR); t = np.arange(m) / SR
put(np.sin(2 * np.pi * 95 * t) * np.exp(-t / .05), dp + .06, db(-16))
put(bell(note('C6'), 3.0), dp + .32, db(-21), .2, rev=.7)

# ------------------------------------------------------------------ reverb (resposta ao impulso sintética, 1,6 s)
m = int(1.6 * SR); t = np.arange(m) / SR
ir = noise(m, 2) * np.exp(-t / .38)[:, None]
ir = filt(ir, 'lowpass', 6000); ir[: int(.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(REV[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
FX += wet * .55

# ------------------------------------------------------------------ música no lugar e mix
out = sys.argv[2] if len(sys.argv) > 2 else '.'
os.makedirs(out, exist_ok=True)
song, sr = sf.read(sys.argv[1], always_2d=True)
assert sr == SR, sr
cut = float(os.environ.get('CUT', 49.30))      # música inteira: entra no ref 10,65 s e para no 59,95 s (depois vem a vinheta do app, que não é música)
song = song[: int(cut * SR)].copy()
fo = int(.45 * SR); song[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
MUS = np.zeros((N, 2)); i = int(O * SR); MUS[i:i + len(song)] = song[: N - i]
MUS *= db(-1.5) / (np.abs(MUS).max() + 1e-9)

# a música baixa um pouco quando um efeito-chave precisa aparecer (duck curto)
duck = np.ones(N)
for t0 in [T['kaShut'], T['peDoor'] + .08, T['trainHit'] - .5]:
    duck *= 1 - .25 * np.exp(-((tt - t0 - .25) / .35) ** 2)
MUS *= duck[:, None]

FXo = np.tanh(FX * 1.0)
mix = MUS * db(-5) + FXo * db(3)
pk = np.abs(mix).max(); mix *= db(-1) / pk
sf.write(os.path.join(out, 'musica.wav'), MUS * db(-5) * db(-1) / pk, SR, subtype='PCM_24')
sf.write(os.path.join(out, 'efeitos.wav'), FXo * db(3) * db(-1) / pk, SR, subtype='PCM_24')
sf.write(os.path.join(out, 'mix.wav'), mix, SR, subtype='PCM_24')
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('ok', round(DUR, 2), 's | rms mix', round(rms(mix), 1), 'dB | música', round(rms(MUS * db(-6) / pk), 1), '| efeitos', round(rms(FXo * db(2) / pk), 1))
