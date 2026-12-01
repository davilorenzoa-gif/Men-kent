#!/usr/bin/env python3
"""BEYOND DIGITAL 3.0 com a música de referência do Davi (../projeto2/orig/musica.wav, 136 bpm).
O vídeo da 3.0 é retemporizado (retemporizar.py) pra cair na grade da música; aqui o sound design da 3.0
(audio3.py) é refeito com os mesmos eventos, só que nos tempos novos (FMAP), e a música entra no lugar da trilha original.
Uso: python3 audio3b.py events.json"""
import json, sys, wave, os
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'projeto', 'audio.py')).read().split('# ------------------------------------------------------------------ partitura')[0]
G = {'__name__': 'synth'}; exec(compile(src, 'audio_v1_synth', 'exec'), G)
globals().update({k: v for k, v in G.items() if not k.startswith('__')})
from retemporizar import PONTOS, f2s, DUR_S
SR = 48000; DUR = DUR_S; N = int(SR * DUR)
EV = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'events.json')); M = EV['maps']; T3 = M['T3']
def zeros(n=N): return np.zeros((2, n))
def add(bus, sig, t0, g=1.0, pan=0.0):
    if sig.ndim == 1: sig = pan2(sig, pan)
    i = ix(t0)
    if i < 0: sig = sig[:, -i:]; i = 0
    if i >= bus.shape[1]: return
    n = min(sig.shape[1], bus.shape[1] - i); bus[:, i:i + n] += sig[:, :n] * g
def inv(pts, o):
    for (a, oa), (b, ob) in zip(pts, pts[1:]):
        if oa <= o <= ob: return a + (b - a) * (o - oa) / (ob - oa)
    return None
def readwav(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).T / 32768.0
# ---- música de referência (0–30,05 s) com os filtros de DJ e a cauda reverberada (como na 2.0)
song = readwav(os.path.join(HERE, '..', 'projeto2', 'orig', 'musica.wav'))
BTs, D0 = 60 / 136, .69
def Dk(k): return D0 + k * 4 * BTs
CUT = 30.05
mus = zeros(); s = song[:, :ix(CUT)].copy(); s[:, -ix(.008):] *= np.linspace(1, 0, ix(.008))[None]; mus[:, :s.shape[1]] = s
LOGO_S = f2s(T3['logo'])
def cut_curve(T):
    if T < D0: return 260 + 900 * (T / D0) ** 2
    if T < D0 + .05: return 1200 + 18000 * (T - D0) / .05
    if LOGO_S - .6 <= T < LOGO_S: return 19000 * (1 - (T - (LOGO_S - .6)) / .6) ** 2 + 380
    return 20000
mus = sweep(mus, cut_curve, 'low')
IR_T = make_ir(5.0, 4.2, 5000, 21)
ts = zeros(ix(.9)); ts[:, :] = song[:, ix(CUT - .9):ix(CUT)] * np.hanning(2 * ix(.9))[ix(.9):][None] ** .5
tail = conv(np.pad(ts, ((0, 0), (0, ix(4.5)))), IR_T); add(mus, tail[:, ix(.9):], CUT, 3.2)
# ---- sound design da 3.0 nos tempos novos
sfx, sfx_big = zeros(), zeros()
code = open(os.path.join(HERE, 'audio3.py')).read()
a = code.index('# ------------------------------------------------------------------ sound design'); b = code.index('# ------------------------------------------------------------------ mix')
sd = code[a:b].replace('add(sfx, sig, T, g, pan)', 'add(sfx, sig, f2s(T), g, pan)').replace('add(sfx_big, sig if sig.ndim == 2 else pan2(sig, pan), T, g * rev)', 'add(sfx_big, sig if sig.ndim == 2 else pan2(sig, pan), f2s(T), g * rev)')
exec(sd)
IR_BIG = make_ir(4.5, 3.6, 6500, 5)
fx = filt(sfx, 25, 'high') + conv(sfx_big, IR_BIG) * .3
duck = np.ones(N)
for T in (D0, f2s(T3['layers']), f2s(T3['projects']), f2s(T3['hall']), LOGO_S, f2s(30.9)):
    i = ix(T); n = min(N - i, ix(.6)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .3 * np.exp(-tt(n) / .18))
mus *= duck[None]
fade = np.clip((DUR - tt(N)) / 1.0, 0, 1); mus *= fade[None]; fx *= fade[None]
FXG = 10 ** (-6.5 / 20); fxenv = np.interp(tt(N), [0, f2s(4.2), f2s(4.4), DUR], [.5, .5, 1, 1]); fx *= fxenv[None]
mixd = mus + fx * FXG
pk = np.abs(mixd).max(); mixd /= pk / .95; mus /= pk / .95; fx *= FXG / (pk / .95)
def write(path, x):
    y = (np.clip(x, -1, 1).T * 32767).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
write('ref_musica_raw.wav', mus); write('ref_sfx_raw.wav', fx); write('ref_audio_raw.wav', mixd)
print('ok')
