"""Cama musical original (sem direito de terceiro), discreta: quem manda é o carro. python3 musica.py saida.wav"""
import sys, numpy as np, subprocess
from scipy import signal as sg
SR = 48000; DUR = 35.0; N = int(SR*DUR); t = np.arange(N)/SR; r = np.random.default_rng(2); X = np.zeros((N, 2)); BEAT = .5
hz = lambda m: 440*2**((m-69)/12)
def poe(y, em, g=1, pan=0):
    i = int(em*SR); k = min(len(y), N-i)
    if k > 0: X[i:i+k, 0] += y[:k]*g*np.cos((pan+1)*np.pi/4)*1.41; X[i:i+k, 1] += y[:k]*g*np.sin((pan+1)*np.pi/4)*1.41
def pad(m, dur, corte):
    n = int(dur*SR); tt = np.arange(n)/SR; y = sum(sg.sawtooth(2*np.pi*hz(m)*(1+d)*tt+r.random()*6) for d in (-.0035, -.001, .0022, .004)); y = sg.sosfilt(sg.butter(3, corte, 'lp', fs=SR, output='sos'), y)
    e = np.minimum(1, tt/.9)*np.minimum(1, (dur-tt)/1.2); return y*e/6
def bumbo(): tt = np.arange(int(.42*SR))/SR; return np.sin(2*np.pi*(44*tt+26*.045*(1-np.exp(-tt/.045))))*np.exp(-tt/.13)
def baixo(m): tt = np.arange(int(.24*SR))/SR; y = np.sin(2*np.pi*hz(m)*tt)+.35*np.sin(4*np.pi*hz(m)*tt); return np.tanh(y*1.3)*np.exp(-tt/.11)*np.minimum(1, tt/.004)
def chimbal(): y = r.standard_normal(int(.05*SR)); return sg.sosfilt(sg.butter(2, 7500, 'hp', fs=SR, output='sos'), y)*np.exp(-np.arange(len(y))/SR/.012)
AC = [(4, 41, (53, 60, 63, 68)), (4, 37, (53, 56, 61, 68)), (4, 44, (51, 56, 60, 67)), (4, 39, (51, 58, 63, 67))]    # Fm, Db, Ab, Eb
em = 4.0; i = 0; pad_ = [poe(pad(m, 5, 520), 0, .10, p) for m, p in ((41, 0), (53, -.4), (60, .4))]
while em < 32:
    d, b, ns = AC[i % 4]; f = 700+(1500 if em >= 20 else 300)*min(1, (em-4)/24)
    for k, m in enumerate(ns): poe(pad(m, d+1.2, f), em, .085, (-.6, .5, -.3, .6)[k])
    poe(pad(b-12, d+1, 260), em, .16)
    for q in np.arange(em, min(em+d, 32), .25):
        s = int(round((q-em)/.25))
        if q >= 7 and s % 2 == 0 and not 23.0 <= q < 23.5: poe(baixo(b-12+(12 if s % 8 == 6 else 0)), q, .24)
        if q >= 10 and s % 2 == 0 and s % 4 == 0 and not 23.0 <= q < 23.5: poe(bumbo(), q, .55)
        if q >= 13 and s % 4 == 2: poe(chimbal(), q, .05, .3)
    em += d; i += 1
for m, p in ((29, 0), (41, 0), (53, -.5), (60, .5), (68, -.3), (72, .3)): poe(pad(m, 3.0, 900), 32.0, .13, p)
poe(bumbo(), 32, .7); h = r.standard_normal((int(1.8*SR), 2))*np.exp(-np.arange(int(1.8*SR))/SR/.4)[:, None]; h /= np.sqrt((h**2).sum(0))
W = np.stack([sg.fftconvolve(X[:, c], h[:, c])[:N] for c in (0, 1)], 1); X = X+.22*sg.sosfilt(sg.butter(2, 220, 'hp', fs=SR, output='sos'), W, axis=0); X /= abs(X).max()/.8
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', sys.argv[1]], input=X.astype('f4').tobytes(), check=True)
