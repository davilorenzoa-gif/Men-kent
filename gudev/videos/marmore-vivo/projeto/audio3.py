#!/usr/bin/env python3
"""Som do MÁRMORE VIVO 3.0: música do vídeo de referência do Davi + efeitos REAIS do Mixkit (licença grátis Mixkit).
Sem estalo de pedra rachando, sem cliques de cacos e sem os sons sintetizados do 2.x.
Uso: python3 audio3.py <musica.wav 44.1k estéreo> <pasta com os wav do Mixkit> <saida.wav> [saida_efeitos.wav]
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
sfx(1177, 0.0, .16, 4.0, 42.0, fi=1.5, fo=1.0)
# 1 memória → mergulho no olho
sfx(1481, 1.2, .35, peak=.77, pan=-.2)
sfx(1486, 5.85, .75, a=.2, b=3.0, fo=.6)               # túnel: a câmera entra no olho
# 2 livro (6,6–9,75)
sfx(1492, 6.62, .55, peak=1.09)                         # sai do olho, o livro abre
sfx(1102, 6.75, .6, a=5.6, b=7.3, fi=.08, fo=.2, pan=.15)   # páginas correndo
sfx(1105, 8.35, .8, peak=.34, pan=-.2)                  # a folha vira (corte pro 2º plano)
sfx(1101, 8.5, .35, a=1.5, b=2.6, pan=.2)
sfx(2608, 9.5, .7, peak=.43)                            # mergulho na dobra escura
# 3 presença
sfx(563, 9.75, .55, peak=.19)                           # o estoico sai do escuro
sfx(1464, 14.0, .7, peak=.09, pan=.4)                   # chicote pro cérebro
# 4 inteligência
sfx(1468, 14.2, .45, peak=.32, pan=-.3)
sfx(2350, 15.0, .25)
sfx(2608, 18.45, .7, peak=.43)                          # mergulho nas dobras
# 5 transformação: sai da testa do busto; tensão sem estalos
sfx(1468, 18.7, .5, peak=.32, pan=.2)
sfx(786, 21.0, .7, a=1.6, b=4.1, peak=3.86, fi=.5, fo=.15)   # crescendo que termina na quebra
sfx(1143, 21.0, 1.0, peak=.61)                          # quebra: impacto grave, sem racha
sfx(1481, 22.6, .45, peak=.77, pan=-.5); sfx(1482, 24.4, .45, peak=.92, pan=.5); sfx(1481, 26.0, .35, peak=.77, pan=-.3)
# 6 assinatura
sfx(1468, 27.6, .55, peak=.32)                          # os cacos voltam
sfx(2350, 29.7, .55, peak=.44)                          # vira partícula de ouro
sfx(1492, 31.7, .35, peak=1.09)
sfx(2900, 32.0, .85, a=3.6, peak=4.34, fi=.3, fo=1.2)   # logo
mus = rd(sys.argv[1])[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
t = np.arange(N) / SR
# respiros da música: dentro do cérebro/testa (~18,5–21) e na volta dos cacos (~27,4–28,4)
fc = np.full(N, 18000.0)
fc = np.where((t > 18.5) & (t < 21.0), 18000 - 17000 * np.clip((t - 18.5) / .25, 0, 1) * np.clip((21.0 - t) / .08, 0, 1), fc)
fc = np.where((t > 27.4) & (t < 28.4), 18000 - 16000 * np.clip((t - 27.4) / .2, 0, 1) * np.clip((28.4 - t) / .6, 0, 1), fc)
musf = lpf(mus, fc, 2)
gain = np.ones(N, np.float32); gain *= np.where((t > 18.5) & (t < 21), .7, 1); gain *= 1 - np.clip((t - 37.0) / 1.0, 0, 1)
fxo = fx * (1 - np.clip((t - 37.3) / .7, 0, 1))[:, None]
m_rms = np.sqrt(np.mean(musf ** 2)); f_rms = np.sqrt(np.mean(fxo ** 2)) + 1e-9
fxo = fxo * (m_rms * .5 / f_rms)
mixd = musf * gain[:, None] + fxo
mixd = np.tanh(mixd / np.percentile(np.abs(mixd), 99.95) * .9) * .95
wr(sys.argv[3], mixd)
if len(sys.argv) > 4: wr(sys.argv[4], np.tanh(fxo * .9))
print('ok')
