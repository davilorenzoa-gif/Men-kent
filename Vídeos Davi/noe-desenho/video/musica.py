"""Musiquinha infantil original pro vídeo da Arca de Noé (sintetizada, sem sample de ninguém).

120 bpm, 4/4: cada clipe de 8 s = 4 compassos. Seções seguem as cenas:
 0-8   vlog 1      : ukulele leve + chocalho (fala do Noé por cima)
 8-16  constrói    : banda toda, melodia A
 16-24 animais     : melodia B saltitante + "boops"
 24-32 dilúvio     : menor, sem bateria, pad + pulso grave
 32-40 pomba       : xilofone suave em arpejo, volta ao maior
 40-48 arco-íris   : banda toda, melodia A uma oitava acima
 48-56 vlog 2      : ukulele leve (fala por cima)
 56-59.5 fim       : acorde final + brilho subindo
Uso: python3 musica.py saida.wav
"""
import sys, wave
import numpy as np

SR = 44100
BPM = 120
BEAT = 60 / BPM
DUR = 59.5
N = int(DUR * SR)
rng = np.random.default_rng(7)


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env_exp(n, tau):
    t = np.arange(n) / SR
    return np.exp(-t / tau)


def add(buf, start_s, sig, gain=1.0):
    i = int(start_s * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def uke(m, dur=1.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    s = np.zeros(n)
    for k in range(1, 9):
        if f * k > 9000:
            break
        s += (1 / k ** 1.1) * np.sin(2 * np.pi * f * k * t + rng.random()) * np.exp(-t * (2.5 + 1.8 * k))
    att = np.minimum(1, t / 0.004)
    return s * att * 0.5


def glock(m, dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2)
         + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)
         + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12))
    click = rng.standard_normal(n) * np.exp(-t * 300) * 0.05
    return (s + click) * np.minimum(1, t / 0.002) * 0.45


def bass(m, dur=0.9):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    return s * np.exp(-t * 3) * np.minimum(1, t / 0.006) * 0.55


def boop(m):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    f = hz(m) * (1 + 0.6 * np.exp(-t * 30))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 14) * 0.35


def shaker():
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    s = np.diff(rng.standard_normal(n + 1))
    return s * np.exp(-t * 60) * np.minimum(1, t / 0.01) * 0.05


def kick():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.6


def clap():
    n = int(0.18 * SR)
    t = np.arange(n) / SR
    s = np.diff(rng.standard_normal(n + 1))
    e = np.exp(-t * 28) + 0.6 * np.exp(-np.maximum(0, t - 0.012) * 40) * (t > 0.012)
    return s * e * 0.12


def pad(ms, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.zeros(n)
    for m in ms:
        for det in (-0.08, 0.08):
            f = hz(m + det)
            for k in range(1, 6):
                s += np.sin(2 * np.pi * f * k * t) / k ** 1.6
    a = np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.6)
    return s * a * 0.06


CH = {  # acordes (notas do ukulele, baixo)
    'C': ([60, 64, 67, 72], 48), 'F': ([60, 65, 69, 72], 41), 'G': ([59, 62, 67, 71], 43),
    'Am': ([60, 64, 69, 72], 45), 'Dm': ([62, 65, 69, 74], 38), 'E': ([59, 64, 68, 71], 40),
    'Em': ([59, 64, 67, 71], 40),
}
STRUM = [(0, 'd', 1.0), (1, 'd', 0.8), (1.5, 'u', 0.6), (2.5, 'u', 0.6), (3, 'd', 0.8), (3.5, 'u', 0.6)]

MEL_A = [[(64, 1), (67, 1), (72, 1), (67, 1)],
         [(69, 1), (72, 1), (69, .5), (67, .5), (65, 1)],
         [(67, 1), (71, 1), (74, 1), (71, .5), (67, .5)],
         [(72, 1.5), (67, .5), (64, 1), (None, 1)]]
MEL_B = [[(72, .5), (72, .5), (76, .5), (72, .5), (67, 1), (67, 1)],
         [(69, .5), (69, .5), (72, .5), (69, .5), (64, 2)],
         [(65, .5), (69, .5), (72, 1), (74, .5), (72, .5), (69, 1)],
         [(71, 1), (74, 1), (79, 1.5), (None, .5)]]


def bar_t(sec_start, bar):
    return sec_start + bar * 4 * BEAT


def strum_bar(buf, t0, ch, gain=1.0, light=False):
    notes, _ = CH[ch]
    pat = STRUM[:1] + STRUM[3:4] if light else STRUM
    for beat, d, g in pat:
        order = notes if d == 'd' else notes[::-1]
        for i, m in enumerate(order):
            add(buf, t0 + beat * BEAT + i * 0.012, uke(m), g * gain * 0.55)


def bass_bar(buf, t0, ch, gain=1.0):
    b = CH[ch][1]
    add(buf, t0, bass(b), gain)
    add(buf, t0 + 2 * BEAT, bass(b + 7 if ch not in ('E',) else b + 7), gain * 0.8)


def drums_bar(buf, t0, gain=1.0, kicks=True):
    for e in range(8):
        add(buf, t0 + e * BEAT / 2, shaker(), gain * (1.0 if e % 2 else 0.6))
    if kicks:
        add(buf, t0, kick(), gain)
        add(buf, t0 + 2 * BEAT, kick(), gain * 0.8)
        add(buf, t0 + BEAT, clap(), gain)
        add(buf, t0 + 3 * BEAT, clap(), gain)


def melody(buf, t0, mel, shift=0, gain=1.0, dbl=False):
    for b, bar in enumerate(mel):
        t = bar_t(t0, b)
        for m, d in bar:
            if m is not None:
                add(buf, t, glock(m + shift), gain)
                if dbl:
                    add(buf, t, glock(m + shift - 12), gain * 0.45)
            t += d * BEAT


def render():
    L = np.zeros(N)
    prog = ['C', 'F', 'G', 'C']

    # 0-8 vlog 1: leve
    for b, ch in enumerate(prog):
        t = bar_t(0, b)
        strum_bar(L, t, ch, 0.55, light=True)
        for e in range(8):
            add(L, t + e * BEAT / 2, shaker(), 0.5)
    # 8-16 constrói
    for b, ch in enumerate(prog):
        t = bar_t(8, b)
        strum_bar(L, t, ch); bass_bar(L, t, ch); drums_bar(L, t)
    melody(L, 8, MEL_A)
    # 16-24 animais
    progB = ['C', 'Am', 'F', 'G']
    for b, ch in enumerate(progB):
        t = bar_t(16, b)
        strum_bar(L, t, ch); bass_bar(L, t, ch); drums_bar(L, t)
        add(L, t + 1.5 * BEAT, boop(79), 0.8); add(L, t + 3.5 * BEAT, boop(84), 0.6)
    melody(L, 16, MEL_B)
    # 24-32 dilúvio: menor, sem bateria
    progD = [(['Am'], 57), (['F'], 53), (['Dm'], 50), (['E'], 52)]
    for b, (chs, root) in enumerate(progD):
        t = bar_t(24, b)
        notes = CH[chs[0]][0]
        add(L, t, pad([n - 12 for n in notes], 4 * BEAT + 0.6), 1.0)
        for e in range(8):  # pulso grave
            add(L, t + e * BEAT / 2, bass(CH[chs[0]][1] - 12 if CH[chs[0]][1] > 40 else CH[chs[0]][1], 0.4), 0.35)
        add(L, t, glock(root + 12, 2.0), 0.35)
        add(L, t + 2 * BEAT, glock(root + 15 if chs[0] in ('Am', 'Dm') else root + 16, 2.0), 0.25)
    # 32-40 pomba: arpejos suaves
    progP = ['F', 'G', 'Em', 'Am']
    progP = ['F', 'G', 'C', 'C']
    for b, ch in enumerate(progP):
        t = bar_t(32, b)
        notes = CH[ch][0]
        arp = notes + [notes[1] + 12, notes[2] + 12, notes[3] + 12, notes[2] + 12]
        for i, m in enumerate(arp):
            add(L, t + i * BEAT / 2, glock(m + 12, 1.4), 0.5)
        add(L, t, pad(notes, 4 * BEAT + 0.4), 0.8)
        add(L, t, bass(CH[ch][1], 1.8), 0.6)
    # 40-48 arco-íris: tudo, oitava acima
    for b, ch in enumerate(prog):
        t = bar_t(40, b)
        strum_bar(L, t, ch, 1.1); bass_bar(L, t, ch, 1.1); drums_bar(L, t, 1.1)
    melody(L, 40, MEL_A, shift=12, gain=0.9, dbl=True)
    # 48-56 vlog 2: leve
    for b, ch in enumerate(prog):
        t = bar_t(48, b)
        strum_bar(L, t, ch, 0.55, light=True)
        for e in range(8):
            add(L, t + e * BEAT / 2, shaker(), 0.5)
        add(L, t, bass(CH[ch][1], 1.5), 0.4)
    # 56 fim: acorde + brilho
    for i, m in enumerate([60, 64, 67, 72]):
        add(L, 56 + i * 0.03, uke(m, 3.0), 0.9)
    add(L, 56, bass(36, 3.0), 0.9)
    add(L, 56, kick(), 0.8)
    for i, m in enumerate([72, 76, 79, 84, 88, 91, 96]):
        add(L, 56.2 + i * 0.09, glock(m, 2.2), 0.45)

    # reverb simples (IR de ruído com decaimento), por FFT
    ir_n = int(1.4 * SR)
    t = np.arange(ir_n) / SR
    irL = rng.standard_normal(ir_n) * np.exp(-t * 4.5) * 0.06
    irR = rng.standard_normal(ir_n) * np.exp(-t * 4.5) * 0.06
    nfft = 1 << int(np.ceil(np.log2(N + ir_n)))
    F = np.fft.rfft(L, nfft)
    wl = np.fft.irfft(F * np.fft.rfft(irL, nfft), nfft)[:N]
    wr = np.fft.irfft(F * np.fft.rfft(irR, nfft), nfft)[:N]
    out = np.stack([L + wl, L * 0.97 + wr], 1)
    # leve abertura estéreo
    d = int(0.011 * SR)
    out[d:, 1] = 0.85 * out[d:, 1] + 0.15 * L[:-d]
    out /= np.max(np.abs(out)) + 1e-9
    out = np.tanh(out * 1.6) / np.tanh(1.6) * 0.89
    fade = int(0.8 * SR)
    out[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return out


if __name__ == '__main__':
    o = render()
    w = wave.open(sys.argv[1], 'wb')
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((o * 32767).astype(np.int16).tobytes())
    w.close()
    print('ok', sys.argv[1])
