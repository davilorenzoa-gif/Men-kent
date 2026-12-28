"""Túnel com cor já calculada (emissão) + asfalto molhado que só reflete."""
import bpy, math, numpy as np, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from luz import *
R = 150.0
class N:
    def __init__(s, nome):
        s.m = bpy.data.materials.new(nome); s.m.use_nodes = True; s.t = s.m.node_tree; s.t.nodes.clear(); s.m.cycles.emission_sampling = 'NONE'
    def n(s, tipo, **k):
        q = s.t.nodes.new(tipo)
        for a, b in k.items(): setattr(q, a, b)
        return q
    def liga(s, a, b):
        if hasattr(a, 'links'): s.t.links.new(a, b)
        else: b.default_value = a
    def M(s, op, a, b=0., c=0.):
        q = s.n('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b, c)): s.liga(v, q.inputs[i])
        return q.outputs[0]
    def V(s, a, k):                      # escala um vetor uv
        q = s.n('ShaderNodeCombineXYZ'); s.liga(s.M('MULTIPLY', a[0], k[0]), q.inputs[0]); s.liga(s.M('MULTIPLY', a[1], k[1]), q.inputs[1]); return q.outputs[0]
    def ruido(s, v, lo, hi, a=.35, b=.65, det=5, rug=.6):
        q = s.n('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 1; q.inputs['Detail'].default_value = det; q.inputs['Roughness'].default_value = rug; s.liga(v, q.inputs['Vector']); return s.mapa(q.outputs[0], a, b, lo, hi)
    def mapa(s, x, a, b, lo, hi):
        r = s.n('ShaderNodeMapRange'); [s.liga(v, r.inputs[i]) for i, v in enumerate((x, a, b, lo, hi))]; return r.outputs[0]
    def mix(s, f, a, b, modo='MIX'):
        q = s.n('ShaderNodeMix', data_type='RGBA', blend_type=modo); s.liga(f, q.inputs[0])
        for v, i in ((a, 6), (b, 7)): s.liga((*v, 1) if isinstance(v, tuple) else v, q.inputs[i])
        return q.outputs[2]
    def st(s):                           # metros ao longo e metros no perfil
        u = s.n('ShaderNodeUVMap', uv_map='st'); x = s.n('ShaderNodeSeparateXYZ'); s.liga(u.outputs[0], x.inputs[0]); return x.outputs[0], x.outputs[1]
    def luz(s, S_, T_, TT):
        i = s.n('ShaderNodeTexImage', image=bpy.data.images['luz'], extension='REPEAT', interpolation='Cubic')
        q = s.n('ShaderNodeCombineXYZ'); s.liga(s.M('DIVIDE', T_, TT), q.inputs[0]); s.liga(s.M('DIVIDE', S_, VAO), q.inputs[1]); s.liga(q.outputs[0], i.inputs[0]); return i.outputs[0]
    def fim(s, cor, forca=1., bsdf=None):
        e = s.n('ShaderNodeEmission'); s.liga(cor, e.inputs[0]); s.liga(forca, e.inputs[1]); o = s.n('ShaderNodeOutputMaterial'); r = e.outputs[0]
        if bsdf: a = s.n('ShaderNodeAddShader'); s.liga(r, a.inputs[0]); s.liga(bsdf, a.inputs[1]); r = a.outputs[0]
        s.liga(r, o.inputs[0]); return s.m
COR = (1.0, .80, .56)
def construir(luzfile, ganho=10., esp=1, lim=(0, 942)):
    E = np.load(luzfile); im = bpy.data.images.new('luz', E.shape[1], E.shape[0], float_buffer=True, is_data=True); a = np.ones((*E.shape, 4), 'f4'); a[..., :3] = E[..., None]; im.pixels.foreach_set(a.ravel()); im.pack()
    p = perfil(); c = cum(p); TT = float(c[-1]); piv = bpy.data.objects.new('mundo', None); bpy.context.collection.objects.link(piv); piv.location = (0, R*esp, 0)
    def ponto(s, y, z): t = s/R; r = R-y; return (r*math.sin(t), -r*math.cos(t)*esp, z)
    def faixa(nome, pts, ts, mat, s0=0, s1=2*math.pi*R, passo=1.5, y_=None):
        if s1-s0 > 50: s0, s1 = lim
        elif not lim[0] <= (s0+942.4778*round((sum(lim)/2-s0)/942.4778)) <= lim[1]: return
        n = max(2, int(round((s1-s0)/passo))+1); k = len(pts); S_ = np.linspace(s0, s1, n)
        vs = [ponto(s, *q) for s in S_ for q in pts]; fs = []; uv = []
        for i in range(n-1):
            for j in range(k-1):
                fs.append((i*k+j, i*k+j+1, (i+1)*k+j+1, (i+1)*k+j)); uv += [(S_[i], ts[j]), (S_[i], ts[j+1]), (S_[i+1], ts[j+1]), (S_[i+1], ts[j])]
        me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs); l = me.uv_layers.new(name='st'); l.data.foreach_set('uv', np.array(uv, 'f4').ravel()); me.materials.append(mat)
        o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o); o.parent = piv; return o
    def emissor(m, S_, T_, alb): return m.mix(1, m.mix(1, alb, m.luz(S_, T_, TT), 'MULTIPLY'), COR, 'MULTIPLY')
    # --- parede: azulejo sujo com faixa amarela
    def parede(nome, t0, sent):
        m = N(nome); S_, T_ = m.st(); h = m.M('MULTIPLY', m.M('SUBTRACT', T_, t0), sent)      # h = altura acima da base
        b = m.n('ShaderNodeTexBrick'); m.liga(m.V((S_, h), (1, 1)), b.inputs['Vector']); b.offset = 0; b.inputs['Scale'].default_value = 1; b.inputs['Brick Width'].default_value = .30; b.inputs['Row Height'].default_value = .15
        b.inputs['Mortar Size'].default_value = .006; b.inputs['Mortar Smooth'].default_value = .3; b.inputs['Color1'].default_value = (.50, .49, .46, 1); b.inputs['Color2'].default_value = (.43, .42, .39, 1); b.inputs['Mortar'].default_value = (.20, .19, .17, 1)
        am = m.M('MULTIPLY', m.M('GREATER_THAN', h, .62), m.M('LESS_THAN', h, .98)); cor = m.mix(am, b.outputs[0], (.62, .34, .03))
        cor = m.mix(1, cor, m.mix(m.ruido(m.V((S_, h), (.55, .8)), 0, 1, .3, .7), (.52, .49, .44), (1, 1, 1)), 'MULTIPLY')           # manchas grandes
        cor = m.mix(m.ruido(m.V((S_, h), (3.2, .22)), 0, .75, .52, .74, 6, .65), cor, (.10, .085, .07))                             # escorridos
        cor = m.mix(m.mapa(h, 0, .5, .55, 0), cor, (.07, .06, .05))                                                                   # sujeira no pé
        for z in (1.45, 2.5): cor = m.mix(m.M('LESS_THAN', m.M('ABSOLUTE', m.M('SUBTRACT', h, z)), .018), cor, (.02, .02, .02))
        jv = m.M('LESS_THAN', m.M('ABSOLUTE', m.M('SUBTRACT', m.M('PINGPONG', S_, VAO/2), 0)), .025); cor = m.mix(jv, cor, (.02, .02, .02))
        return m.fim(emissor(m, S_, T_, cor), ganho)
    def concreto(nome, base, esc=1., mancha=.35, corr=.5):
        m = N(nome); S_, T_ = m.st(); cor = m.mix(m.ruido(m.V((S_, T_), (.9*esc, 1.4*esc)), 0, 1, .3, .7, 8, .65), tuple(x*mancha for x in base), base)
        cor = m.mix(m.ruido(m.V((S_, T_), (2.8, .3)), 0, corr, .5, .72, 6), cor, (.03, .026, .022)); cor = m.mix(m.ruido(m.V((S_, T_), (14, 14)), 0, .35, .45, .7, 4), cor, tuple(x*.5 for x in base))
        return m.fim(emissor(m, S_, T_, cor), ganho)
    def liso(nome, cor): m = N(nome); S_, T_ = m.st(); return m.fim(emissor(m, S_, T_, m.mix(0, cor, cor)), ganho)
    CB, CT = concreto('base', (.30, .28, .25), 1, .4, .75), concreto('teto', (.34, .30, .25), .45, .5, .5)
    ESC, MET, BR = liso('escuro', (.02, .02, .02)), liso('metal', (.12, .115, .11)), None
    faixa('baseA', p[0:2], c[0:2], CB); faixa('paredeA', p[1:3], c[1:3], parede('azA', c[1], 1))
    faixa('arco', p[2:-3], c[2:-3], CT); i = len(p)-4
    faixa('paredeB', p[i:i+2], c[i:i+2], parede('azB', c[i+1], -1)); faixa('baseB', p[i+1:i+3], c[i+1:i+3], CB)
    # mureta com quina, eletrocalhas e nervuras
    for y, sg, t in ((YA, 1, c[0]), (YB, -1, c[-2])):
        faixa('mureta', [(y+.42*sg, 0), (y+.34*sg, .18), (y+.16*sg, .42), (y+.10*sg, .92), (y, .95)], [t+(.0+x)*sg for x in (.1, .2, .4, .8, .95)], CB)
    for k in (3, 9, 12, 28, 31, 37):
        a, b = p[2+k], p[3+k]; q = np.array([1.7, 3.]); g = lambda u, e: tuple(u+(q-u)/np.hypot(*(q-u))*e)
        w = .5 if k in (3, 37) else .22; b = a+(b-a)*w; faixa('calha', [g(a, 0), g(a, .11), g(b, .11), g(b, 0)], [c[2+k], c[2+k]+.05, c[2+k]+.1, c[2+k]+.15], ESC if k % 3 == 0 else MET)
    arc = p[2:-3]; ct = np.array([1.75, ZW-1.])
    for i in range(105):
        for f, larg, e, mt in ((0, .16, .16, MET), (.5, .05, .05, ESC)):
            s0 = (i+f)*VAO; al = [tuple(ct+(q-ct)*(1-e/np.hypot(*(q-ct)))) for q in arc]; faixa('nerv', al, c[2:-3], mt, s0, s0+larg, larg)
            for u in (s0, s0+larg):
                faixa('nervl', al, c[2:-3], ESC, u, u+.002, .002)
    # luminárias
    L_ = N('lampada'); L_.m.cycles.emission_sampling = 'AUTO'; lp = L_.n('ShaderNodeLightPath'); Lm = L_.fim((1, .86, .66, 1), L_.mapa(lp.outputs['Is Camera Ray'], 0, 1, 40., 4.))
    for i, cl, lw in LAMP:
        a, t, n = lamp(i, p); n = n if (np.array([1.7, 2.5])-a)@n > 0 else -n
        for j in range(105):
            s = j*VAO+VAO/2; faixa('lum', [tuple(a-t*lw/2), tuple(a+t*lw/2)], [0, 1], Lm, s-cl/2, s+cl/2, .7)
            faixa('cx', [tuple(a-t*(lw/2+.07)-n*.01), tuple(a+t*(lw/2+.07)-n*.01)], [c[2+i], c[3+i]], MET, s-cl/2-.07, s+cl/2+.07, .7)
    # pista molhada: cor fosca pré-iluminada com sombra do carro + reflexo
    def pista(nome, alb0, tinta=False):
        m = N(nome); S_, T_ = m.st(); g = m.ruido(m.V((S_, T_), (55, 55)), .55, 1.5, .35, .65, 3); po = m.ruido(m.V((S_, T_), (.16, .55)), 0, 1, .38, .62, 5)
        rs = m.ruido(m.V((S_, T_), (.6, 22)), .45, 1.5, .35, .65, 4, .7); cor = m.mix(1, m.mix(1, alb0, m.mix(rs if not tinta else 1., (.35, .35, .35), (1.4, 1.4, 1.4)), 'MULTIPLY'), m.mix(g, (.4, .4, .4), (1, 1, 1)), 'MULTIPLY'); cor = m.mix(m.M('MULTIPLY', po, .45), cor, tuple(x*.35 for x in alb0))
        if tinta: cor = m.mix(m.ruido(m.V((S_, T_), (6, 9)), 0, .8, .5, .7, 6, .7), cor, (.05, .05, .05))
        geo = m.n('ShaderNodeTexCoord'); geo.object = bpy.data.objects['carro']; x = m.n('ShaderNodeSeparateXYZ'); m.liga(geo.outputs['Object'], x.inputs[0]); X, Y = x.outputs[0], x.outputs[1]
        d = lambda v, h: m.M('MAXIMUM', m.M('SUBTRACT', m.M('ABSOLUTE', v), h), 0.); dist = m.M('SQRT', m.M('ADD', m.M('POWER', d(X, 1.95), 2.), m.M('POWER', d(Y, .72), 2.)))
        som = m.mapa(dist, 0, 1.15, .03, 1.); som = m.M('POWER', som, .8)
        em = m.mix(1, emissor(m, S_, T_, cor), m.mix(som, (0, 0, 0), (1, 1, 1)), 'MULTIPLY')
        # fachos do farol no chão, à frente do carro
        fx = m.M('SUBTRACT', X, 2.1); w = m.M('ADD', 1.0, m.M('MULTIPLY', fx, .32)); fa = m.M('EXPONENT', m.M('MULTIPLY', m.M('POWER', m.M('DIVIDE', Y, w), 2.), -1.6))
        fa = m.M('MULTIPLY', fa, m.M('MULTIPLY', m.mapa(fx, .3, 4, 0, 1), m.M('EXPONENT', m.M('MULTIPLY', fx, -.10)))); em = m.mix(1, em, m.mix(fa, (0, 0, 0), tuple(x*y*.9 for x, y in zip((.8, .9, 1), alb0))), 'ADD')
        b = m.n('ShaderNodeBsdfPrincipled'); b.inputs['Base Color'].default_value = (0, 0, 0, 1); fio = m.ruido(m.V((S_, T_), (.5, 26)), .12, 1., .36, .66, 4, .7); gr = m.ruido(m.V((S_, T_), (3, 7)), .55, 1.2, .35, .65, 5, .7); m.liga(m.M('MULTIPLY', m.M('MULTIPLY', fio, gr), .62 if not tinta else .2), b.inputs['Specular IOR Level']); m.liga(m.mapa(po, 0, 1, .33 if not tinta else .4, .23), b.inputs['Roughness'])
        bp = m.n('ShaderNodeBump'); bp.inputs['Strength'].default_value = .06; bp.inputs['Distance'].default_value = .01; m.liga(m.M('MULTIPLY', g, m.M('SUBTRACT', 1.1, po)), bp.inputs['Height'])
        return m.fim(em, ganho, b.outputs[0])
    tp = lambda y: c[-2]+(YB-y)
    AS, TI = pista('asfalto', (.034, .033, .032)), pista('tinta', (.50, .48, .44), True)
    faixa('pista', [(YB, 0), (4., 0), (0, 0), (YA, 0)], [tp(YB), tp(4.), tp(0), tp(YA)], AS, passo=1.)
    for y in (YA+1.05, YB-1.05): faixa('bordo', [(y+.07, .004), (y-.07, .004)], [tp(y+.07), tp(y-.07)], TI, passo=1.)
    for i in range(105):
        faixa('trac', [(2.12, .004), (1.98, .004)], [tp(2.12), tp(1.98)], TI, i*VAO, i*VAO+3.4, .85)
    objs = [o for o in bpy.data.objects if o.parent == piv]; bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join(); return piv
