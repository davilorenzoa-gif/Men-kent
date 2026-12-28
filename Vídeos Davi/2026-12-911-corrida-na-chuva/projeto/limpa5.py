"""Chegada sem os carros (fundo limpo) no quadro 47."""
import os
AQ = os.path.dirname(os.path.realpath(__file__)); s = open(AQ+'/corrida.py').read(); i = s.index("os.makedirs(OUT"); exec(s[:i]+"for z in (G[0], V[0]):\n    for o in z.children: o.hide_render = True\nfor q in PUF: q[0].hide_render = True\n"+s[i:])
