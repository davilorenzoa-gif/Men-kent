#!/usr/bin/env python3
"""Segundo ouvido: o AST (MIT, treinado no AudioSet, 527 sons) diz o que está ouvindo em cada trecho.
ouvido.py arquivo.wav [ini-fim ...]   Modelo (90 MB) baixado na 1ª vez pra ~/.cache/ouvido (fora do repo)."""
import os, sys, json, subprocess, urllib.request, numpy as np
D = os.path.expanduser('~/.cache/ouvido'); U = 'https://huggingface.co/Xenova/ast-finetuned-audioset-10-10-0.4593/resolve/main/'
RUIM = ('Video game', 'Synthe', 'Sound effect', 'Electronic', 'Beep', 'Buzz', 'Static', 'White noise', 'Pink noise', 'Cartoon', 'Whoosh')
INTRUSO = ('Bird', 'Speech', 'Chirp', 'Dog', 'Conversation', 'Crow')          # vida que não aparece na imagem
def modelo():
    import onnxruntime as ort; os.makedirs(D, exist_ok=True)
    for f in ('onnx/model_quantized.onnx', 'config.json'):
        p = os.path.join(D, os.path.basename(f))
        if not os.path.exists(p): urllib.request.urlretrieve(U+f, p+'.x'); os.rename(p+'.x', p)
    o = ort.SessionOptions(); o.intra_op_num_threads = 2
    return ort.InferenceSession(D+'/model_quantized.onnx', o), json.load(open(D+'/config.json'))['id2label']
def fbank(x):
    n = 1+(len(x)-400)//160; Q = np.stack([x[i*160:i*160+400] for i in range(n)]); Q = Q-Q.mean(1, keepdims=True)
    Q = np.concatenate([Q[:, :1]*(1-.97), Q[:, 1:]-.97*Q[:, :-1]], 1)*np.hanning(400); P = np.abs(np.fft.rfft(Q, 512))**2
    m = lambda f: 1127*np.log(1+f/700); e = np.linspace(m(20), m(8000), 130); b = m(np.arange(257)*16000/512)
    F = np.maximum(0, np.minimum((b[None]-e[:-2, None])/(e[1:-1]-e[:-2])[:, None], (e[2:, None]-b[None])/(e[2:]-e[1:-1])[:, None]))
    y = np.log(np.maximum(P@F.T, 1.19e-7)); y = np.pad(y, ((0, max(0, 1024-n)), (0, 0)))[:1024]; return ((y+4.2677393)/(4.5689974*2)).astype('f4')[None]
def ouve(M, x, n=6):
    s, L = M; z = s.run(None, {s.get_inputs()[0].name: fbank(x)})[0][0]; p = 1/(1+np.exp(-z)); return [(L[str(i)], float(p[i])) for i in np.argsort(-p)[:n]]
def le(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4')
if __name__ == '__main__':
    M = modelo(); x = le(sys.argv[1]); T = [tuple(map(float, a.split('-'))) for a in sys.argv[2:]] or [(i, min(i+5, len(x)/16000)) for i in np.arange(0, max(.1, len(x)/16000-1.5), 5)]
    for a, b in T: print(f'{a:6.1f}-{b:<6.1f}', ' · '.join(f'{k} {v:.0%}' for k, v in ouve(M, x[int(a*16000):int(b*16000)])))
