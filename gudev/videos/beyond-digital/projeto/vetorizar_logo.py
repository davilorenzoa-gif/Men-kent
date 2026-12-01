# Vetoriza o logo original (PNG RGBA) em 3 partes: Gu (branco), Dev (laranja), _ (laranja).
# Saída: assets/logo-paths.json com os contornos (curvas de Bézier do potrace) em coordenadas do PNG.
import sys, json, numpy as np
from PIL import Image
import potrace
src = sys.argv[1]
im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float32)
r,g,b,a = [im[...,i] for i in range(4)]
H,W = a.shape
on = a > 110
white = on & (r > 170) & (g > 170) & (b > 170)
orange = on & ~white & (r > g + 30)
def parts(mask):
    return mask
# separa "Dev" do "_" pela posição: o "_" é a barra baixa à direita
ys, xs = np.nonzero(orange)
bar = np.zeros_like(orange)
# a barra: linhas abaixo de y>=0.78H e x>=0.86W
bar[int(0.78*H):, int(0.86*W):] = True
underscore = orange & bar
dev = orange & ~bar
from PIL import ImageFilter
S = 3  # amplia 3x e suaviza antes de traçar: some o serrilhado do jpeg
BLUR = float(sys.argv[3]) if len(sys.argv) > 3 else 4.0
def suave(m):
    im = Image.fromarray((m*255).astype(np.uint8)).resize((W*S, H*S), Image.BICUBIC).filter(ImageFilter.GaussianBlur(S*BLUR))
    return np.asarray(im) > 127
out = {'w': W, 'h': H, 'parts': {}}
for name, m in [('gu', white), ('dev', dev), ('us', underscore)]:
    # limpa ruído (artefato de jpeg dentro do D)
    m = suave(m)
    bm = potrace.Bitmap(~m)  # potracer: valor baixo = preenchido
    path = bm.trace(turdsize=60*S*S, turnpolicy=potrace.POTRACE_TURNPOLICY_MINORITY, alphamax=1.25, opticurve=True, opttolerance=1.2)
    curves = []
    for c in path:
        seg = []
        st = c.start_point
        seg.append(['M', st.x/S, st.y/S])
        for s in c.segments:
            if s.is_corner:
                seg.append(['L', s.c.x/S, s.c.y/S]); seg.append(['L', s.end_point.x/S, s.end_point.y/S])
            else:
                seg.append(['C', s.c1.x/S, s.c1.y/S, s.c2.x/S, s.c2.y/S, s.end_point.x/S, s.end_point.y/S])
        curves.append(seg)
    out['parts'][name] = curves
    print(name, 'curvas', len(curves), 'pixels', int(m.sum()))
json.dump(out, open(sys.argv[2], 'w'))
# SVG de conferência
svg = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" style="background:#050505">']
col = {'gu': '#f2f0ec', 'dev': '#F0612D', 'us': '#F0612D'}
for name, curves in out['parts'].items():
    d = ''
    for seg in curves:
        for s in seg:
            d += s[0] + ' ' + ' '.join(f'{v:.2f}' for v in s[1:]) + ' '
        d += 'Z '
    svg.append(f'<path fill-rule="evenodd" fill="{col[name]}" d="{d}"/>')
svg.append('</svg>')
open(sys.argv[2].replace('.json', '.svg'), 'w').write('\n'.join(svg))
