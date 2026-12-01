#!/usr/bin/env python3
"""Retemporiza os quadros já renderizados da 3.0 (60 q/s, 0–34 s) pra grade da música de referência (136 bpm).
Pontos (tempo do filme → tempo da música): cada virada cai num tempo forte; as velocidades ficam entre ~0,8× e 1,45×.
Uso: python3 retemporizar.py   → lista.txt (concat do ffmpeg, 2 quadros por quadro de saída → tmix = desfoque de movimento)"""
import numpy as np
D0, BR = .69, 4 * 60 / 136
def Dk(k): return D0 + k * BR
PONTOS = [(0, 0), (1.0, D0), (4.0, Dk(2)), (8.0, Dk(4)), (12.0, Dk(6)), (16.0, Dk(8)), (19.95, Dk(10)), (26.0, Dk(13)), (30.9, Dk(16)), (31.95, 30.03), (34.0, 32.6)]
DUR_S = 32.6
F, S = zip(*PONTOS)
def f2s(t): return float(np.interp(t, F, S))
def s2f(t): return float(np.interp(t, S, F))
if __name__ == '__main__':
    with open('lista.txt', 'w') as o:
        for n in range(int(DUR_S * 30)):
            for h in (0, .5):                       # dois instantes por quadro de saída (meio quadro de obturador)
                f = s2f((n + h) / 30); i = min(2039, int(round(f * 60)))
                o.write(f"file 'fr1080x1920/{i:05d}.jpg'\nduration {1/60:.6f}\n")
    print('lista.txt', int(DUR_S * 30), 'quadros; pontos:', [(a, round(b, 3)) for a, b in PONTOS])
