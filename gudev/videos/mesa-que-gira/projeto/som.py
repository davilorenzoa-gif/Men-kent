# Som todo sintetizado (sem direito de terceiros): mesa rolando na velocidade real do giro, louça, toque, papel e sala.
import sys, json, numpy as np, wave
L = json.load(open(sys.argv[1])); SR = 44100; D = len(L) / 30; n = int(D * SR); r = np.random.default_rng(3); o = np.zeros(n); tt = np.arange(n) / SR
def filtra(x, a, b):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X * np.exp(-(f / b) ** 4) * (1 - np.exp(-(f / a) ** 4)), len(x))
v = np.abs([l[1] for l in L]); v[v > 60] = 0; v[:12] = 0; v = np.convolve(v, np.ones(3) / 3, 'same'); env = np.interp(tt, np.arange(len(v)) / 30, np.minimum(1, v / 9))
o += filtra(r.normal(0, 1, n), 70, 420) * env * .55 + filtra(r.normal(0, 1, n), 900, 2600) * env ** 1.5 * .06
o += filtra(r.normal(0, 1, n), 120, 900) * .012                                        # ar da sala
def põe(t, x, g):
    i = int(t * SR); m = min(len(x), n - i)
    if m > 0: o[i:i + m] += x[:m] * g
def louca(f, d=.35):
    t = np.arange(int(d * SR)) / SR; return sum(np.sin(6.283 * f * k * t + k) * np.exp(-t * q) * a for k, q, a in ((1, 14, 1), (2.76, 24, .55), (5.4, 40, .3))) * np.minimum(1, t * 900)
def toque(): t = np.arange(2600) / SR; return np.sin(6.283 * 190 * t * (1 - t * 3)) * np.exp(-t * 90) + r.normal(0, 1, 2600) * np.exp(-t * 420) * .5
for i in range(1, len(L)):
    t, _, at, c, ap = L[i]; a0, c0, p0 = L[i - 1][2:5]
    if at != a0 and t > 2.6: põe(t, louca(1500 + 170 * at, .22), .035)
    if ap and not p0: põe(t, toque(), .16)
    if c > c0: põe(t + .5, louca(2100, .6), .13); põe(t + .53, louca(2750, .5), .08)
for t in (.45, 1.2, 1.8): x = filtra(r.normal(0, 1, 9000), 1500, 7000) * np.hanning(9000); põe(t, x, .05)   # papel
x = filtra(r.normal(0, 1, 26000), 300, 5000) * np.hanning(26000); põe(2.42, x, .3)
o = np.tanh(o * 1.5); o /= np.abs(o).max() / .8; f = int(.25 * SR); o[-f:] *= np.linspace(1, 0, f)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((o * 32767).astype('<i2').tobytes())
