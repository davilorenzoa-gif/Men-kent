#!/usr/bin/env python3
"""Monta a trilha a partir de um mapa.json (gravações reais em camadas). Uso: mixar.py mapa.json saida.wav
mapa: {"dur": s, "lufs": -14, "pasta": "sons", "camadas": {"motor": {"ganho": 0, "comp": [-20, 3], "abaixa": ["musica", 4]}}, "eventos": [ ... ]}
evento: arq, camada, em (s no vídeo), de (s no arquivo), dur, ganho (dB), fade [entra, sai],
  vel (1 = original; mudar pouco: 0,94 a 1,06), eq {"hp": Hz, "lp": Hz, "sinos": [[Hz, dB, Q]]},
  auto [[t, dB]] volume no tempo, pan [[t, -1..1]], doppler [[t, razão]] (só passagem),
  longe [[t, 0..1]] distância: tira agudo, baixa e molha, reverb 0..1, sala "tunel"|"rua"|"quarto", marca (s do acerto, p/ avaliação)
Sai junto: <saida>_camadas/<camada>.wav (pra avaliar cada uma sozinha)."""
import sys, os, json, subprocess, numpy as np
from scipy import signal as sg
SR = 48000
def le(p, de=0, dur=None):
    c = ['ffmpeg', '-v', 'error', '-ss', str(de)]+(['-t', str(dur)] if dur else [])+['-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    r = subprocess.run(c, capture_output=True); x = np.frombuffer(r.stdout, 'f4').reshape(-1, 2).astype('f8')
    if not len(x): sys.exit('áudio vazio: '+p+' '+r.stderr.decode()[-200:])
    return x
def sino(x, f, g, q):
    A = 10**(g/40); w = 2*np.pi*f/SR; a = np.sin(w)/(2*q)
    return sg.lfilter([1+a*A, -2*np.cos(w), 1-a*A], [1+a/A, -2*np.cos(w), 1-a/A], x, axis=0)
def eq(x, e):
    if e.get('hp'): x = sg.sosfilt(sg.butter(2, e['hp'], 'hp', fs=SR, output='sos'), x, axis=0)
    if e.get('lp'): x = sg.sosfilt(sg.butter(2, e['lp'], 'lp', fs=SR, output='sos'), x, axis=0)
    for s in e.get('sinos', []): x = sino(x, *s)
    return x
def envol(x, ms_a=8, ms_r=140):
    p = np.sqrt(sg.lfilter([1-(k := np.exp(-1/(SR*ms_a/1000)))], [1, -k], (x**2).mean(1)))
    k2 = np.exp(-1/(SR*ms_r/1000)); q = p[::48]; o = np.empty_like(q); v = 0; k2 = k2**48
    for i, a in enumerate(q): v = a if a > v else a+(v-a)*k2; o[i] = v
    return np.interp(np.arange(len(p)), np.arange(len(q))*48, o)
def comp(x, thr, ratio):
    d = 20*np.log10(envol(x)+1e-7); return x*(10**(-np.maximum(0, d-thr)*(1-1/ratio)/20))[:, None]
def curva(pts, n, off): t = np.arange(n)/SR+off; p = np.array(pts, float); return np.interp(t, p[:, 0], p[:, 1])
SALA = dict(tunel=(2.1, 5200, .018), rua=(.7, 6500, .012), quarto=(.25, 8000, .004))
def reverb(x, sala, semente=7):
    t60, lp, pre = SALA[sala]; n = int(SR*t60); r = np.random.default_rng(semente); t = np.arange(n)/SR
    h = r.standard_normal((n, 2))*10**(-3*t/t60)[:, None]
    h = sg.sosfilt(sg.butter(1, lp, 'lp', fs=SR, output='sos'), h, axis=0)          # parede come agudo
    grave = sg.sosfilt(sg.butter(1, 180, 'hp', fs=SR, output='sos'), h, axis=0); h = grave/np.sqrt((grave**2).sum(0))
    for k, d in enumerate((.011, .019, .027, .041)): h[int(d*SR), k % 2] += .35*.75**k                       # primeiras reflexões
    y = np.stack([sg.fftconvolve(x[:, c], h[:, c]) for c in (0, 1)], 1); return np.pad(y, ((int(pre*SR), 0), (0, 0)))
def toca(e, pasta):
    vel = e.get('vel', 1); d = e['dur']; x = le(os.path.join(pasta, e['arq']), e.get('de', 0), d*vel*1.15+.1)
    n = int(d*SR); raz = curva(e['doppler'], n, e['em']) if e.get('doppler') else np.ones(n)
    pos = np.cumsum(raz*vel); 
    if pos[-1] > len(x)-2: n = int(np.searchsorted(pos, len(x)-2)); pos = pos[:n]
    x = np.stack([np.interp(pos, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    x = eq(x, e.get('eq', {})); 
    if e.get('comp'): x = comp(x, *e['comp'])
    g = np.full(n, 10**(e.get('ganho', 0)/20))
    if e.get('auto'): g *= 10**(curva(e['auto'], n, e['em'])/20)
    fi, fo = [max(int(v*SR), 48) for v in e.get('fade', [.01, .05])]; fi, fo = min(fi, n//2), min(fo, n//2)
    g[:fi] *= np.sin(np.linspace(0, np.pi/2, fi)); g[-fo:] *= np.cos(np.linspace(0, np.pi/2, fo))
    x = x*g[:, None]; molha = np.full(n, e.get('reverb', 0.))
    if e.get('longe'):
        L = curva(e['longe'], n, e['em'])[:, None]; esc = sg.sosfilt(sg.butter(1, 1400, 'lp', fs=SR, output='sos'), x, axis=0)
        x = (x*(1-L)+esc*L)*10**(-9*L/20); molha = np.clip(molha+.5*L[:, 0], 0, 1)
    if e.get('pan'):
        p = curva(e['pan'], n, e['em']); m = x.mean(1); a = (p+1)*np.pi/4; w = .35
        x = np.stack([m*np.cos(a), m*np.sin(a)], 1)*np.sqrt(2)*(1-w)+x*w
    y = np.zeros((n+int(SR*2.2), 2)); y[:n] += x
    if molha.max() > 0: r = reverb(x*molha[:, None], e.get('sala', 'tunel')); k = min(len(r), len(y)); y[:k] += r[:k]*.8
    return y
def lufs(p):
    o = subprocess.run(['ffmpeg', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr.split('Summary:')[-1]
    g = lambda k: float(o.split(k)[1].split()[0]); return g('I:'), g('LRA:'), g('Peak:')
def salva(p, x): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', p], input=x.astype('f4').tobytes(), check=True)
def limita(x, teto=-1.5):
    c = 10**(teto/20); p = np.abs(sg.resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1); g = np.minimum(1, c/np.maximum(p, 1e-9))
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    return x*uniform_filter1d(minimum_filter1d(g, 481), 241)[:, None]
def main(mapa, saida):
    M = json.load(open(mapa)); base = os.path.join(os.path.dirname(os.path.abspath(mapa)), M.get('pasta', '')); N = int(M['dur']*SR); C = {}
    for e in M['eventos']:
        y = toca(e, base); i = int(e['em']*SR); c = C.setdefault(e['camada'], np.zeros((N, 2))); k = min(len(y), N-i); c[i:i+k] += y[:k]
    for n, c in C.items():
        o = M.get('camadas', {}).get(n, {}); c = eq(c, o.get('eq', {})); c = comp(c, *o['comp']) if o.get('comp') else c; C[n] = c*10**(o.get('ganho', 0)/20)
    for n, o in M.get('camadas', {}).items():                                       # uma camada abre espaço pra outra
        if o.get('abaixa') and n in C and o['abaixa'][0] in C:
            v = envol(C[n], 20, 350); C[o['abaixa'][0]] *= (10**(-o['abaixa'][1]*np.clip(v/(np.percentile(v, 95)+1e-9), 0, 1)/20))[:, None]
    mix = sum(C.values()); fo = int(M.get('fade_fim', .6)*SR); mix[-fo:] *= np.cos(np.linspace(0, np.pi/2, fo))[:, None]
    g = 0
    for _ in range(4): salva(saida, limita(mix*10**(g/20))); a = lufs(saida); g += M.get('lufs', -14)-a[0]
    salva(saida, limita(mix*10**(g/20))); a = lufs(saida); D = os.path.splitext(saida)[0]+'_camadas'; os.makedirs(D, exist_ok=True)
    for n, c in C.items(): salva(f'{D}/{n}.wav', c*10**(g/20))
    print(f'{saida}: {a[0]} LUFS, pico {a[2]} dBTP, camadas {list(C)}')
if __name__ == '__main__': main(*sys.argv[1:3])
