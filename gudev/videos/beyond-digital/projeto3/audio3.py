#!/usr/bin/env python3
"""Trilha ORIGINAL + sound design do BEYOND DIGITAL 3.0 (34 s, 120 bpm, Ré menor). Nada de música de terceiros.
Instrumentos de síntese reaproveitados de ../projeto/audio.py. Uso: python3 audio3.py events.json
Forma (compasso = 2 s):
  0–4    abertura: pad escuro + grave; risco de luz; a luz acende no logo em 1,0 s; o logo se parte em 3,2 s
  4–8    pulso: arpejo abrindo, coração no bumbo (camadas de interface)
  8–20   groove meio-tempo dos projetos (chicotes em 12 e 16 s), melodia de piano no fim
  20–26  o salão (momento WOW): acordes largos, grave fundo, bateria contida; respiro de 0,4 s antes do logo
  26–30  o logo: resolução em Ré menor (add9), o "_" acende em 27 s
  30–34  chamada: pulso leve, clique em 31,95 s e assinatura final (Ré–Lá–Mi) em 32 s
Saída: musica_raw.wav, sfx_raw.wav, audio_raw.wav (normalizar com ffmpeg, ver README)."""
import json, sys, wave, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, '..', 'projeto', 'audio.py')).read().split('# ------------------------------------------------------------------ partitura')[0]
G = {'__name__': 'synth'}; exec(compile(src, 'audio_v1_synth', 'exec'), G)
globals().update({k: v for k, v in G.items() if not k.startswith('__')})

SR = 48000; DUR = 34.0; N = int(SR * DUR)
BEAT = .5; BAR = 2.0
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

# ------------------------------------------------------------------ música
CH = {'Dm9': [50, 53, 57, 60, 64], 'Bb': [46, 50, 53, 57, 62], 'F': [53, 57, 60, 67], 'CE': [52, 55, 60, 62], 'Gm9': [55, 58, 62, 65, 69], 'Dadd9': [50, 57, 62, 64, 65]}
ROOT = {'Dm9': 38, 'Bb': 34, 'F': 41, 'CE': 40, 'Gm9': 43, 'Dadd9': 38}
BARS = ['Dm9', 'Bb', 'F', 'CE', 'Dm9', 'Bb', 'F', 'CE', 'Dm9', 'Bb', 'Gm9', 'Bb', 'CE', 'Dadd9', 'Bb', 'F', 'Dadd9']
mus = {k: zeros() for k in ('pad', 'arp', 'bass', 'drum', 'keys', 'lead')}
send_big, send_plate = zeros(), zeros()

def pad_cut(T):
    pts = [(0, 320), (1.0, 700), (4, 1100), (8, 1800), (19.7, 2600), (19.8, 900), (20.0, 2400), (25.5, 3600), (25.6, 600), (26.0, 2200), (30, 1500), (34, 900)]
    xs, ys = zip(*pts); return float(np.exp(np.interp(T, xs, np.log(ys))))
for b, c in enumerate(BARS):
    t0 = b * BAR
    dur = BAR + .05
    if b == 9: dur = 19.75 - t0
    if b == 12: dur = 25.6 - t0
    if b == 16: dur = DUR - t0
    notes = CH[c] + ([CH[c][0] + 12] if 10 <= b <= 12 else [])
    p = supersaw(notes, dur, voices=7, spread=.12, att=1.0 if b < 2 else (.04 if b in (10, 13) else .45), rel=1.8 if b not in (9, 12) else .04)
    g = (.5, .55, .6, .66, .7, .7, .72, .72, .74, .74, .86, .86, .86, .78, .66, .6, .55)[b]
    add(mus['pad'], p, t0, g)
mus['pad'] = sweep(mus['pad'], pad_cut)
# arpejo (4–20 s e 20–25,6 s)
for b in range(2, 13):
    c = BARS[b]; tones = sorted(CH[c])[1:] + [sorted(CH[c])[1] + 12]
    for k in range(16):
        T = b * BAR + k * BEAT / 4
        if 19.75 <= T < 20.0 or T >= 25.55: continue
        prog = np.clip((T - 4) / 4, 0, 1)
        add(mus['arp'], pluck(tones[(k * 3 + b) % len(tones)] + 12, .4, cut=900 + 3600 * prog), T, .11 + .06 * prog, pan=.45 * np.sin(k * 1.1))
# baixo
for b in range(4, 13):
    c = BARS[b]; t0 = b * BAR
    for bt, dl in ([(0, 1.45), (1.5, .45), (2, 1.45), (3.5, .4)] if b >= 10 else [(0, 2.4), (2.5, 1.3)]):
        T = t0 + bt * BEAT
        if 19.75 <= T < 20.0 or T >= 25.6: continue
        n = int(dl * BEAT * SR); y = sine(mtof(ROOT[c]), n) * .9 + filt(saw(mtof(ROOT[c] + 12), n), 380) * .38
        add(mus['bass'], y * env_adsr(n, .01, .3, .85, .06), T, .5 if b >= 10 else .42)
for b in (13, 14):   # grave sustentado no logo
    n = int(BAR * SR); add(mus['bass'], sine(mtof(ROOT[BARS[b]]), n) * env_adsr(n, .3, .5, .8, .5), b * BAR, .32)
# bateria
KICKS = []
def K(T, g=1.0, **kw): KICKS.append(T); add(mus['drum'], kick(g, **kw), T, .85)
for T in (4.0, 5.0, 6.0, 7.0, 7.5): K(T, .42, f0=120, dec=7)                    # coração
for b in range(4, 13):
    t0 = b * BAR; wow = b >= 10
    for bt in ((0, 1.75, 2.5) if wow else (0, 1.5)):
        T = t0 + bt * BEAT
        if 19.75 <= T < 20.0 or T >= 25.6: continue
        K(T, .95 if wow else .75)
    T = t0 + 2 * BEAT
    if not (19.75 <= T < 20.0 or T >= 25.6):
        sn = mix(snare() * .8, clap()); add(mus['drum'], sn, T, .4 if wow else .34); add(send_big, pan2(sn), T, .3)
    for k in range(8 if not wow else 16):
        step = BEAT / 2 if not wow else BEAT / 4; T = t0 + k * step + (.02 if k % 2 else 0)
        if 19.75 <= T < 20.0 or T >= 25.55: continue
        add(mus['drum'], hat(open_=(k % 8 == 6)), T, (.18 if k % 2 == 0 else .1) * (1.1 if wow else 1), pan=.3)
T = 19.0                                                                           # virada antes do salão
while T < 19.74:
    p = (T - 19) / .75; add(mus['drum'], snare(.25), T, .1 + .35 * p ** 1.5); T += BEAT / 2 if T < 19.4 else BEAT / 4
# piano (melodia curta e elegante) e as palavras
for T, m in [(16.0, 74), (16.5, 72), (17.0, 69), (17.75, 72), (18.0, 74), (18.5, 77), (19.0, 76), (22.0, 74), (23.0, 77), (24.0, 81), (24.75, 79), (26.0, 74), (27.0, 81), (28.0, 77), (30.0, 74), (30.5, 76), (31.0, 81)]:
    add(mus['keys'], felt(m, 3.0), T, .3, pan=np.random.default_rng(int(T * 10)).uniform(-.3, .3)); add(send_big, pan2(felt(m, 3.0)), T, .2)
# pulso leve da chamada (30–34)
for k in range(8):
    T = 30 + k * BEAT
    if T < 33.5: add(mus['arp'], pluck(CH['F'][k % 4] + 12, .35, cut=1800), T, .09, pan=.3 * (-1) ** k)

duck = np.ones(N)
for T in KICKS:
    if T < 7.9: continue
    i = ix(T); n = min(N - i, ix(.4)); duck[i:i + n] = np.minimum(duck[i:i + n], 1 - .45 * np.exp(-tt(n) / .1))
for k in ('pad', 'bass', 'arp'): mus[k] *= duck[None]

# ------------------------------------------------------------------ sound design
sfx, sfx_big = zeros(), zeros()
def S(sig, T, g=1.0, pan=0.0, rev=0.0):
    add(sfx, sig, T, g, pan)
    if rev: add(sfx_big, sig if sig.ndim == 2 else pan2(sig, pan), T, g * rev)
def shimmer(T0, dur, notes=(86, 93, 98, 101), g=.07, l2r=True):
    n = ix(dur); u = tt(n) / dur
    sh = sum(np.sin(2 * np.pi * mtof(m) * tt(n) * (1 + .03 * u)) for m in notes) / len(notes)
    sh = sh * np.sin(np.pi * u) ** 2 * (.7 + .3 * np.sin(2 * np.pi * 9 * tt(n)))
    p = (u * 2 - 1) if l2r else (1 - u * 2)
    S(np.vstack([sh * np.cos((p + 1) * np.pi / 4), sh * np.sin((p + 1) * np.pi / 4)]) * 1.4, T0, g, rev=1.0)
def tick(T, g=.12, pan=0.): S(mix(bell(mtof(93), .25, 2.0, .8, 22), filt(noise(ix(.012)), 3000, 'high') * .3), T, g, pan, rev=.3)
def thump(T, g=.25): S(kick(.5, 110, 46, 9), T, g); S(filt(noise(ix(.08)), 300) * np.exp(-tt(ix(.08)) * 40), T, g * .4)
def pop(T, p): S(bell(mtof(86 + R.integers(0, 5)), .5, 2.0, 1.0, 9), T, .07, pan=p, rev=.5); S(kick(.3, 220, 90, 20), T, .18, pan=p)
def snap(T, p): S(filt(noise(ix(.04)), 1800, 'high') * np.exp(-tt(ix(.04)) * 120), T, .16, pan=p); S(kick(.2, 160, 70, 25), T, .22, pan=p)
L = 1.0
# abertura
S(sine(mtof(26), ix(4.2)) * np.clip(tt(ix(4.2)) / 1.2, 0, 1) * np.clip((4.2 - tt(ix(4.2))) / .6, 0, 1), 0, .3)       # grave que respira
S(whoosh(.95, 300, 6500, .85, -.9, -.1, .25), .08, .22); shimmer(.12, .9, notes=(98, 105), g=.035)               # o risco de luz cruzando
S(sub_drop(1.2, 64, 32), L, .5, rev=.3); S(metal(146, 2.8), L, .2, rev=.6); shimmer(L, 1.0, g=.08)               # a luz acende e varre o logo
S(bell(mtof(81), 2.4, 3.5, 1.4, 1.4), L + .92, .05, pan=.5, rev=1.2)
S(whoosh(1.3, 200, 2400, .45, .5, -.3, .3), 1.4, .18)
S(clinks(.8, 220, .35, .1), T3['shatter'], 1, rev=.5); S(metal(220, 1.6, 1.3), T3['shatter'], .12, rev=.5)      # o logo se parte
S(whoosh(.8, 300, 7000, .8, 0, 0, .3), T3['shatter'], .3); S(riser(.8, 400, 9000), T3['shatter'], .12)
S(sub_drop(1.0, 70, 36), T3['layers'], .32, rev=.3); S(sparkle(1.2, 300, g=.07), T3['layers'], 1, rev=.4)
for T, p in [(6.0, -.3), (6.2, .4), (6.4, -.5), (6.6, .5), (6.9, 0)]: S(bell(mtof(98 + R.integers(-3, 3)), 1.2, 4.0, 1.4, 3), T, .024, pan=p, rev=1.0)
for k, o in enumerate(EV['passes']):
    T = inv(M['MAP2'], o)
    if T: S(whoosh(.32, 500, 5200, .5, (-1) ** k * .7, (-1) ** k * -.7, .2), T - .16, .22)
thump(4.3, .2)
# projetos
S(rev_swell(.6), T3['projects'] - .6, .22, rev=.4); S(sub_drop(1.2, 72, 34), T3['projects'], .4, rev=.3); S(whoosh(1.0, 300, 3000, .25, 0, 0, .25), T3['projects'], .2)
def m3(o): return inv(M['MAP3'], o)
for k in range(3): pop(m3(13.45) + k * .08, -.3 + k * .3); snap(m3(15.0) + k * .03, -.3 + k * .3)
for k in range(2): pop(m3(18.35) + k * .08, -.2 + k * .4); snap(m3(19.75) + k * .03, -.2 + k * .4)
for k in range(4): pop(m3(23.4) + k * .08, -.45 + k * .3); snap(m3(24.45) + k * .03, -.45 + k * .3)
for T in (9.2, 14.4, 18.35): tick(T, .12, .3)
for c in (12.0, 16.0, 19.95):                                                     # chicotes + o feixe de luz cruzando a tela
    S(whoosh(.62, 250, 5200, .5, -.8, .8, .22), c - .31, .38); shimmer(c - .3, .6, notes=(93, 100), g=.04)
n = ix(.8); S(filt(noise(n), (150, 900), 'band') * np.sin(np.pi * tt(n) / .8) ** 2, m3(17.05), .09)           # tampa do notebook
# o salão: a luz que corre no chão, as telas se abrindo
n = ix(6.0); u = tt(n) / 6.0
hum = (filt(noise(n), (300, 1400), 'band') * .5 + .3 * sine(110 * (1 + .5 * u), n) + .15 * sine(220 * (1 + .5 * u), n)) * np.clip(u * 4, 0, 1) * (1 - .6 * np.clip((u - .9) * 10, 0, 1))
S(hum, T3['hall'], .07)
S(sub_drop(1.6, 62, 30), T3['hall'], .45, rev=.3); S(cymbal(3.5), T3['hall'], .12, rev=.4)
fitW = 17.88
def hallz(t): u = min(1, max(0, (t - 20) / 6)); e = 4 * u ** 3 if u < .5 else 1 - (-2 * u + 2) ** 3 / 2; return 60 + (fitW - 60) * (.3 * u + .7 * e)
for k, (z, side) in enumerate([(54, -1), (47, 1), (40, -1), (33, 1), (26, -1)]):
    ti = 20.0
    for s in np.arange(20, 26, .02):
        if hallz(s) > z + 9: ti = s
    S(whoosh(.9, 200, 2600, .5, 0, side * .8, .3), ti - .55, .16)
thump(20.35, .16); thump(23.35, .16)
S(rev_swell(.5), 25.5, .3, rev=.5)
# o logo
for sig, g in [(sub_drop(2.2, 76, 28), .7), (metal(98, 4.2, 1.1), .42), (kick(1.2, 170, 38, 3.5), .45), (cymbal(4.2), .16)]: S(sig, T3['logo'], g, rev=.6)
shimmer(T3['logo'], .95, g=.075)
for sig, g in [(supersaw([50, 57, 62, 64], 1.4, att=.01, rel=1.1), .12), (sub_drop(1.0, 66, 40), .35), (bell(mtof(81), 2.5, 3.5, 1.5, 1.2), .05)]: S(sig, T3['ign'], g, rev=.5)
tick(27.15, .08)
# final
S(whoosh(1.0, 150, 2400, .5, 0, 0, .3), T3['glide'] - .1, .2); thump(29.65, .14)
S(mix(bell(mtof(86), .6, 2.0, 1.0, 6), kick(.3, 240, 90, 18)[:ix(.2)]), 30.9, .14, rev=.5)                      # o botão aparece
S(whoosh(.55, 400, 3000, .7, .6, 0, .25), 31.95 - .55, .1)
S(mix(filt(noise(ix(.006)), 2500, 'high'), kick(.35, 300, 140, 40)[:ix(.05)]), 31.95, .3)                        # clique
S(sub_drop(2.4, 62, 30), 32.0, .5, rev=.6)
for T, m, g, p in [(32.0, 74, .16, -.25), (32.25, 81, .15, 0), (32.5, 88, .14, .25), (33.0, 86, .07, 0)]:          # assinatura: Ré · Lá · Mi
    S(mix(bell(mtof(m), 3.5, 2.0, 1.3, .9), .5 * bell(mtof(m + 12), 2.5, 3.5, 1, 1.5)), T, g, pan=p, rev=1.3)

# ------------------------------------------------------------------ mix
IR_BIG = make_ir(4.5, 3.6, 6500, 5); IR_PLATE = make_ir(1.6, 1.2, 9000, 8)
music = mus['pad'] * .9 + mus['arp'] * .8 + mus['bass'] + mus['drum'] * .9 + mus['keys'] * .85 + mus['lead']
music = filt(music, 30, 'high') + conv(send_big + mus['arp'] * .3 + mus['keys'] * .2, IR_BIG) * .4 + conv(send_plate + mus['drum'] * .07, IR_PLATE) * .3
def mgain(T):
    pts = [(0, .6), (4, .7), (8, .9), (19.7, .95), (19.75, .3), (20.0, 1.05), (25.55, 1.05), (25.6, .25), (26.0, .95), (30, .8), (34, .7)]
    xs, ys = zip(*pts); return np.interp(T, xs, ys)
music *= mgain(tt(N))[None]
fx = filt(sfx, 25, 'high') + conv(sfx_big, IR_BIG) * .3
fade = np.clip((DUR - tt(N)) / 1.4, 0, 1) ** 1.3; music *= fade[None]; fx *= fade[None]
FXG = 10 ** (-1.5 / 20)
fxenv = np.interp(tt(N), [0, 4.0, 4.4, 8, 26, 27, 31.8, 32.0, 34], [.42, .42, .8, 1.25, 1.25, .9, .9, .55, .55])   # abertura e fim mais contidos; meio mais presente
fx *= fxenv[None]
mixd = music + fx * FXG
pk = np.abs(mixd).max(); mixd /= pk / .95; music /= pk / .95; fx *= FXG / (pk / .95)
def write(path, x):
    y = (np.clip(x, -1, 1).T * 32767).astype('<i2')
    with wave.open(path, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
write('musica_raw.wav', music); write('sfx_raw.wav', fx); write('audio_raw.wav', mixd)
print('ok')
