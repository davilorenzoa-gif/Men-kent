#!/usr/bin/env python3
"""Trilha do filme: música de referência + ambiência de cabine + efeitos sintetizados + som original dos clipes.
Uso: python3 som.py <saida.wav>
Os tempos vêm do roteiro do filme.py (mesmas tomadas e transições)."""
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import filme as F

SR = 48000
DUR = F.FIM + 0.2
N = int(DUR * SR)
rng = np.random.default_rng(11)
mixL = np.zeros(N, np.float32); mixR = np.zeros(N, np.float32)


def db(x):
    return 10 ** (x / 20)


def por(sinal, t, g=1.0, pan=0.0):
    """Coloca um sinal (mono ou estéreo) no tempo t (s) com ganho g e pan (-1..1)."""
    i = int(t * SR)
    if sinal.ndim == 1:
        l, r = sinal * np.sqrt((1 - pan) / 2) * 1.414, sinal * np.sqrt((1 + pan) / 2) * 1.414
    else:
        l, r = sinal[:, 0], sinal[:, 1]
    a = max(0, i); b = min(N, i + len(l))
    if b <= a:
        return
    mixL[a:b] += (l[a - i:b - i] * g).astype(np.float32); mixR[a:b] += (r[a - i:b - i] * g).astype(np.float32)


def filtro(x, tipo, f):
    return sosfilt(butter(2, f, tipo, fs=SR, output='sos'), x)


def env(n, ataque, queda, forma=2.0):
    t = np.linspace(0, 1, n)
    a = int(n * ataque)
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a) ** forma if a > 0 else 1
    q = int(n * queda)
    if q > 0:
        e[n - q:] = np.linspace(1, 0, q) ** forma
    return e


def ruido(n):
    return rng.normal(0, 1, n).astype(np.float32)


def rosa(n):
    x = np.fft.rfft(ruido(n)); fr = np.fft.rfftfreq(n, 1 / SR); fr[0] = 1
    return np.fft.irfft(x / np.sqrt(fr), n).astype(np.float32) * 30


def reverb(x, seg=1.6, mixr=0.35):
    n = int(seg * SR); ir = ruido(n) * np.exp(-np.linspace(0, 7, n)); ir = filtro(ir, 'lowpass', 6000)
    w = fftconvolve(x, ir)[:len(x) + n] / np.sqrt((ir ** 2).sum()) * 0.12
    w = np.pad(w, (0, len(x) + n - len(w)))
    y = np.zeros(len(x) + n, np.float32); y[:len(x)] += x * (1 - mixr); y += w * mixr
    return y


def whoosh(dur, f0, f1, pico=0.6, largura=0.35):
    """Ruído com filtro passa-faixa que varre de f0 a f1 (STFT), envelope com pico em 'pico'."""
    n = int(dur * SR); x = ruido(n)
    hop, win = 256, 1024
    X = np.lib.stride_tricks.sliding_window_view(np.pad(x, (win, win)), win)[::hop] * np.hanning(win)
    S = np.fft.rfft(X, axis=1); fr = np.fft.rfftfreq(win, 1 / SR)
    k = np.linspace(0, 1, S.shape[0])
    fc = np.exp(np.log(f0) + (np.log(f1) - np.log(f0)) * k)
    S *= np.exp(-((np.log(fr[None, :] + 1) - np.log(fc[:, None])) / largura) ** 2)
    y = np.zeros(len(x) + 2 * win)
    for j, fr_ in enumerate(np.fft.irfft(S, axis=1)):
        y[j * hop:j * hop + win] += fr_ * np.hanning(win)
    y = y[win:win + n]
    t = np.linspace(0, 1, n)
    e = np.where(t < pico, (t / pico) ** 2.2, ((1 - t) / (1 - pico)) ** 1.6)
    y = y * e
    return (y / (np.abs(y).max() + 1e-9)).astype(np.float32)


def sino(t_notas, dur=2.2):
    """Aviso sonoro de cabine (duas notas suaves, tipo sino)."""
    n = int(dur * SR); out = np.zeros(n, np.float32); tt = np.arange(n) / SR
    for t0, f in t_notas:
        m = tt >= t0; u = tt[m] - t0
        s = (np.sin(2 * np.pi * f * u) + 0.32 * np.sin(2 * np.pi * f * 2.01 * u) * np.exp(-u * 3) + 0.12 * np.sin(2 * np.pi * f * 3.02 * u) * np.exp(-u * 5))
        out[m] += (s * np.exp(-u * 2.6) * np.minimum(1, u * 400)).astype(np.float32)
    return reverb(out, 1.8, 0.4)


def cabine(dur):
    """Ambiência de cabine: ronco grave, motor com batimento e ar (sem nenhuma gravação de terceiros)."""
    n = int(dur * SR); tt = np.arange(n) / SR
    grave = filtro(rosa(n), 'lowpass', 220) * 0.9
    motor = sum(np.sin(2 * np.pi * f * tt + p) * a for f, a, p in [(96, .5, 0), (97.3, .45, 1), (192.5, .18, 2), (288, .07, .5)])
    motor = motor * (0.85 + 0.15 * np.sin(2 * np.pi * 0.23 * tt))
    ar = filtro(filtro(rosa(n), 'highpass', 900), 'lowpass', 5000) * 0.22
    x = grave + motor * 0.35 + ar
    return (x / np.abs(x).max()).astype(np.float32)


def impacto(dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 70 * np.exp(-tt * 1.8) + 32
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3.2)
    nz = filtro(ruido(n), 'lowpass', 900) * np.exp(-tt * 18) * 0.25
    return ((s + nz) / 1.2).astype(np.float32)


def brilho(dur=1.4):
    """Cintilar suave (luz) para a passagem pela janela: notas altas espalhadas."""
    n = int(dur * SR); out = np.zeros(n, np.float32); tt = np.arange(n) / SR
    for k, f in enumerate([1760, 2217, 2637, 3520, 2960]):
        t0 = k * 0.07; m = tt >= t0; u = tt[m] - t0
        out[m] += np.sin(2 * np.pi * f * u) * np.exp(-u * 4) * 0.25
    return reverb(out, 2.0, 0.5)


def banda(x, f0, f1):
    return sosfilt(butter(2, [f0, f1], 'bandpass', fs=SR, output='sos'), x)


def papel_desliza(dur=0.46):
    """Foto deslizando na mesa: chiado de papel na madeira, cresce até o pouso."""
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = banda(ruido(n), 1500, 7500) * (0.65 + 0.35 * np.abs(filtro(ruido(n), 'lowpass', 70)) * 3)
    x = x * (t ** 1.4) * np.minimum(1, (1 - t) * 40)
    return (x / (np.abs(x).max() + 1e-9)).astype(np.float32)


def toque():
    """Pouso da foto: batidinha seca de papel."""
    n = int(0.09 * SR); tt = np.arange(n) / SR
    x = np.sin(2 * np.pi * 170 * tt) * np.exp(-tt * 70) * 0.7 + filtro(ruido(n), 'highpass', 2500) * np.exp(-tt * 260) * 0.5
    return (x / np.abs(x).max()).astype(np.float32)


def obturador():
    """Clique de câmera: duas lâminas (abre e fecha)."""
    n = int(0.12 * SR); out = np.zeros(n, np.float32); tt = np.arange(n) / SR
    for t0, g in ((0.0, 1.0), (0.048, 0.7)):
        m = tt >= t0; u = tt[m] - t0
        out[m] += (banda(ruido(m.sum()), 1800, 9000) * np.exp(-u * 700) + np.sin(2 * np.pi * 3300 * u) * np.exp(-u * 260) * 0.4) * g
    return (out / np.abs(out).max()).astype(np.float32)


def bolhas(dur=0.9):
    n = int(dur * SR); out = np.zeros(n, np.float32); tt = np.arange(n) / SR
    for k in range(16):
        t0 = rng.uniform(0, dur * 0.85); f0 = rng.uniform(320, 950)
        m = (tt >= t0) & (tt < t0 + 0.06); u = tt[m] - t0
        out[m] += np.sin(2 * np.pi * f0 * (u + 9 * u * u)) * np.exp(-u * 70) * rng.uniform(0.4, 1)
    out += filtro(rosa(n), 'lowpass', 500) * 0.05 * env(n, 0.3, 0.5, 1.2)
    return (out / np.abs(out).max()).astype(np.float32)


def desliga(dur=0.5):
    """Luzes apagando: zumbido que cai."""
    n = int(dur * SR); tt = np.arange(n) / SR
    f = 150 * np.exp(-tt * 3.2) + 30
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 3) + filtro(ruido(n), 'lowpass', 400) * 0.25 * np.exp(-tt * 6)
    return (x / np.abs(x).max()).astype(np.float32)


def aba():
    """Carta virando: lufada curta de papel."""
    n = int(0.12 * SR); tt = np.arange(n) / SR
    x = banda(ruido(n), 700, 3500) * np.sin(np.pi * np.minimum(1, tt / 0.12)) ** 2
    return (x / np.abs(x).max()).astype(np.float32)


def gota():
    """Pingo batendo no vidro: estalo curto com um 'plink' agudo."""
    n = int(0.12 * SR); tt = np.arange(n) / SR
    f = rng.uniform(1400, 2600)
    x = np.sin(2 * np.pi * f * (tt + 30 * tt * tt)) * np.exp(-tt * 55) * 0.6 + banda(ruido(n), 2000, 8000) * np.exp(-tt * 300) * 0.5
    return (x / np.abs(x).max()).astype(np.float32)


def projetor(dur=0.55):
    """Cliques do projetor de filme (24 por segundo) com o zumbido do motor."""
    n = int(dur * SR); tt = np.arange(n) / SR; out = filtro(rosa(n), 'lowpass', 500) * 0.15
    for t0 in np.arange(0, dur, 1 / 24):
        m = (tt >= t0) & (tt < t0 + 0.012); u = tt[m] - t0
        out[m] += banda(ruido(m.sum()), 1500, 6000) * np.exp(-u * 500)
    out *= env(n, 0.2, 0.35, 1.2)
    return (out / np.abs(out).max()).astype(np.float32)


def audio_clip(nome, s0, dur):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, s0):.3f}', '-t', f'{dur:.3f}', '-i', f'{F.BASE}/norm/{nome}.mp4',
                          '-vn', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
    m = int(0.04 * SR)
    if len(x) > 2 * m:
        x[:m] *= np.linspace(0, 1, m)[:, None]; x[-m:] *= np.linspace(1, 0, m)[:, None]
    return x


B = F.B
# ---------------------------------------------------------------- música
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{F.BASE}/musica.wav', '-t', '59.80', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                     capture_output=True).stdout
mus = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
m = int(0.2 * SR); mus[-m:] *= np.linspace(1, 0, m)[:, None]   # corta antes do "jingle" do TikTok (60,0 s)
musica = np.zeros((N, 2), np.float32)
# v3: a música é montada por trechos (F.MUSICA): começa na batida 8 e repete 3 trechos de 16 batidas.
# Cada emenda fica 35 ms antes da batida (o ataque da batida seguinte fica inteiro) e cruza em 25 ms.
ANTES, CRUZA = 0.035, 0.025
for k, (fb0, fb1, sb0) in enumerate(F.MUSICA):
    ultimo = k == len(F.MUSICA) - 1
    a = F.OFF + F.BEAT * sb0 - ANTES - (0.30 if k == 0 else 0)          # o 1º trecho entra 0,3 s antes, em fade
    b = len(mus) / SR if ultimo else F.OFF + F.BEAT * (sb0 + fb1 - fb0) - ANTES + CRUZA
    x = mus[int(a * SR):int(b * SR)].copy()
    c = int(CRUZA * SR)
    if k == 0:
        fi = int(0.30 * SR); x[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi))[:, None] ** 2
    else:
        x[:c] *= np.sin(np.linspace(0, np.pi / 2, c))[:, None]
    if not ultimo:
        x[-c:] *= np.cos(np.linspace(0, np.pi / 2, c))[:, None]
    i0 = int((F.B(fb0) - ANTES - (0.30 if k == 0 else 0)) * SR)
    n = min(len(x), N - i0)
    musica[i0:i0 + n] += x[:n]

# ---------------------------------------------------------------- ambiência e efeitos da abertura
# v3: abertura curta (6,5 s): os mesmos sons, nos tempos novos
cab = cabine(7.4)
e = env(len(cab), 0.04, 0.10, 1.5); fim_cab = int((F.B(22) + 0.1) * SR)
e[fim_cab:] *= 0; e[fim_cab - int(0.9 * SR):fim_cab] *= np.linspace(1, 0, int(0.9 * SR)) ** 2
por(cab * e, 0.0, db(-27))
por(sino([(0, 880.0), (0.42, 659.3)]), 0.05, db(-28))
por(whoosh(1.6, 180, 900, 0.5, 0.5), 0.25, db(-29), pan=-0.3)          # o avião entra no mapa
por(whoosh(1.3, 300, 2400, 0.65, 0.45), F.B(14) + 0.75, db(-25))       # nuvens
vento = filtro(rosa(int(1.8 * SR)), 'lowpass', 1400) * env(int(1.8 * SR), 0.5, 0.4, 1.4)
por(vento / np.abs(vento).max(), F.B(14) + 0.6, db(-24))
por(whoosh(0.9, 2500, 250, 0.35, 0.4), B(18) - 0.15, db(-27))           # recua até a janela
por(whoosh(1.0, 220, 3800, 0.85, 0.45), B(20) + 0.05, db(-22))           # mergulho pela janela
por(brilho(1.6), B(22) - 0.05, db(-25))

# ---------------------------------------------------------------- transições
for i, tm in enumerate(F.T[:-1]):
    tipo = tm['saida'][0]; Tc = tm['f1']
    if tipo == 'whip':
        por(whoosh(0.42, 400, 3000, 0.55, 0.4), Tc - 0.24, db(-24))
    elif tipo == 'whipv':
        por(whoosh(0.50, 300, 4200, 0.55, 0.4), Tc - 0.28, db(-23))
    elif tipo == 'zoomflash':   # entrada da virada: subida + impacto
        por(whoosh(1.0, 200, 5000, 0.92, 0.5), Tc - 0.95, db(-21))
        por(impacto(), Tc, db(-17))
    elif tipo == 'impressa':    # a foto vira papel e é jogada
        por(whoosh(0.7, 2500, 600, 0.6, 0.45), Tc - 0.75, db(-33))
        por(papel_desliza(0.30)[::-1].copy(), Tc - 0.06, db(-27), pan=-0.4)
        por(whoosh(0.5, 900, 4500, 0.35, 0.4), Tc - 0.02, db(-26), pan=-0.5)
    elif tipo == 'profundidade':
        por(brilho(1.4), Tc - 0.55, db(-31))
        por(whoosh(1.1, 300, 1600, 0.6, 0.5), Tc - 0.75, db(-31))
    elif tipo == 'fumaca':
        x = filtro(rosa(int(1.1 * SR)), 'lowpass', 1300) * env(int(1.1 * SR), 0.45, 0.5, 1.4)
        por(x / np.abs(x).max(), Tc - 0.55, db(-25))
    elif tipo == 'agua':
        por(bolhas(0.9), Tc - 0.30, db(-29))
        por(whoosh(0.8, 1800, 250, 0.45, 0.5), Tc - 0.38, db(-28))
    elif tipo == 'luz':
        por(whoosh(0.8, 160, 700, 0.5, 0.5), Tc - 0.40, db(-28))
        por(brilho(1.2), Tc - 0.12, db(-31))
    elif tipo == 'carta':
        por(aba(), Tc - 0.16, db(-25), pan=0.3); por(aba(), Tc + 0.04, db(-27), pan=-0.3)
    elif tipo == 'apagar':
        por(desliga(0.5), Tc - 0.42, db(-24))
        por(impacto(1.2), Tc + 0.02, db(-24)); por(brilho(1.2), Tc + 0.05, db(-30))
    elif tipo == 'foto':        # clique da câmera, flash e a câmera recuando da foto
        por(obturador(), Tc - 0.04, db(-21))
        por(whoosh(1.1, 3000, 300, 0.30, 0.45), Tc + 0.04, db(-27))
    elif tipo == 'gotas':       # chuva: gotas batendo e escorrendo
        for k in range(7):
            por(gota(), Tc - 0.40 + k * 0.07 + rng.uniform(-0.02, 0.02), db(-30 - rng.uniform(0, 4)), pan=rng.uniform(-0.6, 0.6))
        por(whoosh(0.7, 1200, 300, 0.6, 0.5), Tc - 0.45, db(-31))
    elif tipo == 'tremor':      # o rugido: impacto grave e a terra tremendo
        por(impacto(1.4), Tc - 0.01, db(-18))
        x = filtro(rosa(int(1.0 * SR)), 'lowpass', 160) * env(int(1.0 * SR), 0.05, 0.8, 1.6)
        por(x / np.abs(x).max(), Tc, db(-22))
    elif tipo == 'foco':        # anel do foco girando
        por(whoosh(0.7, 900, 260, 0.5, 0.5), Tc - 0.34, db(-32))
    elif tipo == 'tunel':       # passando pelo túnel do aquário
        por(whoosh(1.0, 200, 2600, 0.75, 0.5), Tc - 0.55, db(-26))
        por(bolhas(0.7), Tc - 0.10, db(-32))
    elif tipo == 'arco':
        por(brilho(1.1), Tc - 0.25, db(-33))
    elif tipo == 'giro':        # a xícara girando: o vento passa de um lado pro outro
        por(whoosh(0.32, 500, 3200, 0.7, 0.4), Tc - 0.24, db(-26), pan=-0.6)
        por(whoosh(0.34, 3200, 600, 0.3, 0.4), Tc - 0.02, db(-27), pan=0.6)
    elif tipo == 'filme':       # o rolo de filme passando no projetor
        por(projetor(0.55), Tc - 0.27, db(-28))
    elif tipo == 'pagina':      # página grossa virando
        por(papel_desliza(0.40), Tc - 0.52, db(-29), pan=0.4)
        por(aba(), Tc - 0.20, db(-25), pan=-0.3)
    elif tipo == 'entrar':      # mergulho na foto
        por(whoosh(1.6, 180, 3000, 0.88, 0.5), Tc - 1.45, db(-27))
        por(brilho(1.4), Tc - 0.08, db(-31))

# painéis: cada um entra deslizando e no fim se abrem
for tm in F.T:
    if tm['tipo'] == 'paineis':
        por(whoosh(0.40, 700, 3500, 0.75, 0.4), tm['cima']['entra'] - 0.06, db(-27), pan=0.5)
        por(whoosh(0.40, 700, 3500, 0.75, 0.4), tm['baixo']['entra'] - 0.06, db(-27), pan=-0.5)
        por(whoosh(0.55, 400, 2600, 0.7, 0.45), tm['f1'] - 0.9 * F.BEAT, db(-27))

# chuva no Hot Wheels: chiado fino de chuva enquanto a foto aparece
for tm in F.T:
    if tm.get('chuva'):
        d = tm['f1'] - tm['f0'] + 0.5; n = int(d * SR)
        x = filtro(filtro(rosa(n), 'highpass', 1500), 'lowpass', 9000) * env(n, 0.25, 0.35, 1.3)
        por(x / np.abs(x).max(), tm['f0'] - 0.1, db(-31))

# mesa: as fotos chegam deslizando e pousam na batida; a do avião é erguida
M = F.M
for (nome, chega, pan) in (('coroa', B(M + 121), -0.5), ('cavaleiros', B(M + 122), 0.5), ('tirolesa', B(M + 123), -0.4), ('aviao', B(M + 124), 0.45)):
    por(papel_desliza(0.46), chega - 0.46, db(-29), pan=pan)
    por(toque(), chega - 0.01, db(-30), pan=pan)
por(whoosh(0.9, 500, 2200, 0.5, 0.45), B(M + 128.2), db(-31))     # a foto sai da mesa
por(papel_desliza(0.35)[::-1].copy(), B(M + 128.1), db(-33))

# ---------------------------------------------------------------- som original dos clipes (só onde a velocidade é 1x)
GANHO = {'WA0092': -13, 'WA0090': -7, 'WA0084': -17, 'WA0072': -14, 'WA0079': -15, 'WA0076': -11, 'WA0078': -12,
         'WA0077': -13, 'WA0081': -11, 'WA0075': -18, 'WA0082': -11, 'WA0074': -11, 'WA0073': -20,
         'V2217': -14, 'V2253': -14, 'V2214': -12, ('V2214', 47.95): -10}   # V2214: fogos (estouros) e a família olhando
for tm in F.T:
    if tm['tipo'] != 'video' or tm.get('final'):
        continue
    v0 = tm['vel']
    # trecho em 1x: do começo até o primeiro ponto em que a velocidade muda
    fim1x = tm['f1'] - tm['f0']
    for (ta, va), (tb, vb) in zip(v0, v0[1:]):
        if abs(vb - 1) > 0.05:
            fim1x = ta + 0.1
            break
    if abs(v0[0][1] - 1) > 0.05:
        continue
    pre = 0.06
    x = audio_clip(tm['clip'], tm['s0'] - pre, fim1x + pre + 0.08)
    por(x, tm['f0'] - pre, db(GANHO.get((tm['clip'], tm['s0']), GANHO[tm['clip']])))

# fim: a foto volta a 1x e a gente ouve o "tchau, tchau" de verdade; o ar da cabine volta bem baixinho
tf = F.T[F.I_FINAL]
t1x = F.MUS_FIM - 0.1
s1x = F.tempo_fonte(t1x - tf['f0'], tf['s0'], tf['vel'])[0]
x = audio_clip('WA0091', s1x, F.FIM - t1x)
fi = int(0.35 * SR); x[:fi] *= np.linspace(0, 1, fi)[:, None]
fo = int(1.2 * SR); x[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.5
por(x, t1x, db(-9))
cab2 = cabine(3.2); por(cab2 * env(len(cab2), 0.45, 0.5, 1.5), F.MUS_FIM + 0.2, db(-33))

# ---------------------------------------------------------------- mix: música por cima, som dos clipes por baixo
voz = np.stack([mixL, mixR], 1)
# abaixa a música 3 dB quando o menino fala antes da virada (parte calma)
duck = np.ones(N, np.float32)
a, b = int(B(36) * SR), int(B(43.6) * SR)
duck[a:b] = db(-3)
r = int(0.25 * SR); duck[a - r:a] = np.linspace(1, db(-3), r); duck[b:b + r] = np.linspace(db(-3), 1, r)
saida = musica * duck[:, None] + voz
saida = saida / max(1e-6, np.abs(saida).max()) * 0.86   # pico em −1,3 dBFS: a mixagem já fica perto de −14 LUFS
sys.stdout.write(f'pico {np.abs(saida).max():.2f}\n')
import soundfile as sf
sf.write(sys.argv[1] + '.pre.wav', saida, SR, subtype='FLOAT')
# só ganho fixo: o loudnorm de uma passada é dinâmico e achatava tudo (a tela preta ficava tão alta quanto o refrão)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', sys.argv[1] + '.pre.wav', '-ar', str(SR), '-c:a', 'pcm_s16le', sys.argv[1]], check=True)
print('ok', sys.argv[1])
