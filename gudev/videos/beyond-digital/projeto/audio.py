#!/usr/bin/env python3
"""Trilha ORIGINAL + sound design do filme BEYOND DIGITAL (GuDev).

Nenhum trecho de música de terceiros: tudo é sintetizado aqui (numpy + scipy).
Referência de estrutura (não de notas): "A Moment Apart" (ODESZA) — intro atmosférica,
crescimento, suspense antes da 1ª virada, impacto no auge, final marcante.

96 bpm (compasso = 2,5 s), Fá menor. Progressão: Fm9 · D♭maj7 · A♭add9 · E♭/G.
Saída: musica.wav (só música), sfx.wav (só efeitos), audio.wav (mix final -14 LUFS).
Uso: python3 audio.py [events.json]
"""
import json, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
DUR = 50.4
N = int(SR * DUR)
BEAT = 60 / 96
BAR = 4 * BEAT
R = np.random.default_rng(11)
EV = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'events.json'))


# ------------------------------------------------------------------ base
def zeros(n=N): return np.zeros((2, n))
def ix(t): return int(round(t * SR))
def mtof(m): return 440.0 * 2 ** ((m - 69) / 12)
def tt(n): return np.arange(n) / SR


def pan2(x, pan=0.0):
    a = (pan + 1) * np.pi / 4
    return np.vstack([x * np.cos(a), x * np.sin(a)]) * np.sqrt(2)


def add(bus, sig, t0, g=1.0, pan=0.0):
    if sig.ndim == 1: sig = pan2(sig, pan)
    i = ix(t0)
    if i < 0: sig = sig[:, -i:]; i = 0
    if i >= bus.shape[1]: return
    n = min(sig.shape[1], bus.shape[1] - i)
    bus[:, i:i + n] += sig[:, :n] * g


def filt(x, fc, kind='low', order=2):
    if kind == 'band': sos = butter(order, [max(20, fc[0]), min(SR * .45, fc[1])], 'band', fs=SR, output='sos')
    else: sos = butter(order, float(np.clip(fc, 20, SR * .45)), kind, fs=SR, output='sos')
    return sosfilt(sos, x, axis=-1)


def sweep(x, fcs, kind='low', nfft=1024, hop=256):
    """filtro (passa-baixa/alta, 2ª ordem) com corte variando no tempo, aplicado no espectro (STFT).
    Não usar filtro recursivo trocando coeficiente por bloco: isso gera um zumbido na taxa dos blocos."""
    x2 = np.atleast_2d(x).astype(float); n = x2.shape[1]
    xp = np.pad(x2, ((0, 0), (nfft, 2 * nfft + hop)))
    win = np.hanning(nfft + 1)[:-1]; G = nfft // hop
    nfr = (xp.shape[1] - nfft) // hop + 1; nfr -= nfr % G
    tc = (hop * np.arange(nfr) + nfft / 2 - nfft) / SR
    fc = np.clip(np.array([fcs(max(0.0, t)) for t in tc]) if callable(fcs) else np.full(nfr, float(fcs)), 25, SR * .45)
    f = np.fft.rfftfreq(nfft, 1 / SR)[None, :]
    H = 1 / np.sqrt(1 + (f / fc[:, None]) ** 4) if kind == 'low' else 1 / np.sqrt(1 + (fc[:, None] / np.maximum(f, 1)) ** 4)
    idx = np.arange(nfft)[None, :] + hop * np.arange(nfr)[:, None]
    out = np.zeros_like(xp)
    for c in range(x2.shape[0]):
        y = np.fft.irfft(np.fft.rfft(xp[c][idx] * win, axis=1) * H, n=nfft, axis=1) * win
        for k in range(G):
            flat = y[k::G].reshape(-1); st = k * hop; m = min(flat.size, out.shape[1] - st)
            out[c, st:st + m] += flat[:m]
    out /= np.sum(win ** 2) / hop
    out = out[:, nfft:nfft + n]
    return out if np.ndim(x) == 2 else out[0]


def env_adsr(n, a=.01, d=.1, s=1.0, r=.2, hold=None):
    t = tt(n); hold = (n / SR - r) if hold is None else hold
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip((t - hold) / max(r, 1e-4), 0, 1)
    return e * (1 - rel) ** 2


def saw(f, n, ph0=None):
    f = np.broadcast_to(np.asarray(f, float), (n,)); dt = f / SR
    ph = (np.cumsum(dt) + (R.random() if ph0 is None else ph0)) % 1.0
    y = 2 * ph - 1
    m = ph < dt; x = ph[m] / dt[m]; y[m] -= x + x - x * x - 1
    m = ph > 1 - dt; x = (ph[m] - 1) / dt[m]; y[m] -= x * x + x + x + 1
    return y


def sine(f, n, ph0=0.0):
    f = np.broadcast_to(np.asarray(f, float), (n,))
    return np.sin(2 * np.pi * np.cumsum(f) / SR + ph0)


def noise(n): return R.standard_normal(n)


def mix(*xs):
    n = max(x.shape[-1] for x in xs); return sum(np.pad(x, [(0, 0)] * (x.ndim - 1) + [(0, n - x.shape[-1])]) for x in xs)


def make_ir(dur, decay, bright=7000, seed=3, pre=.012):
    n = int(dur * SR); t = tt(n); g = np.random.default_rng(seed)
    ir = g.standard_normal((2, n)) * np.exp(-6.9 * t / decay)
    dark = filt(ir, 2200); k = np.clip(t / (decay * .55), 0, 1)
    ir = filt(ir * (1 - k) + dark * k, bright)
    ir[:, :int(pre * SR)] = 0
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))


def conv(x, ir):
    return np.vstack([fftconvolve(x[0], ir[0])[:x.shape[1]], fftconvolve(x[1], ir[1])[:x.shape[1]]])


# ------------------------------------------------------------------ instrumentos
def supersaw(midis, dur, voices=7, spread=.14, att=.5, rel=1.2, bright=1.0):
    n = int((dur + rel) * SR); out = zeros(n)
    for m in midis:
        for v in range(voices):
            k = (v - (voices - 1) / 2) / ((voices - 1) / 2)
            out += pan2(saw(mtof(m + k * spread), n), k * .85) / voices
    return out * env_adsr(n, att, .5, .9, rel, dur) / max(1, len(midis)) * 1.6


def pluck(m, dur=.45, cut=3000, bright=1.0):
    n = int(dur * SR); t = tt(n)
    y = saw(mtof(m), n) * .6 + saw(mtof(m) * 1.003, n) * .4
    y = sweep(y, lambda s: 300 + cut * bright * np.exp(-s * 14))
    return y * np.exp(-t * 7) * env_adsr(n, .002, 1, 1, .03)


def felt(m, dur=2.8):
    """piano de feltro: parciais levemente inarmônicas com decaimento"""
    n = int(dur * SR); t = tt(n); f = mtof(m); y = np.zeros(n)
    for k, a in enumerate([1, .42, .2, .11, .06, .035], 1):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        y += a * np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.1 + k * .9))
    y += .3 * filt(noise(n), 1800) * np.exp(-t * 90)
    return y * env_adsr(n, .004, 1, 1, .2) * .5


def bell(f, dur=3.0, ratio=3.5, idx=2.4, dec=1.6):
    n = int(dur * SR); t = tt(n)
    mod = idx * np.exp(-t * dec * 1.7) * np.sin(2 * np.pi * f * ratio * t)
    y = np.sin(2 * np.pi * f * t + mod) * np.exp(-t * dec)
    return y * env_adsr(n, .002, 1, 1, .05)


VOW = {'a': [(780, 1.0, 230), (1180, .55, 260), (2700, .16, 380)],
       'o': [(470, 1.0, 200), (820, .45, 230), (2700, .07, 380)],
       'e': [(420, 1.0, 190), (1950, .42, 300), (2700, .17, 380)]}


def voice(m, dur, vow='a', vib=.006):
    """corte de voz sintética (formantes) — o "vocal chop" do gênero, sem gravar ninguém"""
    n = int(dur * SR); t = tt(n); f = mtof(m)
    f0 = f * (1 + vib * np.sin(2 * np.pi * 5.2 * t) * np.clip(t / .25, 0, 1))
    ph = 2 * np.pi * np.cumsum(f0) / SR; y = np.zeros(n)
    for k in range(1, int(6000 / f) + 1):
        a = sum(A * np.exp(-.5 * ((k * f - F) / B) ** 2) for F, A, B in VOW[vow]) + .015 / k
        y += a * np.sin(k * ph)
    br = filt(noise(n), (900, 3200), 'band') * .05
    y = (y + br) * env_adsr(n, .012, .25, .75, min(.09, dur * .3))
    return y


def kick(g=1.0, f0=155, f1=43, dec=5.5):
    n = int(.7 * SR); t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t * 30)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec)
    y += .25 * filt(noise(n), 2500, 'high') * np.exp(-t * 260)
    return np.tanh(y * 1.8) * g


def sc():
    a, b = snare(), clap(); n = max(len(a), len(b)); return np.pad(a, (0, n - len(a))) * .8 + np.pad(b, (0, n - len(b)))


def snare(n_dur=.7, tone=185):
    n = int(n_dur * SR); t = tt(n)
    nz = filt(noise(n), (1100, 9000), 'band') * np.exp(-t * 13)
    return nz * .8 + .45 * np.sin(2 * np.pi * tone * t) * np.exp(-t * 28)


def clap():
    n = int(.6 * SR); t = tt(n); y = np.zeros(n); src = filt(noise(n), (900, 5200), 'band')
    for d in (0, .011, .023, .034):
        k = ix(d); y[k:] += src[:n - k] * np.exp(-tt(n - k) * (190 if d < .03 else 16))
    return y * .6


def hat(open_=False):
    n = int((.35 if open_ else .07) * SR); t = tt(n)
    return filt(noise(n), 7500, 'high') * np.exp(-t * (11 if open_ else 70)) * .5


def cymbal(dur=3.5):
    n = int(dur * SR); t = tt(n)
    y = filt(noise(n), 3800, 'high') * np.exp(-t * 1.5)
    for r in (1, 1.48, 2.13, 2.9, 3.7):
        y += .05 * np.sin(2 * np.pi * 420 * r * t + R.random() * 6) * np.exp(-t * 2.2)
    return y * .5


def metal(f0=170, dur=3.2, bright=1.0):
    n = int(dur * SR); t = tt(n); y = np.zeros(n)
    for k, r in enumerate([1, 1.59, 2.14, 2.3, 2.65, 2.92, 3.16, 3.5, 4.13, 5.4, 6.8]):
        y += np.sin(2 * np.pi * f0 * r * t + R.random() * 6) * np.exp(-t * (1.2 + k * .55)) / (k + 1) ** .6
    y += filt(noise(n), 3000 * bright, 'high') * np.exp(-t * 45) * .8
    return y * env_adsr(n, .001, 1, 1, .05) * .35


def sub_drop(dur=1.6, f0=72, f1=30):
    n = int(dur * SR); t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t * 3.2)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.9) * env_adsr(n, .004, 1, 1, .1)


def whoosh(dur, lo=250, hi=4200, peak=.55, p0=-.7, p1=.7, width=.24):
    n = int(dur * SR); t = tt(n); u = t / dur
    e = np.exp(-((u - peak) / width) ** 2)
    fc = lo * (hi / lo) ** e
    y = sweep(sweep(noise(n), lambda s: fc[min(n - 1, ix(s))] * .55, 'high'), lambda s: fc[min(n - 1, ix(s))] * 1.8)
    y *= e ** 1.1
    pan = p0 + (p1 - p0) * u
    return np.vstack([y * np.cos((pan + 1) * np.pi / 4), y * np.sin((pan + 1) * np.pi / 4)]) * np.sqrt(2)


def riser(dur, lo=180, hi=7000, tone=None):
    n = int(dur * SR); t = tt(n); u = t / dur
    fc = lo * (hi / lo) ** (u ** 1.6)
    y = sweep(sweep(noise(n), lambda s: fc[min(n - 1, ix(s))] * .5, 'high'), lambda s: fc[min(n - 1, ix(s))] * 2.0)
    y *= u ** 2.2
    if tone is not None:
        y += .25 * saw(mtof(tone) * 2 ** (u ** 1.4 * 1.5), n) * u ** 2.5
    return y


def rev_swell(dur=1.2):
    y = cymbal(dur + .2)[:int(dur * SR)][::-1]
    return y * np.linspace(0, 1, len(y)) ** 2


def sparkle(dur, dens=300, lo=3000, hi=9000, g=.12):
    n = int(dur * SR); out = zeros(n)
    for _ in range(int(dens * dur)):
        s = R.random() ** 1.6 * dur; f = lo + R.random() * (hi - lo); d = .02 + R.random() * .05
        k = int(d * SR); bl = np.sin(2 * np.pi * f * tt(k)) * np.exp(-tt(k) * 90) * (1 - s / dur) ** .5
        a = ix(s); b = min(n, a + k); out[:, a:b] += pan2(bl[:b - a], R.uniform(-.9, .9)) * g * R.random()
    return out


def clinks(dur, n_hits, curve=2.5, g=.14):
    """chuva de lascas metálicas que fica mais densa até a montagem"""
    n = int(dur * SR); out = zeros(n)
    for _ in range(n_hits):
        s = (R.random() ** (1 / curve)) * dur; f = 900 + R.random() * 3800; d = .25
        k = int(d * SR); x = tt(k); y = np.zeros(k)
        for r, a in ((1, 1), (2.76, .5), (5.4, .25)): y += a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * (25 + 10 * r))
        a0 = ix(s); b = min(n, a0 + k); out[:, a0:b] += pan2(y[:b - a0], R.uniform(-1, 1)) * g * (.3 + .7 * R.random())
    return out


# ------------------------------------------------------------------ partitura
CH = {'Fm9': [53, 56, 60, 63, 67], 'Db': [49, 53, 56, 60, 63], 'Ab': [56, 60, 63, 70], 'Eb': [55, 58, 63, 65], 'Ebs': [56, 58, 63, 65]}
ROOT = {'Fm9': 41, 'Db': 37, 'Ab': 44, 'Eb': 39, 'Ebs': 39}
BARS = ['Fm9', 'Db', 'Ab', 'Eb', 'Fm9',          # 0–12,5  intro + crescimento
        'Fm9', 'Db', 'Ab', 'Eb', 'Fm9', 'Ebs',    # 12,5–27,5 experiência (último = tensão)
        'Fm9', 'Db', 'Ab', 'Eb', 'Fm9', 'Db',     # 27,5–42,5 drop / assinatura
        'Ab', 'Ab', 'Ab']                          # 42,5–50 resolução
HOOK = {  # (tempo no compasso em batidas, duração em batidas, nota, vogal)
    'Fm9': [(.5, .45, 72, 'a'), (1, .45, 75, 'o'), (1.5, 1.2, 72, 'a'), (3, .45, 68, 'e'), (3.5, .45, 70, 'a')],
    'Db': [(.5, .45, 72, 'a'), (1, .45, 77, 'o'), (1.5, 1.2, 75, 'a'), (3, .7, 72, 'e')],
    'Ab': [(.5, .45, 75, 'a'), (1, .45, 72, 'o'), (1.5, 1.2, 70, 'a'), (3, .45, 67, 'e'), (3.5, .45, 68, 'a')],
    'Eb': [(.5, .45, 70, 'a'), (1, .45, 67, 'o'), (1.5, 1.6, 70, 'a'), (3.5, .45, 72, 'e')],
    'Ebs': [(.5, .45, 70, 'a'), (1, .45, 72, 'o'), (1.5, 2.2, 75, 'a')],
}

mus = {k: zeros() for k in ('pad', 'arp', 'bass', 'drum', 'vox', 'keys')}
sfx = zeros()
send_big, send_plate = zeros(), zeros()   # retornos de reverb (música)
sfx_big = zeros()                         # reverb dos efeitos

# ---- pads (filtro abre com a música; fecha no fim do drop)
def pad_cut(T):
    pts = [(0, 300), (5, 650), (10, 1500), (12.2, 2600), (12.5, 1700), (22.5, 2600), (25, 3200), (27.3, 6500),
           (27.5, 5200), (37.5, 5200), (40, 3800), (42.4, 900), (42.5, 2200), (50.5, 900)]
    xs, ys = zip(*pts); return float(np.exp(np.interp(T, xs, np.log(ys))))
for b, c in enumerate(BARS):
    t0 = b * BAR
    if 12.2 < t0 + BAR and t0 < 12.5 and b == 4: dur = 12.2 - t0
    elif b == 10: dur = 27.0 - t0
    elif b == 16: dur = BAR + .05
    elif b >= 17: dur = (50.4 - t0) if b == 17 else 0
    else: dur = BAR + .05
    if dur <= 0: continue
    notes = CH[c] if b < 11 or b > 16 else CH[c] + [CH[c][0] + 12]
    p = supersaw(notes, dur, att=.9 if b < 2 else (.25 if b in (5, 11) else .5), rel=1.6 if b != 10 else .05)
    gain = (.55, .58, .68, .78, .86)[b] if b < 5 else (.62 if b < 11 else (.72 if b < 17 else .5))
    if b >= 17: p *= np.clip(1 - (tt(p.shape[1]) - 4.5) / 3.2, 0, 1)[None]
    add(mus['pad'], p, t0, gain)
mus['pad'] = sweep(mus['pad'], lambda s: pad_cut(s))

# ---- arpejo (crescimento e experiência)
for b in range(2, 11):
    c = BARS[b]; tones = sorted(CH[c])[1:] + [CH[c][1] + 12]
    for k in range(16):
        T = b * BAR + k * BEAT / 4
        if T >= 12.2 and T < 12.5: continue
        if b == 10 and T > 26.9: continue
        m = tones[(k * 3 + b) % len(tones)] + 12
        prog = np.clip((T - 5) / 7, 0, 1)
        g = .14 + .2 * prog if b < 5 else (.14 if b < 9 else .17)
        add(mus['arp'], pluck(m, cut=1200 + 4200 * prog if b < 5 else 4200), T, g, pan=.45 * np.sin(k * 1.3))

# ---- pulso de baixo no crescimento (colcheias, filtro abrindo)
for k in range(int((12.2 - 7.5) / (BEAT / 2))):
    T = 7.5 + k * BEAT / 2; c = BARS[int(T // BAR)]; p = (T - 7.5) / 4.7
    n = int(BEAT / 2 * .85 * SR); y = filt(saw(mtof(ROOT[c] + 12), n), 180 + 900 * p ** 1.5) * .6 + sine(mtof(ROOT[c]), n) * .5
    add(mus['bass'], y * env_adsr(n, .004, .12, .6, .03), T, .25 + .3 * p)
# ---- baixo (sub + médio), entra na experiência
for b in range(5, 17):
    c = BARS[b]; t0 = b * BAR
    if b == 10:  # tensão: pulsando em colcheias até o corte
        for k in range(7):
            n = int(BEAT / 2 * .9 * SR); y = saw(mtof(ROOT[c] + 12), n) * .5 + sine(mtof(ROOT[c]), n)
            add(mus['bass'], filt(y, 500) * env_adsr(n, .005, .1, .8, .03), t0 + k * BEAT / 2, .5)
        continue
    for k, (bt, dl) in enumerate([(0, 1.45), (1.5, .45), (2, 1.45), (3.5, .45)] if b >= 11 else [(0, 2.2), (2.5, 1.4)]):
        n = int(dl * BEAT * SR); y = sine(mtof(ROOT[c]), n) * .9 + filt(saw(mtof(ROOT[c] + 12), n), 420) * .45
        add(mus['bass'], y * env_adsr(n, .008, .3, .85, .06), t0 + bt * BEAT, .62 if b >= 11 else .5)

# ---- bateria
KICKS = []
def K(T, g=1.0, **kw): KICKS.append(T); add(mus['drum'], kick(g, **kw), T, .9)
for b in range(2, 4):                       # batimento cardíaco no despertar
    for bt in (0, 2): K(b * BAR + bt * BEAT, .45, f0=120, dec=7)
for k in range(8):                          # mergulho: pulso que acelera o coração
    T = 10 + k * BEAT * .5 if k < 6 else 10 + 3 * BEAT + (k - 6) * BEAT * .25
    if T < 11.9: K(T, .5 + k * .04, f0=130, dec=7)
for b in range(5, 17):                      # groove meio-tempo (experiência) e drop
    t0 = b * BAR
    if b == 10: continue
    drop = b >= 11
    for bt in ((0, 1.75, 2.5) if drop else (0, 1.5)):
        if b == 16 and bt > 0: continue
        K(t0 + bt * BEAT, 1.0 if drop else .8)
    add(mus['drum'], sc(), t0 + 2 * BEAT, .55 if drop else .45)
    add(send_big, pan2(sc()), t0 + 2 * BEAT, .35 if drop else .3)
    if b < 16:
        for k in range(8 if not drop else 16):
            step = BEAT / 2 if not drop else BEAT / 4
            T = t0 + k * step + (.03 if k % 2 else 0)
            add(mus['drum'], hat(open_=(k % 8 == 6)), T, (.22 if k % 2 == 0 else .13) * (1.15 if drop else 1), pan=.35)
    if b in (8, 14):                         # virada de tom no fim do ciclo
        for k, m in enumerate((50, 47, 45, 43)):
            n = int(.4 * SR); y = np.sin(2 * np.pi * np.cumsum(mtof(m) * (1 + .5 * np.exp(-tt(n) * 30))) / SR) * np.exp(-tt(n) * 9)
            add(mus['drum'], y, t0 + 3 * BEAT + k * BEAT / 4, .45, pan=-.4 + k * .25)
# virada de caixa antes do drop (acelera)
T = 25.0; step = BEAT / 2
while T < 26.99:
    p = (T - 25) / 2
    add(mus['drum'], snare(.3), T, .12 + .45 * p ** 1.5, pan=R.uniform(-.2, .2)); add(send_plate, pan2(snare(.3)), T, .1 + .2 * p)
    step = BEAT / 2 if T < 26.25 else (BEAT / 4 if T < 26.75 else BEAT / 8); T += step

# ---- piano de feltro nas frases (intro) e nas palavras
for T, m in [(2.5, 72), (3.125, 68), (3.44, 75), (4.06, 72), (7.5, 70), (8.75, 72), (9.375, 75), (9.69, 77)]:
    add(mus['keys'], felt(m), T, .32, pan=R.uniform(-.3, .3)); add(send_big, pan2(felt(m)), T, .18)

# ---- vocal chop (gancho) — entra discreto na experiência e forte no drop
for b in range(5, 17):
    c = BARS[b]; t0 = b * BAR; drop = b >= 11
    if b == 10 and False: pass
    for bt, dl, m, v in HOOK[c]:
        T = t0 + bt * BEAT
        if b == 10 and T > 26.95: continue
        if b == 16 and bt > 1.6: continue
        g = (.11 if b < 9 else .14) if not drop else .2
        y = voice(m, dl * BEAT, v); y2 = voice(m + 12, dl * BEAT, v) * (.35 if drop else 0)
        add(mus['vox'], y + y2, T, g, pan=-.15); add(mus['vox'], voice(m, dl * BEAT, v, vib=.009) * .7, T + .012, g * .6, pan=.25)
        add(send_big, pan2(y), T, g * .9)
    if drop and b < 16:                       # gagueira de 16 avos (a "picotada" típica)
        for k in range(4):
            m = HOOK[c][0][2] + (12 if k == 3 else 0)
            add(mus['vox'], voice(m, BEAT / 4 * .8, 'a'), t0 + 3 * BEAT + k * BEAT / 4, .1, pan=(-1) ** k * .3)

# ---- sidechain (pads, baixo e vozes respiram com o bumbo)
duck = np.ones(N)
for T in KICKS:
    if T < 12.4: continue
    i = ix(T); n = min(N - i, ix(.45)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .55 * np.exp(-tt(n) / .11))
for k in ('pad', 'bass', 'arp'): mus[k] *= duck[None]

# ------------------------------------------------------------------ sound design (sincronizado com o filme)
def S(sig, T, g=1.0, pan=0.0, rev=0.0):
    add(sfx, sig, T, g, pan)
    if rev: add(sfx_big, sig if sig.ndim == 2 else pan2(sig, pan), T, g * rev)

# ato 1 · o vazio
S(filt(noise(ix(5.2)), 90) * np.clip(tt(ix(5.2)) / 2.5, 0, 1) * 1.2, 0, .5)                  # grave que surge
S(sine(mtof(29) * (1 + .002 * np.sin(2 * np.pi * .3 * tt(ix(5.3)))), ix(5.3)) * np.clip(tt(ix(5.3)) / 3, 0, 1) * np.clip((5.3 - tt(ix(5.3))) / .5, 0, 1), 0, .35)
n = ix(1.6); S(sine(2200 * 2 ** (tt(n) / 1.6 * .8), n) * np.sin(np.pi * tt(n) / 1.6) ** 2 * .05, .9, 1, rev=1.2)   # linha de luz
S(whoosh(1.4, 120, 1400, .35, -.9, .9, .3), .75, .35)
S(bell(mtof(96), 3.5, 2.0, 1.2, 1.1), 1.3, .07, pan=.3, rev=1.5)                               # reflexo acende
S(bell(mtof(91), 3.5, 3.01, 1.8, 1.3), 2.2, .05, pan=-.4, rev=1.5)
# ato 2 · despertar
S(rev_swell(.9), 4.1, .25, rev=.4)
S(sparkle(2.4, 420, g=.1), 5.0, 1, rev=.6)                                                   # dissolve em partículas
S(whoosh(2.2, 200, 2600, .4, .6, -.6, .3), 5.0, .3)
for T, p in [(7.2, -.3), (7.5, .4), (7.55, -.5), (7.8, .5), (7.85, -.6), (8.1, .6), (8.6, 0)]:  # camadas fechando
    S(bell(mtof(100 + R.integers(-3, 3)), 1.5, 4.0, 1.4, 3), T, .035, pan=p, rev=1.2)
S(riser(2.3, 300, 6000), 8.2, .12)
for k, T in enumerate(EV['passes']):                                                         # cada camada que a câmera atravessa
    S(whoosh(.42, 500, 5200, .5, (-1) ** k * .7, (-1) ** k * -.7, .2), T - .21, .32 + .03 * k)
S(riser(2.2, 250, 9000, tone=53), 10.0, .3)
S(rev_swell(1.0), 11.5, .35, rev=.5)
# 12,5 · primeira virada
for sig, g in [(sub_drop(1.8), .9), (metal(160, 3.5), .5), (kick(1.2, 180, 40, 4), .8), (cymbal(4), .3)]: S(sig, 12.5, g, rev=.4)
S(whoosh(1.3, 300, 3000, .25, 0, 0, .25), 12.5, .35)
# ato 3 · experiência
def pop(T, p):
    S(bell(mtof(88 + R.integers(0, 5)), .5, 2.0, 1.0, 9), T, .09, pan=p, rev=.5); S(kick(.3, 220, 90, 20), T, .25, pan=p)
def snap(T, p): S(filt(noise(ix(.04)), 1800, 'high') * np.exp(-tt(ix(.04)) * 120), T, .2, pan=p); S(kick(.2, 160, 70, 25), T, .3, pan=p)
for k in range(3): pop(13.45 + k * .1, -.3 + k * .3); snap(15.0 + k * .04, -.3 + k * .3)
for k in range(2): pop(18.35 + k * .1, -.2 + k * .4); snap(19.75 + k * .04, -.2 + k * .4)
for k in range(4): pop(23.4 + k * .1, -.45 + k * .3); snap(24.45 + k * .04, -.45 + k * .3)
S(whoosh(.75, 250, 5000, .5, .8, -.8, .22), 16.72, .55)                                       # chicote 1
S(whoosh(.75, 250, 5000, .5, .8, -.8, .22), 21.62, .55)                                       # chicote 2
n = ix(1.1); S(filt(noise(n), (150, 900), 'band') * np.sin(np.pi * tt(n) / 1.1) ** 2, 17.1, .12)  # tampa abrindo
S(whoosh(1.5, 150, 2200, .6, 0, 0, .3), 24.5, .3)                                             # os três se juntam
S(riser(2.3, 200, 9500, tone=51), 25.0, .34)
for T in (27.03, 27.19, 27.34):                                                               # telas apagando
    n = ix(.12); S(sine(900 * np.exp(-tt(n) * 30) + 60, n) * np.exp(-tt(n) * 25) * .5 + kick(.3, 120, 50, 18)[:n], T, .35)
    g = np.repeat(R.uniform(-1, 1, 40), ix(.002)); S(filt(g, 4000, 'high') * .3, T, .12)
S(rev_swell(.5), 27.0, .45, rev=.6)
# 27,5 · drop + convergência dos fragmentos
for sig, g in [(sub_drop(2.2, 80, 28), 1.0), (metal(120, 4), .55), (cymbal(4.5), .38)]: S(sig, 27.5, g, rev=.5)
S(clinks(2.5, 520, 2.6, .12), 27.5, 1, rev=.4)
n = ix(2.5); sw = whoosh(2.5, 180, 6000, .92, -1, 1, .35); S(sw, 27.5, .45)
S(riser(2.5, 400, 11000), 27.5, .16)
# 30,0 · o logo se forma
for sig, g in [(sub_drop(2.6, 90, 26), 1.1), (metal(98, 5, 1.2), .75), (metal(196, 3.5), .35), (kick(1.4, 190, 38, 3), .8), (cymbal(5), .3)]: S(sig, 30.0, g, rev=.7)
S(whoosh(.75, 300, 4500, .5, -.3, .3, .22), 30.5, .4)                                          # mergulho no macro
n = ix(1.4); S(sweep(noise(n), lambda s: 600 + 2400 * s / 1.4) * .1 * np.sin(np.pi * tt(n) / 1.4), 31.2, .5)
S(whoosh(1.5, 200, 3800, .45, .4, -.2, .28), 32.6, .4)                                         # volta pro herói
n = ix(1.5); u = tt(n) / 1.5; sh = sum(np.sin(2 * np.pi * mtof(m) * tt(n) * (1 + .03 * u)) for m in (89, 96, 101, 104)) / 4
sh = sh * np.sin(np.pi * u) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 9 * tt(n)))
S(np.vstack([sh * np.cos((u * 2 - 1 + 1) * np.pi / 4), sh * np.sin((u * 2 - 1 + 1) * np.pi / 4)]) * 1.4, 33.0, .08, rev=1.0)  # onda de luz L→R
for sig, g in [(supersaw([56, 63, 67, 72], 1.6, att=.01, rel=1.2), .22), (sub_drop(1.2, 70, 40), .6), (bell(mtof(84), 3, 3.5, 1.5, 1.2), .07)]:
    S(sig, 34.45, g, rev=.6)                                                                    # o "_" acende
n = ix(.5); S(sine(100, n) * np.exp(-tt(n) * 6) * .25 + filt(noise(n), 200) * np.exp(-tt(n) * 8), 34.45, .4)
S(rev_swell(1.4), 41.1, .32, rev=.6)
# 42,5 · assinatura sonora
for sig, g in [(sub_drop(3.0, 70, 30), .9), (metal(110, 5), .35)]: S(sig, 42.5, g, rev=.9)
for T, m, g in [(42.5, 80, .18), (42.81, 84, .16), (43.125, 87, .17), (43.75, 91, .1)]:     # A♭ – C – E♭ (– G): Gu · Dev · _
    S(mix(bell(mtof(m), 4.5, 2.0, 1.3, .9), .5 * bell(mtof(m + 12), 3, 3.5, 1, 1.5)), T, g, pan={80: -.25, 84: 0, 87: .25, 91: 0}[m], rev=1.4)

# ------------------------------------------------------------------ mixagem
IR_BIG = make_ir(4.5, 3.6, 6500, 5); IR_PLATE = make_ir(1.6, 1.2, 9000, 8)
music = mus['pad'] * .95 + mus['arp'] * .8 + mus['bass'] * 1.0 + mus['drum'] * .95 + mus['vox'] * 1.0 + mus['keys'] * .9
music = filt(music, 28, 'high')
music += conv(send_big + mus['vox'] * .25 + mus['arp'] * .3, IR_BIG) * .42 + conv(send_plate + mus['drum'] * .08, IR_PLATE) * .35
fx = filt(sfx, 25, 'high') + conv(sfx_big, IR_BIG) * .5

# volume da música por seção (sobe aos poucos; nunca estoura de uma vez)
def mgain(T):
    pts = [(0, .55), (5, .62), (7.5, .72), (10, .92), (12.2, 1.0), (12.25, .25), (12.5, 1.0), (25, 1.0), (27.0, 1.05), (27.05, .25), (27.45, .3),
           (27.5, 1.12), (37.5, 1.12), (40, .95), (42.4, .8), (42.5, .55), (50.4, .55)]
    xs, ys = zip(*pts); return np.interp(T, xs, ys)
music *= mgain(tt(N))[None]
fade = np.clip((DUR - tt(N)) / 2.2, 0, 1) ** 1.5
music *= fade[None]; fx *= np.clip((DUR - tt(N)) / 1.2, 0, 1)[None]


def write(path, x):
    y = np.clip(x, -1, 1); y = (y.T * 32767).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())


mix = music + fx * 1.0
pk = np.abs(mix).max(); mix /= pk / .95; music /= pk / .95; fx /= pk / .95
write('musica_raw.wav', music); write('sfx_raw.wav', fx); write('audio_raw.wav', mix)
print('ok: musica_raw.wav, sfx_raw.wav, audio_raw.wav (normalizar com o loudnorm do ffmpeg)')
