#!/usr/bin/env python3
"""Prepara as estátuas: recorte (BiRefNet + chroma no fundo verde, com despill), tom de mármore e profundidade (Depth Anything V2).
Uso: python3 prep.py <pasta_up> <pasta_models> <pasta_saida>"""
import sys, os, numpy as np, cv2, onnxruntime as ort
UP, MOD, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
bir = ort.InferenceSession(f'{MOD}/birefnet.onnx', providers=['CPUExecutionProvider'])
dep = ort.InferenceSession(f'{MOD}/depth.onnx', providers=['CPUExecutionProvider'])
MEAN, STD = np.array([0.485, 0.456, 0.406], np.float32), np.array([0.229, 0.224, 0.225], np.float32)
# nome: (fundo, altura final)
ITENS = {'leitor': ('preto', 2200), 'roxo': ('cinza', 2400), 'pin1': ('cena', 2400), 'pin2': ('verde', 2200),
         'pin3': ('preto', 2400), 'pin4': ('verde', 2200), 'pin5': ('verde', 1800)}

def net(sess, im, size, name):
    x = (cv2.resize(im, size, interpolation=cv2.INTER_AREA) - MEAN) / STD
    return sess.run(None, {name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0]

for n, (fundo, H) in ITENS.items():
    bgr = cv2.imread(f'{UP}/{n}.jpg'); h, w = bgr.shape[:2]; s = H / h
    bgr = cv2.resize(bgr, (round(w * s), H), interpolation=cv2.INTER_AREA); h, w = bgr.shape[:2]
    im = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    a = np.ones((h, w), np.float32)
    if fundo != 'cena':
        m = net(bir, im, (1024, 1024), 'input_image')[0]
        m = 1 / (1 + np.exp(-m)) if m.min() < 0 else m
        a = cv2.resize(m, (w, h), interpolation=cv2.INTER_CUBIC).clip(0, 1)
        if fundo == 'verde':
            r, g, b = im[..., 0], im[..., 1], im[..., 2]
            k = 1 - np.clip((g - np.maximum(r, b) - 0.05) * 6, 0, 1)
            a = np.minimum(a, k) if n != 'pin2' else np.minimum(np.maximum(a, k * (a > .02)), k)
            im[..., 1] = np.minimum(g, np.maximum(r, b) * 1.02)  # despill
        a = cv2.GaussianBlur(a, (0, 0), 1.0)
        a = np.clip((a - 0.08) / 0.84, 0, 1)
    # profundidade (claro = perto)
    d = net(dep, im, (518, 518), 'pixel_values')
    d = cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC); d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    d = cv2.GaussianBlur(d, (0, 0), 3)
    rgba = np.dstack([im, a])
    cv2.imwrite(f'{OUT}/{n}.png', cv2.cvtColor((rgba * 255 + .5).astype(np.uint8), cv2.COLOR_RGBA2BGRA))
    cv2.imwrite(f'{OUT}/{n}.depth.png', (d * 255 + .5).astype(np.uint8))
    print('ok', n, w, h, flush=True)
