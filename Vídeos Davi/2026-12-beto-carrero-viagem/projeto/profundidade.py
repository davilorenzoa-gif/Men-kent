#!/usr/bin/env python3
"""Mapa de profundidade das fotos (Depth Anything V2 small em ONNX, entrada fixa 518x518).
Uso: python3 profundidade.py <foto.jpg> [...]   -> grava <foto>.depth.png ao lado (claro = perto)."""
import sys, os
import cv2
import numpy as np
import onnxruntime as ort

BASE = os.environ.get('BETO', os.path.expanduser('~/beto-trabalho'))
ses = ort.InferenceSession(f'{BASE}/models/depth_vits.onnx', providers=['CPUExecutionProvider'])
nome_in = ses.get_inputs()[0].name
media, desvio = np.array([0.485, 0.456, 0.406], np.float32), np.array([0.229, 0.224, 0.225], np.float32)
for p in sys.argv[1:]:
    im = cv2.cvtColor(cv2.imread(p), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
    h, w = im.shape[:2]
    x = (cv2.resize(im, (518, 518), interpolation=cv2.INTER_CUBIC) - media) / desvio
    d = ses.run(None, {nome_in: x.transpose(2, 0, 1)[None]})[0][0]
    d = cv2.resize(d, (w, h), interpolation=cv2.INTER_CUBIC)
    d = (d - d.min()) / (d.max() - d.min() + 1e-6)
    cv2.imwrite(os.path.splitext(p)[0] + '.depth.png', (d * 255 + 0.5).astype(np.uint8))
    print('ok', os.path.basename(p), flush=True)
