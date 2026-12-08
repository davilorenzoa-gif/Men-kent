#!/usr/bin/env python3
"""v3: abertura mais curta sem refazer a animação. A abertura (intro/index.html) foi feita com a música entrando em 3,0 s;
aqui cada quadro novo aponta para um tempo da abertura antiga (curva suave e crescente), e a parte da janela fica igual.
Uso: python3 abertura_curta.py lista.json   e depois   node intro/render.js <BASE>/intro/quadros3 json:lista.json"""
import sys, json
import numpy as np
from scipy.interpolate import CubicHermiteSpline
sys.argv, saida = sys.argv[:1], sys.argv[1]
import filme as F

Bv = lambda k: 3.0 + F.OFF + F.BEAT * k                 # batidas da abertura antiga
nos_novo = [0.0, F.B(14), F.B(18)]
nos_velho = [2.35, Bv(12), Bv(18)]                      # entra no fim do preto; o pin cai na batida 14
g0 = CubicHermiteSpline(nos_novo, nos_velho, [2.2, 1.85, 1.0])
g = lambda t: g0(t) if t <= F.B(18) else Bv(18) + (t - F.B(18))   # a janela fica igual (1x, mesmas batidas)
lista = [[f'{n:05d}', float(g(min(n / F.FPS, F.B(22))))] for n in range(F.N_INTRO)]
v = np.diff([x[1] for x in lista]) * F.FPS
assert (v >= 0).all()
json.dump(lista, open(saida, 'w'))
print(len(lista), 'quadros; velocidade', [round(float(x), 2) for x in v[::25]])
