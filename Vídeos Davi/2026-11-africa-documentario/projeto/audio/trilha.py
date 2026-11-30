"""Trilha documental sintetizada (numpy + scipy), no tempo do filme (323 s).
Ré menor, 84 bpm. Abertura espacial → pulso investigativo (I) → tensão com percussão grave (II)
→ piano reflexivo que abre para maior (III) → crescendo de cordas no final → créditos.
Efeitos: vento nas aproximações/afastamentos do globo, chicotes nos cortes, impactos nos títulos.
Uso: python3 trilha.py saida_musica.wav saida_efeitos.wav
"""
import sys, wave
import numpy as np
from scipy.signal import lfilter, butter, sosfilt, oaconvolve

SR = 48000
# capítulo III (Paulin) inserido em 207 s: tudo que vinha depois anda 119 s
CORTE, DELTA = 207.0, 119.0
DUR = 323.0 + DELTA
DESLOCA = True
N = int(DUR * SR)
BPM = 84.0
BEAT = 60 / BPM
rng = np.random.default_rng(11)

def hz(note):  # 'D3', 'F#4', 'Bb2'
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    n = names[note[0]]; k = 1
    if note[1] in '#b': n += 1 if note[1] == '#' else -1; k = 2
    octv = int(note[k:])
    return 440.0 * 2 ** ((n + 12 * (octv + 1) - 69) / 12)

music = np.zeros((N, 2), np.float32); sfx = np.zeros((N, 2), np.float32)

def put(bus, sig, t, gain=1.0, pan=0.0):
    if DESLOCA and t >= CORTE: t += DELTA
    if sig.ndim == 1:
        sig = np.stack([sig * np.sqrt(0.5 * (1 - pan)), sig * np.sqrt(0.5 * (1 + pan))], 1)
    i = int(t * SR)
    if i < 0: sig = sig[-i:]; i = 0
    j = min(N, i + len(sig))
    if j > i: bus[i:j] += (sig[:j - i] * gain).astype(np.float32)

def env_adsr(n, a, r, sus=1.0):
    e = np.ones(n) * sus; na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, sus, na) ** 1.5 if na < n else np.linspace(0, sus, n)[:na]
    if nr < n: e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e

def lp(x, fc, order=2):
    return sosfilt(butter(order, min(fc, SR / 2 - 100), 'low', fs=SR, output='sos'), x)
def hp(x, fc, order=2):
    return sosfilt(butter(order, fc, 'high', fs=SR, output='sos'), x)
def bp(x, f0, f1, order=2):
    return sosfilt(butter(order, [f0, f1], 'band', fs=SR, output='sos'), x)

# tabela de dente de serra limitada em banda
TBL = 4096
_ph = np.arange(TBL) / TBL
SAW = sum(((-1) ** (k + 1)) * np.sin(2 * np.pi * k * _ph) / k for k in range(1, 48)) * (2 / np.pi)
def osc(freq, n, table=SAW, vib=0.0, vibf=5.0, ph0=None):
    t = np.arange(n) / SR
    f = freq * (1 + vib * np.sin(2 * np.pi * vibf * t + rng.random() * 6))
    ph = (np.cumsum(f) / SR + (rng.random() if ph0 is None else ph0)) % 1.0
    return np.interp(ph * TBL, np.arange(TBL + 1), np.append(table, table[0]))

def pad(notes, t0, dur, gain=0.12, a=2.5, r=3.0, cutoff=1400, det=0.006, voices=3, vib=0.0015):
    n = int((dur + r) * SR); outL = np.zeros(n); outR = np.zeros(n)
    for nt in notes:
        f = hz(nt) if isinstance(nt, str) else nt
        for v in range(voices):
            d = 1 + det * (v - (voices - 1) / 2)
            s = osc(f * d, n, vib=vib)
            if v % 2: outL += s
            else: outR += s
            if voices == 1: outL += s
    e = env_adsr(n, a, r)
    L = lp(outL * e, cutoff); R = lp(outR * e, cutoff)
    put(music, np.stack([L, R], 1) / max(1, len(notes) * voices) * 2, t0, gain)

def sine_pad(notes, t0, dur, gain=0.05, a=3, r=3, trem=0.0):
    n = int((dur + r) * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for nt in notes:
        f = hz(nt); out += np.sin(2 * np.pi * f * t + rng.random() * 6) * (1 + trem * np.sin(2 * np.pi * (0.2 + rng.random() * 0.3) * t))
    put(music, out * env_adsr(n, a, r) / len(notes), t0, gain, pan=rng.uniform(-.3, .3))

def piano(note, t0, gain=0.16, dur=4.0, pan=0.0):
    f = hz(note); n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    B = 0.0004
    for k in range(1, 10):
        fk = f * k * np.sqrt(1 + B * k * k)
        if fk > 12000: break
        s += np.sin(2 * np.pi * fk * t) * (1 / k ** 1.2) * np.exp(-t * (0.9 + 0.55 * k) * (f / 260) ** 0.3)
    att = np.exp(-t * 60) * lp(rng.standard_normal(n), 3000) * 0.05
    s = (s + att) * np.minimum(1, t / 0.004)
    put(music, s, t0, gain, pan)

def drum(t0, gain=0.5, f0=110, f1=46, dec=0.9, noise=0.25, pan=0.0):
    n = int(2.0 * SR); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 18)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec * 3)
    s += lp(rng.standard_normal(n), 900) * np.exp(-t * 30) * noise
    put(music, s, t0, gain, pan)

def tick(t0, gain=0.05, pan=0.0):
    n = int(0.08 * SR); t = np.arange(n) / SR
    s = bp(rng.standard_normal(n), 2500, 6000) * np.exp(-t * 90)
    put(music, s, t0, gain, pan)

def thump(t0, gain=0.12):
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 50 + 40 * np.exp(-t * 30)
    put(music, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9), t0, gain)

def boom(t0, gain=0.9):
    n = int(5 * SR); t = np.arange(n) / SR
    f = 28 + 60 * np.exp(-t * 6)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 0.9)
    s += lp(rng.standard_normal(n), 2200) * np.exp(-t * 7) * 0.5
    s += hp(rng.standard_normal(n), 3000) * np.exp(-t * 18) * 0.15
    put(sfx, s, t0, gain)

def bandnoise(dur, f0, f1, curve=1.0):
    n = int(dur * SR); x = rng.standard_normal(n); out = np.zeros(n); blk = 4096
    for i in range(0, n, blk):
        k = (i / n) ** curve; fc = f0 * (f1 / f0) ** k
        lo, hi = max(40, fc / 1.8), min(SR / 2 - 200, fc * 1.8)
        seg = x[max(0, i - blk):i + 2 * blk]
        y = sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), seg)
        a = i - max(0, i - blk); m = min(blk, n - i); out[i:i + m] = y[a:a + m]
    return out / (np.abs(out).max() + 1e-9)

def wind(t_peak, din=1.6, dout=1.0, gain=0.35, f0=180, f1=2200):
    s = bandnoise(din + dout, f0, f1); n = len(s); k = int(din * SR)
    e = np.concatenate([np.linspace(0, 1, k) ** 2.2, np.linspace(1, 0, n - k) ** 1.6])
    sl = s * e; sr = np.roll(s, 300) * e
    put(sfx, np.stack([sl, sr], 1), t_peak - din, gain)

def whoosh(t_peak, gain=0.3):
    wind(t_peak, din=0.35, dout=0.45, gain=gain, f0=400, f1=5000)

def riser(t_end, dur=2.2, gain=0.3):
    s = bandnoise(dur, 300, 7000, curve=1.4); n = len(s)
    e = np.linspace(0, 1, n) ** 3
    put(sfx, s * e, t_end - dur, gain)
    # cauda invertida (prato ao contrário)
    m = int(dur * SR); tt = np.arange(m) / SR
    c = hp(rng.standard_normal(m), 5000) * np.exp(-tt * 2.2)
    put(sfx, c[::-1] * 0.6, t_end - dur, gain)

def chord_seq(seq, t0, bars, gain, **kw):
    """seq = lista de acordes (cada um ocupa 2 compassos)."""
    bar = 4 * BEAT
    for i in range(bars // 2):
        ch = seq[i % len(seq)]
        pad(ch, t0 + i * 2 * bar, 2 * bar + 0.4, gain=gain, **kw)

Dm = ['D3', 'A3', 'F4']; Bb = ['Bb2', 'F3', 'D4']; F = ['F2', 'C4', 'A3']; C = ['C3', 'G3', 'E4']
Gm = ['G2', 'D3', 'Bb3']; Am = ['A2', 'E3', 'C4']; Dsus = ['D3', 'A3', 'E4']
bar = 4 * BEAT

# ---------- ABERTURA (0–24,8) ----------
sine_pad(['D2', 'A2'], 0.0, 24, gain=0.11, a=4, r=4)
sine_pad(['A5', 'E6', 'D6'], 1.0, 16, gain=0.020, a=5, r=3, trem=.4)
pad(['D3', 'A3', 'E4'], 4.0, 14.0, gain=0.07, a=6, r=2.5, cutoff=900)
wind(7.4, din=5.5, dout=1.5, gain=0.22, f0=120, f1=900)       # aproximação do globo
wind(13.5, din=1.3, dout=0.8, gain=0.42, f0=250, f1=3200)     # mergulho em Nairóbi
whoosh(14.85, 0.32); whoosh(15.75, 0.28); whoosh(16.55, 0.32)
riser(18.6, 2.4, 0.34)
boom(18.6, 1.0)
pad(Dm + ['D2'], 18.6, 6.2, gain=0.16, a=0.05, r=3.5, cutoff=1800)
piano('D4', 19.3, 0.16); piano('A4', 20.5, 0.12); piano('F4', 21.7, 0.11)

# ---------- CAPÍTULO I (24,8–116) ----------
T1 = 24.8
whoosh(24.9, 0.25); drum(24.9, 0.35, dec=1.2)
seqI = [Dm, Bb, F, C]
chord_seq(seqI, T1, 32, gain=0.075, cutoff=1300, a=2.0, r=2.5)
t = T1 + 2 * bar
while t < 115.0:                       # pulso investigativo (colcheias com acento)
    for k in range(8):
        tt = t + k * BEAT / 2
        if tt >= 115.0: break
        tick(tt, 0.022 if k % 2 else 0.035, pan=(-.25 if k % 2 else .25))
    thump(t, 0.10); thump(t + 2 * BEAT, 0.07)
    t += bar
motif = ['D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5', 'A4']
for i, tt in enumerate(np.arange(T1 + 4 * bar, 112, 4 * bar)):
    for j in range(3):
        piano(motif[(i * 3 + j) % len(motif)], tt + j * BEAT * 1.5, 0.07, pan=.2 * (j - 1))
# ebola: tensão (cluster grave) e sopro
sine_pad(['D2', 'Eb2'], 53.6, 14.5, gain=0.07, a=3, r=3)
wind(55.9, din=2.0, dout=1.0, gain=0.28, f0=150, f1=1500)
whoosh(69.4, 0.22); wind(95.0, din=1.6, dout=0.8, gain=0.22)
wind(100.6, din=2.6, dout=1.6, gain=0.26, f0=140, f1=1100)  # afastamento até a rota do Cabo
# conclusão do cap. I abre (brilho)
sine_pad(['A5', 'D6'], 101.8, 13, gain=0.02, a=4, r=3, trem=.3)
riser(116.2, 2.0, 0.26)

# ---------- CAPÍTULO II (116,2–206,8) ----------
T2 = 116.2
boom(T2, 0.75)
sine_pad(['D2', 'A2'], T2, 90, gain=0.085, a=2, r=4)
sine_pad(['Eb3', 'D3'], 120.5, 86, gain=0.025, a=6, r=3)
seqII = [Dm, Gm, Dm, ['Bb2', 'F3', 'D4']]
chord_seq(seqII, T2 + bar, 30, gain=0.06, cutoff=900, a=2.5, r=2.5)
t = T2 + 2 * bar
while t < 198.0:                        # percussão grave: 1 e 2,5 de cada compasso
    drum(t, 0.22, dec=0.9); drum(t + 1.5 * BEAT, 0.12, f0=140, dec=0.6)
    for k in range(16):
        tick(t + k * BEAT / 4, 0.012 + 0.008 * (k % 4 == 0), pan=.3 * np.sin(k))
    t += bar
for tt in (131.0, 153.0, 172.3, 185.3):   # cada região: impacto + vento do mapa
    drum(tt, 0.55, f0=90, f1=38, dec=1.6, noise=0.4); wind(tt + 2.2, din=2.2, dout=1.0, gain=0.24)
wind(148.6, din=2.0, dout=0.8, gain=0.2); wind(164.4, din=1.8, dout=0.8, gain=0.18); wind(170.4, 1.4, 0.6, 0.18)
# fim do cap. II: tensão resolve num acorde
pad(['D3', 'A3', 'D4', 'F4'], 198.3, 8.5, gain=0.10, a=2.5, r=3, cutoff=1600)
piano('A4', 202.9, 0.10); piano('D5', 204.5, 0.10)
riser(207.4, 1.8, 0.2)

# ---------- CAPÍTULO III (207,4–290,4) ----------
T3 = 207.4
boom(T3, 0.55); whoosh(207.5, 0.2)
sine_pad(['F2', 'C3'], T3, 82, gain=0.065, a=3, r=4)
seqIII = [F, Dm, Bb, C]
chord_seq(seqIII, T3 + 0.5, 28, gain=0.06, cutoff=1500, a=2.5, r=2.5)
arp = {0: ['F4', 'A4', 'C5', 'A4'], 1: ['D4', 'F4', 'A4', 'F4'], 2: ['Bb3', 'D4', 'F4', 'D4'], 3: ['C4', 'E4', 'G4', 'E4']}
t = T3 + 2 * bar; i = 0
while t < 286:
    a = arp[(i // 2) % 4]
    for k in range(4): piano(a[k], t + k * BEAT, 0.055 if k else 0.07, pan=.25 * (k - 1.5) / 1.5)
    t += bar; i += 1
for tt in (220.1, 241.1, 256.0):
    wind(tt + 2.6, din=2.4, dout=1.0, gain=0.22)
wind(268.4, din=2.0, dout=1.0, gain=0.2)
# inovação: cordas sobem (esperança)
pad(['F3', 'C4', 'A4'], 271.3, 7.0, gain=0.07, a=3, r=1.5, cutoff=2200, vib=.003)
pad(['Bb2', 'F3', 'D4', 'F4'], 278.0, 4.0, gain=0.08, a=1.0, r=1.0, cutoff=2400, vib=.003)
pad(['C3', 'G3', 'E4', 'G4'], 282.0, 4.2, gain=0.09, a=1.0, r=1.0, cutoff=2600, vib=.003)
riser(290.4, 3.0, 0.22)

# ---------- FINAL (290,4–306,5) ----------
pad(['F2', 'F3', 'C4', 'A4'], 290.4, 4.2, gain=0.14, a=0.4, r=1.0, cutoff=2600, vib=.003)
pad(['Bb1', 'Bb2', 'F3', 'D4', 'F4'], 294.4, 4.2, gain=0.15, a=1.0, r=1.0, cutoff=2600, vib=.003)
pad(['C2', 'C3', 'G3', 'E4', 'G4'], 298.4, 3.2, gain=0.15, a=1.0, r=1.0, cutoff=2800, vib=.003)
pad(['F1', 'F2', 'C3', 'A3', 'C4', 'F4'], 301.6, 10.0, gain=0.16, a=1.5, r=6.0, cutoff=2400, vib=.003)
wind(300.0, din=6.0, dout=3.0, gain=0.24, f0=120, f1=900)  # afastamento final
boom(290.6, 0.5)
for k, nt in enumerate(['A4', 'C5', 'F5', 'E5', 'C5']): piano(nt, 294.6 + k * 1.3, 0.09)
piano('F3', 301.6, 0.12); piano('C5', 301.6, 0.08); piano('A5', 302.4, 0.06)
boom(304.2, 0.35)
# créditos
sine_pad(['F2', 'C3', 'A3'], 306.0, 15.0, gain=0.06, a=2, r=3)
for k, nt in enumerate(['C5', 'A4', 'F4', 'G4', 'A4', 'C5', 'D5', 'C5']): piano(nt, 307.0 + k * 1.9, 0.06, pan=.2 * np.sin(k))

# ---------- CAPÍTULO III · Paulin (207,0–326,0, tempos já no filme novo) ----------
DESLOCA = False
T3n = 207.6
boom(T3n, 0.6); whoosh(207.7, 0.22)
sine_pad(['A1', 'E2'], 207.4, 118, gain=0.07, a=3, r=4)
seqP = [Am, F, C, ['G2', 'D3', 'B3']]
chord_seq(seqP, T3n + 0.4, 40, gain=0.055, cutoff=1300, a=2.2, r=2.4)
t = T3n + 2 * bar
while t < 324.0:                       # pulso diplomático: colcheias suaves, acento no 1
    for k in range(8):
        tt = t + k * BEAT / 2
        if tt >= 324.0: break
        tick(tt, 0.018 if k % 2 else 0.028, pan=(-.2 if k % 2 else .2))
    thump(t, 0.08)
    t += bar
motifP = ['A4', 'C5', 'E5', 'D5', 'C5', 'B4', 'A4', 'E4']
for i, tt in enumerate(np.arange(T3n + 4 * bar, 320, 4 * bar)):
    for j in range(3): piano(motifP[(i * 3 + j) % len(motifP)], tt + j * BEAT * 1.5, 0.06, pan=.2 * (j - 1))
# Chifre da África: tensão
sine_pad(['A1', 'Bb1'], 245.4, 10.5, gain=0.06, a=2, r=2)
drum(245.6, 0.4, f0=95, f1=40, dec=1.4, noise=0.35); wind(247.0, din=2.0, dout=0.8, gain=0.22)
for tt in (247.0, 249.9, 252.7): drum(tt, 0.16, dec=0.8)
wind(257.4, din=2.2, dout=1.0, gain=0.24, f0=140, f1=1200)   # afasta até a China
wind(264.0, din=1.6, dout=0.8, gain=0.2)
# economia e Quênia: abre para maior
wind(274.4, din=1.8, dout=0.8, gain=0.22, f0=140, f1=1100)
pad(['C3', 'G3', 'E4'], 276.9, 7.2, gain=0.06, a=2.0, r=1.5, cutoff=2200, vib=.003)
wind(284.4, din=2.0, dout=0.8, gain=0.2)
wind(293.0, din=1.5, dout=0.8, gain=0.2, f0=150, f1=1200)
# esporte: percussão sobe
wind(297.2, din=1.8, dout=0.8, gain=0.2)
for tt in np.arange(297.4, 316.8, bar): drum(tt, 0.14, f0=120, dec=0.6); drum(tt + 2 * BEAT, 0.1, f0=140, dec=0.5)
boom(309.6, 0.35)
# continente ativo
pad(['F2', 'C3', 'A3', 'C4'], 317.1, 4.4, gain=0.09, a=1.2, r=1.2, cutoff=2400, vib=.003)
pad(['G2', 'D3', 'B3', 'D4'], 321.3, 4.6, gain=0.09, a=1.0, r=1.6, cutoff=2400, vib=.003)
piano('C5', 318.6, 0.08); piano('E5', 319.8, 0.07); piano('G5', 321.3, 0.07); piano('D5', 323.0, 0.07)
riser(326.4, 2.0, 0.22)
DESLOCA = True

# ---------- reverb (IR sintético) ----------
def ir(t60=2.6, pre=0.02):
    n = int(t60 * SR); t = np.arange(n) / SR
    out = []
    for c in range(2):
        x = rng.standard_normal(n) * np.exp(-6.9 * t / t60)
        x = lp(x, 6000) * (1 - np.exp(-t * 400))
        out.append(np.concatenate([np.zeros(int(pre * SR)), x]))
    return np.stack(out, 1) / np.sqrt((out[0] ** 2).sum())
def reverb(bus, wet, t60):
    h = ir(t60)
    w = np.stack([oaconvolve(bus[:, c], h[:, c])[:N] for c in range(2)], 1)
    return bus + w * wet
music = reverb(music, 0.55, 3.2)
sfx = reverb(sfx, 0.35, 2.0)
# tira o grave inútil
music = np.stack([hp(music[:, c], 30) for c in range(2)], 1)
sfx = np.stack([hp(sfx[:, c], 25) for c in range(2)], 1)

def save(path, x):
    x = np.clip(x, -1, 1); d = (x * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
pk = max(np.abs(music).max(), 1e-6); save(sys.argv[1], music / pk * 0.89)
pk2 = max(np.abs(sfx).max(), 1e-6); save(sys.argv[2], sfx / pk2 * 0.89)
print('ok', sys.argv[1], sys.argv[2])
