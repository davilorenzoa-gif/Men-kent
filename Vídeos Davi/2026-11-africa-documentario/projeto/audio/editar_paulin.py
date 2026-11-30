"""Edita o áudio do Paulin (AUD-20261130-WA0004): só tira hesitações e encurta pausas longas. Nenhuma frase muda.
Uso: python3 editar_paulin.py entrada.m4a saida.wav saida_mapa.json
Cortes (tempo do áudio original):
  0–6,95       ruído antes de começar
  54,42–56,30  hesitação depois de "guerra aberta"
  76,45–78,55  começo repetido entre "na economia" e "e na transição energética"
  94,02–96,50  "camponeses solares, não," (autocorreção) → fica "destino de componentes solares"
  114,85–116,90 "Tri-" (começo da palavra antes de "Tribunal Arbitral")
  depois de 137,10 fim da gravação
Pausas com mais de 0,70 s viram 0,45 s.
"""
import sys, json, subprocess
import numpy as np
SR = 48000
src, out, mapa = sys.argv[1:4]
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
# redução de ruído espectral: perfil tirado de 5,6–6,9 s (só ruído, antes de ele começar)
def reduzir_ruido(x, a=5.6, b=6.9, n=2048, hop=512, alfa=1.6, piso=0.14):
    w = np.hanning(n)
    def stft(y): return np.array([np.fft.rfft(y[i:i + n] * w) for i in range(0, len(y) - n, hop)])
    N = np.mean(np.abs(stft(x[int(a * SR):int(b * SR)])) ** 2, axis=0)
    X = stft(x); P = np.abs(X) ** 2
    G = np.maximum(1 - alfa * N / np.maximum(P, 1e-12), piso)
    # suaviza no tempo e na frequência (evita "ruído musical")
    from scipy.ndimage import uniform_filter
    G = uniform_filter(G, size=(5, 3))
    Y = X * G; out = np.zeros(len(x)); norm = np.zeros(len(x))
    for k, i in enumerate(range(0, len(x) - n, hop)):
        out[i:i + n] += np.fft.irfft(Y[k], n) * w; norm[i:i + n] += w ** 2
    return out / np.maximum(norm, 1e-3)
x = reduzir_ruido(x)
KEEP = [(6.95, 54.42), (56.30, 76.45), (78.55, 92.95), (93.80, 94.02), (96.50, 114.85), (116.90, 137.10)]
# pausas longas dentro dos trechos
hop = int(0.02 * SR)
db = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, 'same')[::hop]) + 1e-9)
quiet = db < -33.0
segs = []   # (ini, fim) no original, já sem as pausas longas
for a, b in KEEP:
    i0, i1 = int(a / 0.02), int(b / 0.02); cur = a; k = i0
    while k < i1:
        if quiet[k]:
            j = k
            while j < i1 and quiet[j]: j += 1
            L = (j - k) * 0.02
            if L > 0.70 and k > i0 and j < i1:
                mid0 = k * 0.02 + 0.22; mid1 = j * 0.02 - 0.23
                segs.append((cur, mid0)); cur = mid1
            k = j
        else: k += 1
    segs.append((cur, b))
fd = int(0.012 * SR); parts = []; M = []; t = 0.0
for a, b in segs:
    y = x[int(a * SR):int(b * SR)].copy()
    if len(y) > 2 * fd: y[:fd] *= np.linspace(0, 1, fd); y[-fd:] *= np.linspace(1, 0, fd)
    parts.append(y); M.append([round(a, 3), round(b, 3), round(t, 3)]); t += len(y) / SR
y = np.concatenate(parts)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', out], input=y.astype(np.float32).tobytes(), check=True)
json.dump({'trechos': M, 'duracao': round(t, 3)}, open(mapa, 'w'), indent=1)
print('duração editada', round(t, 2), 's em', len(M), 'trechos')
