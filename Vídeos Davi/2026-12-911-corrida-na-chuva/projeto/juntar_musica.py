"""juntar_musica.py sfx.wav musica.wav saida.wav   Música na frente, corrida audível por baixo; a música cede nas puxadas e na passagem (15,16 s)."""
import sys, os, numpy as np
sys.path.insert(0, os.environ.get('SKILL_SOM', '/home/user/Men-kent/.claude/skills/real-world-sound-design/scripts')); import mixar as mx
x = mx.le(sys.argv[1]); m = mx.le(sys.argv[2])[:len(x)]; n = len(x); SR = mx.SR; t = np.arange(n)/SR; g = lambda y: np.sqrt((y**2).mean())
m = m/g(m); x = x/g(x)*10**(-3.2/20); m = mx.sino(m, 700, -2.5, .7)                       # abre um lugar no médio pro ronco
v = mx.envol(x, 30, 260); v = np.clip(v/np.percentile(v, 95), 0, 1.1); duc = 10**(-3.2*v**1.5/20); duc *= 10**(-3.5*np.exp(-((t-15.2)/.45)**2)/20)
fim = np.clip((18.25-t)/.9, 0, 1)**.7; mus = m*(duc*fim)[:, None]; y = (mus+x*np.clip((18.25-t)/.5, 0, 1)[:, None]); G = 0
for _ in range(4): mx.salva(sys.argv[3], mx.limita(y*.1*10**(G/20))); a = mx.lufs(sys.argv[3]); G += -12.5-a[0]
print(a); r = lambda z: 20*np.log10(z)
for i, (p, q) in enumerate(((0, 3.37), (3.37, 7.25), (7.25, 10.42), (10.42, 13.58), (13.58, 15), (15, 15.6), (15.75, 18))): s = slice(int(p*SR), int(q*SR)); print(p, 'corrida menos música: %.1f dB | acima de 300 Hz: %.1f dB' % (r(g(x[s])/g(mus[s])), r(g(mx.eq(x[s], dict(hp=300)))/g(mx.eq(mus[s], dict(hp=300))))))
