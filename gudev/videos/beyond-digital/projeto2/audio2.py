#!/usr/bin/env python3
"""Áudio do BEYOND DIGITAL 2.0: música de referência do Davi (orig/musica.wav, 0–30,05 s, antes da vinheta do TikTok)
+ sound design sincronizado com o filme (os instrumentos de síntese vêm de ../projeto/audio.py).

A música manda nos cortes (136 bpm, 1º tempo forte em 0,69 s). Dois truques de DJ na própria faixa:
  - 0–0,69 s ela entra abafada e abre quando a luz acende no logo;
  - 23,0–23,63 s ela abafa (suspense das telas apagando) e volta cheia no drop das lascas.
Depois de 30,05 s, a cauda é a reverberação do último compasso da própria música (afinada por definição).
Saída: musica.wav, sfx.wav, audio.wav (mix final -14 LUFS, pico real ≤ -1 dBTP depois do limitador do ffmpeg).
Uso: python3 audio2.py events.json
"""
import json, sys, wave, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
# instrumentos e utilitários da v1 (só as definições, sem a partitura)
src = open(os.path.join(HERE, '..', 'projeto', 'audio.py')).read()
src = src.split('# ------------------------------------------------------------------ partitura')[0]
G = {'__name__': 'synth'}
exec(compile(src, 'audio_v1_synth', 'exec'), G)
globals().update({k: v for k, v in G.items() if not k.startswith('__')})

SR = 48000
DUR = 33.6
N = int(SR * DUR)
EV = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'events.json'))
M = EV['maps']
BT = 60 / 136; BR = 4 * BT; D0 = .69
def Dk(k): return D0 + k * BR
def zeros(n=N): return np.zeros((2, n))           # sobrescreve o da v1 (duração nova)
def add(bus, sig, t0, g=1.0, pan=0.0):
    if sig.ndim == 1: sig = pan2(sig, pan)
    i = ix(t0)
    if i < 0: sig = sig[:, -i:]; i = 0
    if i >= bus.shape[1]: return
    n = min(sig.shape[1], bus.shape[1] - i); bus[:, i:i + n] += sig[:, :n] * g
def inv(pts, o):                                    # tempo da v1 → tempo novo
    for (a, oa), (b, ob) in zip(pts, pts[1:]):
        if oa <= o <= ob: return a + (b - a) * (o - oa) / (ob - oa)
    return None


def readwav(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, w.getnchannels()).T / 32768.0
    assert w.getframerate() == SR; return x


# ------------------------------------------------------------------ música
song = readwav(os.path.join(HERE, 'orig', 'musica.wav'))
CUT = 30.05
mus = zeros()
s = song[:, :ix(CUT)].copy()
s[:, -ix(.008):] *= np.linspace(1, 0, ix(.008))[None]
mus[:, :s.shape[1]] = s
# filtro de DJ: abafada no começo (abre no 1º tempo forte) e no suspense antes do drop
def cut_curve(T):
    if T < D0: return 260 + 900 * (T / D0) ** 2
    if T < D0 + .05: return 1200 + 18000 * (T - D0) / .05
    if 23.0 <= T < Dk(13): return 19000 * (1 - ((T - 23.0) / (Dk(13) - 23.0))) ** 2 + 380
    return 20000
mus = sweep(mus, cut_curve, 'low')
# cauda: o último compasso da própria música, reverberado
IR_T = make_ir(5.0, 4.2, 5000, 21)
tail_src = zeros(ix(.9)); tail_src[:, :] = song[:, ix(CUT - .9):ix(CUT)] * np.hanning(2 * ix(.9))[ix(.9):][None] ** .5
tail = conv(np.pad(tail_src, ((0, 0), (0, ix(4.5)))), IR_T)
add(mus, tail[:, ix(.9):], CUT, 3.2)

# ------------------------------------------------------------------ sound design
sfx, sfx_big = zeros(), zeros()
def S(sig, T, g=1.0, pan=0.0, rev=0.0):
    add(sfx, sig, T, g, pan)
    if rev: add(sfx_big, sig if sig.ndim == 2 else pan2(sig, pan), T, g * rev)
def shimmer(T0, dur, notes=(89, 96, 101, 104), g=.07, l2r=True):
    n = ix(dur); u = tt(n) / dur
    sh = sum(np.sin(2 * np.pi * mtof(m) * tt(n) * (1 + .03 * u)) for m in notes) / len(notes)
    sh = sh * np.sin(np.pi * u) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 9 * tt(n)))
    p = (u * 2 - 1) if l2r else (1 - u * 2)
    S(np.vstack([sh * np.cos((p + 1) * np.pi / 4), sh * np.sin((p + 1) * np.pi / 4)]) * 1.4, T0, g, rev=1.0)
def tick(T, g=.12, pan=0.):   # som sutil de interface
    S(mix(bell(mtof(96), .25, 2.0, .8, 22), filt(noise(ix(.012)), 3000, 'high') * .3), T, g, pan, rev=.3)
def thump(T, g=.35):           # impacto grave curto pros textos
    S(kick(.6, 120, 46, 9), T, g); S(filt(noise(ix(.08)), 300) * np.exp(-tt(ix(.08)) * 40), T, g * .5)
def pop(T, p): S(bell(mtof(88 + R.integers(0, 5)), .5, 2.0, 1.0, 9), T, .08, pan=p, rev=.5); S(kick(.3, 220, 90, 20), T, .2, pan=p)
def snap(T, p): S(filt(noise(ix(.04)), 1800, 'high') * np.exp(-tt(ix(.04)) * 120), T, .18, pan=p); S(kick(.2, 160, 70, 25), T, .25, pan=p)

# abertura: corrida no escuro → a luz acende no 1º tempo forte → varredura → o "_" acende → mergulho no "_"
S(whoosh(.95, 120, 3200, .78, -.2, .2, .3), -.26, .5)
S(sub_drop(1.4, 60, 32), D0, .55, rev=.3); S(metal(150, 3.0), D0, .28, rev=.5)
shimmer(D0, 1.0, g=.09)
S(bell(mtof(84), 2.4, 3.5, 1.4, 1.4), D0 + .93, .06, pan=.5, rev=1.2)
S(whoosh(1.3, 200, 2400, .45, .5, -.3, .3), 1.15, .22)
thump(2.56, .25); tick(2.94, .1)
S(riser(.95, 300, 9000), 3.3, .22)
S(whoosh(.9, 300, 6000, .85, 0, 0, .3), 3.32, .3)
# Möbius
S(sub_drop(1.2, 70, 35), Dk(2), .4, rev=.4); shimmer(Dk(2), .7, notes=(96, 101, 103), g=.05)
S(bell(mtof(91), 2.5, 3.01, 1.6, 1.3), 4.45, .045, pan=-.4, rev=1.3)
thump(4.37, .22)
# partículas → camadas → mergulho
S(sparkle(1.4, 380, g=.09), Dk(3), 1, rev=.5); S(whoosh(1.5, 200, 2600, .4, .6, -.6, .3), Dk(3), .25)
for T, p in [(7.0, -.3), (7.2, .4), (7.25, -.5), (7.45, .5), (7.5, -.6), (7.7, .6), (7.9, 0)]: S(bell(mtof(100 + R.integers(-3, 3)), 1.2, 4.0, 1.4, 3), T, .028, pan=p, rev=1.0)
thump(6.8, .2)
for k, o in enumerate(EV['passes']):
    T = inv(M['MAP2'], o)
    if T: S(whoosh(.34, 500, 5200, .5, (-1) ** k * .7, (-1) ** k * -.7, .2), T - .17, .26 + .02 * k)
S(rev_swell(.7), Dk(5) - .7, .28, rev=.4)
# 9,51 · celular
S(sub_drop(1.3, 75, 32), Dk(5), .55, rev=.3); S(metal(160, 2.5), Dk(5), .22, rev=.4); S(whoosh(1.0, 300, 3000, .25, 0, 0, .25), Dk(5), .25)
def m3(o): return inv(M['MAP3'], o)
for k in range(3): pop(m3(13.45) + k * .08, -.3 + k * .3); snap(m3(15.0) + k * .03, -.3 + k * .3)
for k in range(2): pop(m3(18.35) + k * .08, -.2 + k * .4); snap(m3(19.75) + k * .03, -.2 + k * .4)
for k in range(4): pop(m3(23.4) + k * .08, -.45 + k * .3); snap(m3(24.45) + k * .03, -.45 + k * .3)
for T in (10.62, 15.3, 18.45): tick(T, .13, .3)                                             # destaques
S(whoosh(.66, 250, 5000, .5, .8, -.8, .22), Dk(7) - .33, .45); S(whoosh(.66, 250, 5000, .5, .8, -.8, .22), Dk(9) - .33, .45)  # chicotes
n = ix(.8); S(filt(noise(n), (150, 900), 'band') * np.sin(np.pi * tt(n) / .8) ** 2, m3(17.05), .1)                # tampa
S(whoosh(1.6, 150, 2200, .6, 0, 0, .3), 19.6, .25)                                         # os três se juntam
thump(20.2, .22)
for T in (23.22, 23.36, 23.49):                                                              # telas apagando
    n = ix(.12); S(sine(900 * np.exp(-tt(n) * 30) + 60, n) * np.exp(-tt(n) * 25) * .5 + kick(.3, 120, 50, 18)[:n], T, .3)
    g = np.repeat(R.uniform(-1, 1, 40), ix(.002)); S(filt(g, 4000, 'high') * .25, T, .1)
S(rev_swell(.6), Dk(13) - .6, .4, rev=.5)
# 23,63 · drop: lascas cromadas → 25,40 logo
for sig, g in [(sub_drop(2.0, 80, 28), .9), (metal(120, 3.5), .4), (cymbal(4.0), .25)]: S(sig, Dk(13), g, rev=.5)
S(clinks(BR, 480, 2.6, .11), Dk(13), 1, rev=.4); S(whoosh(BR, 180, 6000, .92, -1, 1, .35), Dk(13), .38); S(riser(BR, 400, 11000), Dk(13), .12)
for sig, g in [(sub_drop(2.4, 90, 26), 1.0), (metal(98, 4.5, 1.2), .6), (metal(196, 3.2), .28), (kick(1.4, 190, 38, 3), .6), (cymbal(4.5), .22)]: S(sig, Dk(14), g, rev=.6)
S(whoosh(1.6, 200, 3200, .45, .3, -.2, .3), Dk(14) + .1, .2)
shimmer(Dk(14) + .55, 1.15, g=.08)
for sig, g in [(supersaw([53, 60, 65, 67], 1.4, att=.01, rel=1.0), .14), (sub_drop(1.0, 70, 40), .45), (bell(mtof(84), 2.5, 3.5, 1.5, 1.2), .06)]: S(sig, Dk(15), g, rev=.5)   # o "_" acende (Fá/Dó/Sol)
thump(27.31, .2)
# final: o logo sobe, a frase, a chamada e o clique
S(whoosh(1.1, 150, 2400, .5, 0, 0, .3), Dk(16) - .1, .25); S(sub_drop(1.6, 64, 30), Dk(16), .35, rev=.3)
thump(29.15, .18)
CTA_T, CLICK_T = 30.03, 31.15
S(sub_drop(2.6, 66, 30), CTA_T, .7, rev=.6); S(metal(110, 4), CTA_T, .22, rev=.8)
for T, m, g, p in [(CTA_T, 77, .16, -.25), (CTA_T + BT / 2, 84, .15, 0), (CTA_T + BT, 91, .14, .25), (CTA_T + 2 * BT, 89, .08, 0)]:   # assinatura: Fá · Dó · Sol (· Fá)
    S(mix(bell(mtof(m), 4.5, 2.0, 1.3, .9), .5 * bell(mtof(m + 12), 3, 3.5, 1, 1.5)), T, g, pan=p, rev=1.4)
S(whoosh(.55, 400, 3000, .7, .6, 0, .25), CLICK_T - .55, .12)                                  # cursor chegando
S(mix(filt(noise(ix(.006)), 2500, 'high') * 1.0, kick(.35, 300, 140, 40)[:ix(.05)]), CLICK_T, .32)   # clique
S(mix(bell(mtof(96), .6, 2.0, .9, 6), bell(mtof(103), .5, 2.0, .7, 7) * .6), CLICK_T + .02, .1, rev=.6)

# ------------------------------------------------------------------ mixagem
IR_BIG = make_ir(4.5, 3.6, 6500, 5)
fx = filt(sfx, 25, 'high') + conv(sfx_big, IR_BIG) * .3
# a música abaixa um pouco embaixo dos impactos grandes (sem sumir)
duck = np.ones(N)
for T in (D0, Dk(2), Dk(5), Dk(13), Dk(14), CTA_T):
    i = ix(T); n = min(N - i, ix(.6)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .3 * np.exp(-tt(n) / .18))
mus *= duck[None]
fade = np.clip((DUR - tt(N)) / 1.0, 0, 1)
mus *= fade[None]; fx *= fade[None]
FXG = 10 ** (-6.5 / 20)                      # efeitos ~6 dB abaixo da música (não brigam com ela)
mixd = mus * 1.0 + fx * FXG
pk = np.abs(mixd).max(); mixd /= pk / .95; mus /= pk / .95; fx *= FXG / (pk / .95)
def write(path, x):
    y = (np.clip(x, -1, 1).T * 32767).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
write('musica_raw.wav', mus); write('sfx_raw.wav', fx); write('audio_raw.wav', mixd)
print('ok: musica_raw.wav, sfx_raw.wav, audio_raw.wav')
