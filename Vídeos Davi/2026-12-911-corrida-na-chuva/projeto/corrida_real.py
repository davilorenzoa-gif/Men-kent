"""VERSÃO FOTORREALISTA (28/12): asfalto, mureta, chão e pinheiros escaneados da Poly Haven (CC0), água em película, neblina de distância.
Guia em 3D da corrida (911 cinza x rival vermelho, pista molhada, fim de tarde). Vira vídeo guia no Google Flow.
blender -b carro.blend -P corrida.py -- SAIDA PLANO ini fim passo [larg]   PLANO: 1..5"""
import bpy, sys, os, math, random
import numpy as np
from mathutils import Vector, Matrix, noise
A = sys.argv[sys.argv.index('--')+1:]; OUT, PL, INI, FIM, PAS = A[0], int(A[1]), int(A[2]), int(A[3]), int(A[4]); LARG = int(A[5]) if len(A) > 5 else 540
HD = os.environ.get('CEU', '/tmp/claude-0/s/231556041640/scratchpad/ceu/belfast_sunset_puresky.hdr'); FPS = 24; PH = os.environ.get('PH', '/tmp/claude-0/s/231556041640/scratchpad/ph'); sc = bpy.context.scene; D = bpy.data; R = random.Random(5)
RETA, RAIO, ARCO = 700., 95., math.radians(120)                       # reta, curva pra esquerda, reta
def pista(s, d=0., z=0.):
    """s = metros ao longo, d = pra esquerda. Devolve posição e rumo."""
    if s < RETA: p, h = Vector((s, 0, 0)), 0.
    elif s < RETA+RAIO*ARCO: h = (s-RETA)/RAIO; p = Vector((RETA+RAIO*math.sin(h), RAIO-RAIO*math.cos(h), 0))
    else: h = ARCO; p = Vector((RETA+RAIO*math.sin(h), RAIO-RAIO*math.cos(h), 0))+Vector((math.cos(h), math.sin(h), 0))*(s-RETA-RAIO*ARCO)
    return p+Vector((-math.sin(h), math.cos(h), 0))*d+Vector((0, 0, z)), h
def mat(n, cor, rug=.6, met=0., emi=None, f=1.):
    m = D.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = met
    if emi: b.inputs['Emission Color'].default_value = (*emi, 1); b.inputs['Emission Strength'].default_value = f
    return m
def faixa(nome, d0, d1, z0, z1, m, s0=-150, s1=1250, passo=5., so=None):
    v, f, uv = [], [], []; n = int((s1-s0)/passo)
    for i in range(n+1):
        s = s0+i*passo; v += [pista(s, d0, z0)[0], pista(s, d1, z1)[0]]; uv.append(s)
    for i in range(n):
        if so and not so(i): continue
        f.append((2*i, 2*i+2, 2*i+3, 2*i+1))
    me = D.meshes.new(nome); me.from_pydata(v, [], f); at = me.attributes.new('sd', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', [q for x in uv for d in (d0, d1) for q in (x, d, 0)]); o = D.objects.new(nome, me); sc.collection.objects.link(o); me.materials.append(m); return o
# ---------- limpa e prepara os carros
for o in list(D.objects):
    if o.type == 'CAMERA': D.objects.remove(o)
def carro(nome, pinta=None):
    e = D.objects.new(nome, None); sc.collection.objects.link(e); rodas = []
    for k in ('corpo', 'fundo_roda_dd', 'fundo_roda_de', 'fundo_roda_td', 'fundo_roda_te', 'roda_dd', 'roda_de', 'roda_td', 'roda_te'):
        b = D.objects[k]; o = b.copy(); o.data = b.data; o.animation_data_clear(); sc.collection.objects.link(o); mw = b.matrix_world.copy(); o.parent = e; o.matrix_parent_inverse = Matrix(); o.matrix_basis = mw; o.hide_render = False
        if pinta:
            for i, s in enumerate(o.material_slots):
                if s.material and s.material.name.startswith('carro'): s.link = 'OBJECT'; s.material = pinta
        if k.startswith('roda'):
            c = [mw@Vector(q) for q in b.bound_box]; c = sum(c, Vector())/8; rodas.append((o, mw, c))
    em = mat(nome+'_farol', (1, 1, 1), emi=(.90, .95, 1), f=13); la = mat(nome+'_lant', (.3, 0, 0), emi=(1, .025, .012), f=22)
    for y in (-.7, .7):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.075, segments=16, ring_count=8); o = bpy.context.object; o.scale = (.5, 1, 1); o.location = (1.83, y, .69); o.parent = e; o.data.materials.append(em)
        l = D.lights.new(nome+'fl', 'SPOT'); l.energy = 110; l.spot_size = math.radians(48); l.spot_blend = .8; l.color = (.88, .94, 1); l.shadow_soft_size = .06; o = D.objects.new('fl', l); sc.collection.objects.link(o); o.parent = e; o.location = (2.05, y, .68); o.rotation_euler = (math.radians(84), 0, math.radians(-90))
    if PL in (4, 5):                                                        # tampa preta no fundo do carro: sem ela o reflexo da lanterna de trás aparece por baixo do para-choque da frente
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = (.05, 1.5, .36); o.location = (-1.75, 0, .22); o.parent = e; o.data.materials.append(mat(nome+'_fundo', (.004, .004, .004), .95))
    return e, rodas
base = next(m for m in D.materials if m.name == 'carro'); [setattr(n.outputs[0], 'default_value', float(os.environ.get('LUZ', '5'))) for n in base.node_tree.nodes if n.name == 'luzes']; print('LUZ', [(n.outputs[0].default_value) for n in base.node_tree.nodes if n.name == 'luzes']); verm = base.copy(); verm.name = 'carro_vermelho'; nt = verm.node_tree; b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs['Base Color']; lk = i.links[0].from_socket if i.links else None
mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; mx.inputs[7].default_value = (1.7, .055, .035, 1)
if lk: nt.links.new(lk, mx.inputs[6])
nt.links.new(mx.outputs[2], i)
G, V = carro('gts'), carro('rival', verm)
for k in ('corpo', 'fundo_roda_dd', 'fundo_roda_de', 'fundo_roda_td', 'fundo_roda_te', 'roda_dd', 'roda_de', 'roda_td', 'roda_te'): D.objects[k].hide_render = True
# ---------- pista molhada
NEB = (.36, .335, .355)                                                  # cor da neblina = horizonte do céu
def neblina(m, alcance=520., teto=.8):
    """soma ar entre a câmera e o objeto (só pra raio de câmera): longe perde contraste, como em foto de chuva"""
    n = m.node_tree; out = next(x for x in n.nodes if x.type == 'OUTPUT_MATERIAL' and x.is_active_output); mt = next((x for x in n.nodes if x.name == 'Mix Shader.001' and any(l.from_node.type == 'BSDF_TRANSPARENT' for i in x.inputs for l in i.links)), None)
    alvo = mt.inputs[2] if mt else out.inputs['Surface']
    if not alvo.links: return
    src = alvo.links[0].from_socket; cd = n.nodes.new('ShaderNodeCameraData'); a = n.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = -1/alcance; e = n.nodes.new('ShaderNodeMath'); e.operation = 'EXPONENT'; u = n.nodes.new('ShaderNodeMath'); u.operation = 'SUBTRACT'; u.inputs[0].default_value = 1; k = n.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = teto; lp = n.nodes.new('ShaderNodeLightPath'); q = n.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'
    em = n.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (*NEB, 1); mi = n.nodes.new('ShaderNodeMixShader'); L = n.links.new
    L(cd.outputs['View Distance'], a.inputs[0]); L(a.outputs[0], e.inputs[0]); L(e.outputs[0], u.inputs[1]); L(u.outputs[0], k.inputs[0]); L(k.outputs[0], q.inputs[0]); L(lp.outputs['Is Camera Ray'], q.inputs[1]); L(q.outputs[0], mi.inputs[0]); L(src, mi.inputs[1]); L(em.outputs[0], mi.inputs[2]); L(mi.outputs[0], alvo)
class Chao:
    """material de superfície grande: textura escaneada em metros do mundo + sujeira + película de água"""
    def __init__(c, nome, tex, tam, agua=1., tom=(1, 1, 1), ganho=.5, cor=None, relevo=.006, pneu=False):
        c.m = D.materials.new(nome); c.m.use_nodes = True; n = c.n = c.m.node_tree; L = c.L = n.links.new; b = c.b = n.nodes['Principled BSDF']; c.g = n.nodes.new('ShaderNodeNewGeometry')
        im = lambda suf, dado=False: c.imagem(tex, suf, dado); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1/tam,)*3; L(c.g.outputs['Position'], mp.inputs[0]); di, hi = im('diff'), im('disp', True)
        for t in (di, hi): L(mp.outputs[0], t.inputs[0])
        var = c.ruido(.11, 4, .62, 1.25); w = c.w = c.ruido(.30, 5, 0., 1., (.22, 1.25, 1), .46, .60)      # manchas grandes, alongadas no sentido da pista
        mu = c.mist('MULTIPLY', 1., di.outputs[0], (*[x*ganho for x in tom], 1)); mu = c.mist('MULTIPLY', 1., mu, var)
        if pneu:
            at = n.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'sd'; mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.012, 1.7, 1); L(at.outputs['Vector'], mp.inputs[0]); q = n.nodes.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = 1.; q.inputs['Detail'].default_value = 5; L(mp.outputs[0], q.inputs['Vector']); mu = c.mist('MULTIPLY', 1., mu, c.faixa(q.outputs[0], .45, 1.7, .34, .66)); w = c.w = c.conta('MULTIPLY', w, c.faixa(q.outputs[0], 1.25, .55, .38, .64))
        if cor: mu = c.mist('MIX', c.ruido(2.6, 6, .42, .93, (.5, 1, 1), .36, .55), mu, (*cor, 1))
        L(mu, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .72; h = c.conta('MULTIPLY', hi.outputs[0], c.conta('SUBTRACT', 1., c.conta('MULTIPLY', w, .88*agua))); bp = n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = relevo; L(h, bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
        if agua: b.inputs['Coat Weight'].default_value = agua; b.inputs['Coat IOR'].default_value = 1.33; L(c.faixa(w, .30, .055), b.inputs['Coat Roughness']); b2 = n.nodes.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .55; b2.inputs['Distance'].default_value = relevo; L(h, b2.inputs['Height']); L(b2.outputs[0], b.inputs['Coat Normal'])
        neblina(c.m)
    def imagem(c, tex, suf, dado):
        import glob; t = c.n.nodes.new('ShaderNodeTexImage'); t.image = D.images.load(glob.glob(f'{PH}/{tex}/textures/{tex}_{suf}_*')[0], check_existing=True)
        if dado: t.image.colorspace_settings.name = 'Non-Color'
        return t
    def ruido(c, esc, det, a, b, est=(1, 1, 1), lo=.35, hi=.65):
        n = c.n; mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = est; c.L(c.g.outputs['Position'], mp.inputs[0]); t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = esc; t.inputs['Detail'].default_value = det; c.L(mp.outputs[0], t.inputs['Vector']); return c.faixa(t.outputs[0], a, b, lo, hi)
    def faixa(c, s, a, b, lo=0., hi=1.):
        r = c.n.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = lo, hi, a, b; c.L(s, r.inputs[0]); return r.outputs[0]
    def conta(c, op, a, b):
        m = c.n.nodes.new('ShaderNodeMath'); m.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: c.L(v, m.inputs[i])
        return m.outputs[0]
    def mist(c, modo, f, a, b):
        m = c.n.nodes.new('ShaderNodeMix'); m.data_type = 'RGBA'; m.blend_type = modo
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float, tuple)): m.inputs[i].default_value = v
            else: c.L(v, m.inputs[i])
        return m.outputs[2]
as_ = Chao('asfalto', 'asphalt_track', 3.1, 1., ganho=.55, pneu=True).m; brita_ = Chao('fuga', 'asphalt_track', 2.3, .9, ganho=.75).m; mata_ = Chao('mata', 'forrest_ground_01', 4., 0., ganho=.16, relevo=.3).m; terra = Chao('terra', 'forrest_ground_01', 3., 0., ganho=.34 if PL == 3 else .55, tom=(.72, 1., .58) if PL == 3 else (1, 1, 1), relevo=.05).m
br, az, grama, metal, conc, preto = Chao('br', 'asphalt_track', 3.1, .8, ganho=.5, cor=(.46, .45, .42), relevo=.003).m, Chao('az', 'asphalt_track', 3.1, .8, ganho=.4, cor=(.022, .075, .26), relevo=.003).m, terra, mat('metal', (.35, .36, .38), .3, .9), mat('conc', (.2, .2, .2), .6), mat('preto', (.01, .01, .012), .5)
faixa('grama', -120, 120, -.06, -.06, grama); faixa('asfalto', -7, 7, 0, 0, as_, passo=4)
for d in (-6.6, 6.45): faixa('linha', d, d+.16, .006, .006, br)
for l in (-1, 1):
    a, b = sorted((l*7, l*8.1)); faixa('zb', a, b, .012, .012, br, passo=2, so=lambda i: i % 2 == 0); faixa('za', a, b, .012, .012, az, passo=2, so=lambda i: i % 2 == 1)
    faixa('brita', *sorted((l*8.1, l*11.4)), -.02, -.02, brita_); a, b = sorted((l*11.4, l*19)); faixa('barranco', a, b, *((-.02, 1.3) if l > 0 else (1.3, -.02)), terra); a, b = sorted((l*19, l*70)); faixa('mata', a, b, *((1.3, 9.) if l > 0 else (9., 1.3)), mata_)
def inst(me, loc, h=0, esc=(1, 1, 1)):
    o = D.objects.new('i', me); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (0, 0, h); o.scale = esc; return o
# árvores e mureta escaneadas
def traz(a, nomes):
    with D.libraries.load(f'{PH}/{a}/{a}.blend') as (de, pra): pra.objects = [x for x in nomes if x in de.objects]
    return [o.data for o in pra.objects]
AV = traz('fir_tree_01', [f'fir_tree_01_{k}_LOD1' for k in 'abc']); MU = traz('concrete_road_barrier_02', ['concrete_road_barrier_02_LOD3'])[0]
for me in AV+[MU]:
    for m in me.materials:
        if m and not m.get('neb'): m['neb'] = 1; neblina(m)
        if m:
            for x in m.node_tree.nodes:
                if x.type == 'DISPLACEMENT': [m.node_tree.links.remove(l) for l in list(x.outputs[0].links)]
for x in MU.materials[0].node_tree.nodes:
    if x.type == 'BSDF_PRINCIPLED': n = MU.materials[0].node_tree; src = x.inputs['Base Color'].links[0].from_socket; hs = n.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .25; hs.inputs['Value'].default_value = .5; n.links.new(src, hs.inputs['Color']); n.links.new(hs.outputs[0], x.inputs['Base Color']); break
for s in np.arange(-146, 1240, 1.6):
    for l in (-1, 1):
        if abs(s-520) < 1e9: p, h = pista(s, l*11.4, -.03); inst(MU, p, h+R.uniform(-.012, .012))
for s in np.arange(-140, 1240, 4.6):
    for l in (-1, 1):
        for fila in range(3):
            d = l*(18.5+fila*6.5+R.uniform(-2.6, 2.6))
            if RETA-30 < s < RETA+RAIO*ARCO+30 and l == 1 and fila: continue
            if PL == 5 and abs(s-520) < 62 and abs(d) < 27: continue                # arquibancada
            p, h = pista(s+R.uniform(-2.3, 2.3), d); e = R.choice((.55, .7, .8, .9, 1., 1.1))*R.uniform(.9, 1.1); inst(AV[R.randrange(3)], p+Vector((0, 0, 1.0)), R.random()*6.283, (e*R.uniform(.9, 1.1), e, e*R.uniform(.92, 1.15)))
for s in np.arange(-140, 1240, 1.9):
    for l in (-1, 1):
        for d0, e0 in ((16.2, .16), (21, .30), (33, .42)):
            if RETA-30 < s < RETA+RAIO*ARCO+30 and l == 1 and d0 > 20: continue
            if PL == 5 and abs(s-520) < 62 and d0 < 27: continue
            if R.random() < (.0 if PL == 3 else .22): continue
            p, h = pista(s+R.uniform(-1, 1), l*(d0+R.uniform(-1.6, 1.6))); e = e0*R.uniform(.6, 1.35); inst(AV[2], p+Vector((0, 0, .55)), R.random()*6.283, (e*1.5, e*1.5, e))
for me in AV:
    for m in me.materials:
        for x in m.node_tree.nodes:
            if x.type == 'HUE_SAT': x.inputs['Value'].default_value *= .62
bpy.ops.mesh.primitive_cylinder_add(radius=.09, depth=13); poste = bpy.context.object.data; bpy.context.object.hide_render = True; poste.materials.append(metal)
bpy.ops.mesh.primitive_cube_add(size=1); lamp = bpy.context.object.data; bpy.context.object.hide_render = True; lamp.materials.append(mat('lamp', (1, 1, 1), emi=(1, .90, .74), f=45))
for s in np.arange(-120, 1240, 32):
    for l in (-1, 1): p, h = pista(s, l*13.5); inst(poste, p+Vector((0, 0, 6.5)), h); inst(lamp, pista(s, l*12.6, 13)[0], h, (.34, .9, .09))
# arquibancada perto da chegada (s = 520)
CH = 520.
gente = [mat('g'+str(k), c, .7) for k, c in enumerate(((.012, .014, .018), (.03, .035, .045), (.05, .05, .048), (.016, .025, .05), (.09, .085, .08), (.12, .02, .018), (.02, .03, .024)))]
pele = [mat('pele'+str(k), c, .6) for k, c in enumerate(((.30, .17, .11), (.12, .06, .04), (.02, .018, .016)))]
import bmesh
def pessoa(k):
    b = bmesh.new(); an = [2*math.pi*i/8 for i in range(8)]; pf = ((0, .20, .15), (.45, .21, .15), (.95, .25, .15), (1.18, .23, .13), (1.30, .08, .07)); an_ = [[b.verts.new((rx*math.cos(q), ry*math.sin(q)+.02*z, z)) for q in an] for z, rx, ry in pf]
    for x, y in zip(an_, an_[1:]): [b.faces.new((x[i], x[(i+1) % 8], y[(i+1) % 8], y[i])) for i in range(8)]
    n0 = len(b.faces); r = bmesh.ops.create_icosphere(b, subdivisions=2, radius=.115); bmesh.ops.scale(b, verts=r['verts'], vec=(.9, 1, 1.2)); bmesh.ops.translate(b, verts=r['verts'], vec=(0, .02, 1.45)); b.faces.ensure_lookup_table()
    for i, f in enumerate(b.faces): f.smooth = True; f.material_index = int(i >= n0)
    if k % 7 == 3:                                                      # guarda-chuva
        c = b.verts.new((.1, 0, 2.02)); a = [b.verts.new((.1+.55*math.cos(q), .55*math.sin(q), 1.80)) for q in an]; [b.faces.new((c, a[i], a[(i+1) % 8])) for i in range(8)]
    me = D.meshes.new('pessoa'+str(k)); b.to_mesh(me); me.materials.append(gente[k % 7]); me.materials.append(pele[k % 3]); return me
deg = [pessoa(k) for k in range(21)]
bloco = D.meshes.new('b'); bpy.ops.mesh.primitive_cube_add(size=1); bloco = bpy.context.object.data; bpy.context.object.hide_render = True; bloco.materials.append(conc)
for l in ((1, -1) if PL == 5 else ()):
    for g in range(9):
        p, h = pista(CH, l*(14+g*.9), .6+g*.55); inst(bloco, p, h, (110, .9, .5))
        for x in np.arange(-54, 54, .62):
            if R.random() < .80: q, _ = pista(CH+x+R.uniform(-.17, .17), l*(14+g*.9+R.uniform(-.12, .12)), .85+g*.55); e = R.uniform(.92, 1.08); inst(deg[R.randrange(21)], q, (0 if l < 0 else math.pi)+R.uniform(-.7, .7), (e*R.uniform(.9, 1.15), e, e*R.uniform(.93, 1.05)))
    p, h = pista(CH, l*18, 9.5); inst(bloco, p, h, (112, 11, .3)); [inst(lamp, pista(CH+x, l*13, 9.2)[0], h, (3, .25, .1)) for x in range(-50, 51, 10)]
xq = [mat('xb', (.7, .7, .7), .2), mat('xp', (.01, .01, .01), .2)]
for a in range(3):
    for k in range(20):
        q, _ = pista(CH+a*.7, -6.65+k*.7, .01); me = D.meshes.new('x'); me.from_pydata([(0, 0, 0), (.7, 0, 0), (.7, .7, 0), (0, .7, 0)], [], [(0, 1, 2, 3)]); me.materials.append(xq[(a+k) % 2]); inst(me, q)
# ---------- carro molhado: gotas na camada de verniz + respingo sujo embaixo
for m in (base, verm):
    n = m.node_tree; b = next(x for x in n.nodes if x.type == 'BSDF_PRINCIPLED'); tc = n.nodes.new('ShaderNodeTexCoord'); vo = n.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 85; vo.inputs['Randomness'].default_value = 1; n.links.new(tc.outputs['Object'], vo.inputs['Vector']); r = n.nodes.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = .16, .42, 1, 0; n.links.new(vo.outputs['Distance'], r.inputs[0]); bp = n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .0022; n.links.new(r.outputs[0], bp.inputs['Height']); n.links.new(bp.outputs[0], b.inputs['Coat Normal']); neblina(m, 500, .7)
# ---------- céu
w = sc.world or D.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); ev = t.nodes.new('ShaderNodeTexEnvironment'); ev.image = D.images.load(HD); mp = t.nodes.new('ShaderNodeMapping'); co = t.nodes.new('ShaderNodeTexCoord'); bg = t.nodes.new('ShaderNodeBackground'); ou = t.nodes.new('ShaderNodeOutputWorld')
t.links.new(co.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], ev.inputs[0]); t.links.new(ev.outputs[0], bg.inputs[0]); t.links.new(bg.outputs[0], ou.inputs[0]); bg.inputs[1].default_value = .42; CEU = mp
# ---------- água dos pneus: nuvens macias viradas pra câmera
ne = D.materials.new('nevoa'); ne.use_nodes = True; q = ne.node_tree; q.nodes.clear(); o_ = q.nodes.new('ShaderNodeOutputMaterial'); tr = q.nodes.new('ShaderNodeBsdfTransparent'); df = q.nodes.new('ShaderNodeEmission'); df.inputs[0].default_value = (.60, .56, .54, 1); df.inputs[1].default_value = .75; mi = q.nodes.new('ShaderNodeMixShader'); cx = q.nodes.new('ShaderNodeTexCoord'); gr = q.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'; nz = q.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.6; nz.inputs['Detail'].default_value = 4; oi = q.nodes.new('ShaderNodeObjectInfo'); so = q.nodes.new('ShaderNodeVectorMath'); so.operation = 'ADD'
q.links.new(cx.outputs['Object'], gr.inputs[0]); q.links.new(cx.outputs['Object'], so.inputs[0]); q.links.new(oi.outputs['Color'], so.inputs[1]); q.links.new(so.outputs[0], nz.inputs['Vector'])
mr = q.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value = .3, .72; q.links.new(nz.outputs[0], mr.inputs[0]); m1 = q.nodes.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; q.links.new(gr.outputs[1], m1.inputs[0]); q.links.new(mr.outputs[0], m1.inputs[1]); m2 = q.nodes.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; q.links.new(m1.outputs[0], m2.inputs[0]); q.links.new(oi.outputs['Alpha'], m2.inputs[1])
q.links.new(m2.outputs[0], mi.inputs[0]); q.links.new(tr.outputs[0], mi.inputs[1]); q.links.new(df.outputs[0], mi.inputs[2]); q.links.new(mi.outputs[0], o_.inputs[0])
qm = D.meshes.new('q'); qm.from_pydata([(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [], [(0, 1, 2, 3)]); qm.materials.append(ne)
CURVA = -1.; NP = 40; PUF = []
for c in range(2):
    for k in range(NP):
        r = random.Random(c*1000+k); o = D.objects.new('puf', qm); sc.collection.objects.link(o); o.visible_shadow = False; o.visible_glossy = False; o.visible_diffuse = False; PUF.append((o, c, k/NP, r.choice((-.8, .8)), r.uniform(-.5, .5), r.uniform(.5, 1), r.random()*6, (r.random()*9, r.random()*9, r.random()*9)))
RAS = None
if PL == 3:
    ra = D.materials.new('rastro'); ra.use_nodes = True; q = ra.node_tree; q.nodes.clear(); N = q.nodes.new; K = q.links.new
    at = N('ShaderNodeAttribute'); at.attribute_name = 'uvw'; RAS = mp = N('ShaderNodeMapping'); K(at.outputs['Vector'], mp.inputs[0]); sp = N('ShaderNodeSeparateXYZ'); K(at.outputs['Vector'], sp.inputs[0]); oi = N('ShaderNodeObjectInfo')
    mp.inputs['Scale'].default_value = (.55, 3.4, 1); ad = N('ShaderNodeVectorMath'); ad.operation = 'ADD'; K(mp.outputs[0], ad.inputs[0]); K(oi.outputs['Color'], ad.inputs[1])
    def ruido(e, d, a, b): z = N('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = e; z.inputs['Detail'].default_value = d; K(ad.outputs[0], z.inputs['Vector']); r = N('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value = a, b, .12; K(z.outputs[0], r.inputs[0]); return r.outputs[0]
    def mu(a, b): m = N('ShaderNodeMath'); m.operation = 'MULTIPLY'; K(a, m.inputs[0]); K(b, m.inputs[1]); return m.outputs[0]
    f = mu(mu(ruido(1., 5, .34, .70), ruido(3.1, 4, .25, .62)), sp.outputs['Z']); mi = N('ShaderNodeMixShader'); tr = N('ShaderNodeBsdfTransparent'); em = N('ShaderNodeEmission'); em.inputs[0].default_value = (.60, .59, .62, 1); em.inputs[1].default_value = .43; ou = N('ShaderNodeOutputMaterial'); K(f, mi.inputs[0]); K(tr.outputs[0], mi.inputs[1]); K(em.outputs[0], mi.inputs[2]); K(mi.outputs[0], ou.inputs[0])
    for e, sem in ((G[0], 0), (V[0], 31)):
        for y in (-.80, .80):
            for cam_, (z0, z1, lg, al, comp) in enumerate(((.03, .05, .20, .85, 7.), (.10, .55, .34, .42, 11.), (.16, .95, .55, .20, 13.))):
                NX, NY = 40, 10; vs, uv, fs = [], [], []
                for i in range(NX+1):
                    a = i/NX; x = -1.25-comp*a; l_ = lg*(.45+1.9*a**.7); xx_ = max(-x, 0); cv = -xx_*xx_/(2*RAIO)*CURVA
                    for j in range(NY+1):
                        b = 2*j/NY-1; vs.append((x, y+b*l_+cv, z0+(z1-z0)*math.sin(min(1, a*1.6)*math.pi/2)*(1-.4*b*b))); uv += [x*.5, b*l_+y, al*min(1, a*9)*(1-a)**1.7*(1-b*b)**1.3]
                fs = [(i*(NY+1)+j, (i+1)*(NY+1)+j, (i+1)*(NY+1)+j+1, i*(NY+1)+j+1) for i in range(NX) for j in range(NY)]
                me = D.meshes.new('rastro'); me.from_pydata(vs, [], fs); me.attributes.new('uvw', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', uv); me.materials.append(ra); o = D.objects.new('rastro', me); sc.collection.objects.link(o); o.parent = e; o.color = (sem+cam_*7.3, sem*.7+y*5, 0, 1); o.visible_shadow = o.visible_diffuse = False
# ---------- câmera e planos
cam = D.objects.new('cam', D.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 24; cam.data.clip_end = 900
su = lambda a, b, x: (lambda u: u*u*(3-2*u))(min(1, max(0, (x-a)/(b-a)))); mix = lambda a, b, u: a+(b-a)*u
VEL = 58.; DUR = {1: 4., 2: 4., 3: 4., 4: 4., 5: 4., 6: 4.}
def estado(t):
    """-> (s,d,guina) de cada carro, câmera (pos), alvo, lente, giro"""
    u = t/4; tr = lambda f, a, e=0: a*noise.noise(Vector((t*f, e*7.3+PL, .5)))
    if PL == 1:                                                         # rente ao chão, colada na roda traseira; o rival na frente joga água
        s = 60+VEL*t; g = (s, -1.6, tr(1.2, .015)); v = (s+mix(12, 6.4, su(0, 4, t)), mix(-3.0, -3.9, su(1, 4, t)), tr(1, .02, 1)); c = pista(s+mix(-4.6, -3.7, su(0, 4, t)), -4.5+tr(3, .06, 2), mix(.38, .50, u)+tr(5, .03, 3))[0]; a = pista(s+4.2, -2.45, .62)[0]; f = 23; g_ = tr(2, .05, 4)
    elif PL == 2:                                                       # atrás e acima do teto, saindo do vácuo pra ultrapassar
        s = 90+VEL*t; k = su(.9, 2.4, t); g = (s, mix(1.2, -2.0, k), -.05*math.sin(math.pi*k)); v = (s+mix(10.5, 1.2, su(.2, 4, t)), mix(1.2, 1.7, k), tr(1, .015, 1)); c = pista(s-5.4, mix(1.2, -1.6, su(1.05, 2.7, t))+tr(3, .05, 2), 1.95+tr(5, .03, 3))[0]; a = pista(s+7, mix(1.2, -.7, su(.9, 2.5, t)), .1)[0]; f = 23; g_ = .06*math.sin(math.pi*k)+tr(2, .02, 4)
    elif PL == 3:                                                       # drone na curva, lado a lado
        s = RETA+12+44*t; g = (s, 2.1, .06+tr(1, .02)); v = (s+mix(1.8, -1.2, u), -1.6, .06+tr(1, .02, 1)); c = pista(s+mix(-7, 3, u), mix(7, 2, u), mix(12.5, 9.5, u))[0]; a = pista(s+1.2, .3, 0)[0]; f = 26; g_ = mix(-.16, .06, u)
    elif PL == 4:                                                       # na frente, olhando pra trás: o 911 põe o bico na frente
        s = 150+VEL*t; g = (s, -1.25, tr(1.1, .012)); v = (s+mix(1.0, -3.2, su(.3, 3.6, t)), 1.25, tr(1, .015, 1)); c = pista(s+mix(8.6, 6.6, su(0, 4, t)), mix(-3.3, -2.3, u)+tr(3, .05, 2), mix(.42, .62, u)+tr(5, .025, 3))[0]; a = pista(s, -.2, .72)[0]; f = 45; g_ = tr(2, .04, 4)
    elif PL == 6:                                                       # fechamento: o cinza na frente, a câmera fica pra trás
        s = 210+VEL*t; r = su(0, 3, t); g = (s, mix(-1.7, -1.0, r), tr(1, .012)); v = (s-mix(2.2, 6.5, r), 2.0, tr(1, .015, 1)); c = pista(s-mix(5.6, 17, r), mix(-.9, -.2, r)+tr(3, .05, 2), mix(.75, 1.1, r)+tr(5, .03, 3))[0]; a = pista(s+4, mix(-.7, .1, r), .75)[0]; f = 30; g_ = tr(2, .025, 4)
    else:                                                               # chegada: câmera parada no chão, chicote quando passam
        s = CH-118+VEL*t; g = (s, -1.0, 0); v = (s-5.6, 2.1, .01); c = pista(CH+6.5, -5.4, .42)[0]; x = min(s-1.0, CH+90); a = pista(x, .1, .85)[0]; f = 40; g_ = .03
    return g, v, c, a, f, g_
def pose(e, rodas, s, d, gu):
    p, h = pista(s, d); e.matrix_world = Matrix.Translation(p)@Matrix.Rotation(h+gu, 4, 'Z')
    for o, mw, c in rodas: o.location = mw.translation; o.rotation_euler = (0, s/.366, 0)   # ângulo corrido, sem voltar a zero: a roda dá mais de uma volta por quadro e o borrão tem que seguir a volta inteira
def quadro(t):
    g, v, c, a, f, gi = estado(t); pose(*G, *g); pose(*V, *v); cam.location = c; cam.rotation_mode = 'QUATERNION'; cam.rotation_quaternion = (a-c).to_track_quat('-Z', 'Y')@Matrix.Rotation(gi, 3, 'Z').to_quaternion(); cam.data.lens = f*.8
    return g, v, c
def chaves(o, fr): [o.keyframe_insert(k, frame=fr) for k in ('location', 'rotation_quaternion' if o.rotation_mode == 'QUATERNION' else 'rotation_euler')]
for e in (G[0], V[0]): e.rotation_mode = 'QUATERNION'
for o, *_ in G[1]+V[1]: o.rotation_mode = 'XYZ'; o.cycles.use_motion_blur = True; o.cycles.motion_steps = 4
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.samples = int(os.environ.get('AM', '12')); cy.use_adaptive_sampling = True; cy.adaptive_threshold = .05; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO'; cy.denoising_prefilter = 'ACCURATE'; cy.max_bounces = 4; cy.glossy_bounces = 2; cy.diffuse_bounces = 1; cy.transparent_max_bounces = 16; cy.sample_clamp_indirect = 3; cy.caustics_reflective = cy.caustics_refractive = False
sc.render.use_persistent_data = True; sc.render.resolution_x = LARG; sc.render.resolution_y = LARG*16//9; sc.render.resolution_percentage = 100; sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .45; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 95; sc.use_nodes = False
# o sol fica sempre no mesmo lugar: na frente dos carros, um pouco à esquerda
CEU.inputs['Rotation'].default_value = (0, 0, math.radians(-47))
if os.environ.get('NEVOA'):                                              # só a distância de cada ponto (0 a 420 m, com o borrão do movimento), pra névoa da finalização
    w = sc.world.mist_settings; w.use_mist = True; w.start = 0; w.depth = 420; w.falloff = 'LINEAR'; sc.view_layers[0].use_pass_mist = True; cy.samples = int(os.environ.get("AM", "4")); cy.use_adaptive_sampling = False; cy.use_denoising = False; cy.max_bounces = cy.glossy_bounces = cy.diffuse_bounces = 0; cy.use_light_tree = False
    sc.use_nodes = True; q = sc.node_tree; q.nodes.clear(); rl = q.nodes.new('CompositorNodeRLayers'); co = q.nodes.new('CompositorNodeComposite'); q.links.new(rl.outputs['Mist'], co.inputs[0]); sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; sc.view_settings.exposure = 0; sc.render.image_settings.color_mode = 'BW'
if os.environ.get('RODAS'): sc.render.image_settings.file_format = 'PNG'
os.makedirs(OUT, exist_ok=True); AN = [G[0], V[0], cam]+[o for o, *_ in G[1]+V[1]]
for i in range(INI, FIM, PAS):
    f = f'{OUT}/{i:04d}.'+('png' if os.environ.get('RODAS') else 'jpg')
    if os.path.exists(f) and os.path.getsize(f): continue
    for o in AN:
        if o.animation_data: o.animation_data_clear()
    fr = 10
    for k, dt in ((fr-1, -1), (fr+1, 1)):
        quadro((i+dt)/FPS)
        for o in AN: chaves(o, k)
    for o in AN:
        ac = o.animation_data.action; fc = ac.fcurves
        for z in fc:
            for kp in z.keyframe_points: kp.interpolation = 'LINEAR'
    g, v, c = quadro(i/FPS); t = i/FPS
    for o, k, f0, lado, dx, br_, ro, sem in PUF:                        # cada nuvem nasce no pneu traseiro e fica pra trás
        vida = .85; id_ = (t/vida+f0) % 1; nasc = t-id_*vida; e = estado(nasc)[k]; agora = (g, v)[k]; at = (agora[0]-e[0])*.42; p, h = pista(agora[0]-1.7-at, e[1]+lado+dx*id_*3, .22+id_*1.5*br_); ta = .30+id_*1.9*br_
        o.location = p; o.rotation_mode = 'QUATERNION'; dv = c-p; o.rotation_quaternion = dv.to_track_quat('Z', 'Y')@Matrix.Rotation(ro, 3, 'Z').to_quaternion(); ta *= 1.7 if PL == 3 else 1.15; o.scale = (ta, ta, ta); perto = min(1, max(0, (dv.length-1.5)/4)); o.color = (*sem, (.35 if PL == 1 and k else 0. if PL == 3 else .7)*br_*min(1, id_*8)*(1-id_)**.8*(.25+.75*perto))
    if RAS: RAS.inputs['Location'].default_value = (g[0]*.6*.5*.55, 0, t*1.3)
    if os.environ.get('RODAS'):                                             # só o pedaço da imagem onde as rodas (e o reflexo delas no chão) aparecem; juntar com junta_rodas.py
        sc.frame_set(fr); bpy.context.view_layer.update(); from bpy_extras.object_utils import world_to_camera_view as w2c; P = []
        for o, *_ in G[1]+V[1]:
            eY = o.matrix_world.to_3x3().col[1].normalized(); eX = eY.cross(Vector((0, 0, 1))); la = 1 if o.name[-2:] == 'e' or o.name.split('.')[0].endswith('e') else -1; q = [o.matrix_world.translation+eY*la*y+eX*x+Vector((0, 0, z)) for x in (-.42, .42) for y in (.66, 1.05) for z in (-1.0, .42)]; q = [w2c(sc, cam, x) for x in q]
            if all(x.z > .3 for x in q) and max(x.x for x in q) > 0 and min(x.x for x in q) < 1 and max(x.y for x in q) > 0 and min(x.y for x in q) < 1: P += q
        if not P: open(f.replace('.png', '.nada'), 'w').write('sem roda'); continue
        r_ = sc.render; r_.use_border = True; r_.use_crop_to_border = False; r_.border_min_x = max(0, min(x.x for x in P)-.02); r_.border_max_x = min(1, max(x.x for x in P)+.02); r_.border_min_y = max(0, min(x.y for x in P)-.012); r_.border_max_y = min(1, max(x.y for x in P)+.012); cx = f.replace('.png', '.txt'); open(f.replace('.png', '.txt'), 'w').write('%f %f %f %f' % (r_.border_min_x, r_.border_max_x, r_.border_min_y, r_.border_max_y))
        if os.environ.get('SO_CAIXA'): continue
    sc.frame_set(fr); sc.render.filepath = f; bpy.ops.render.render(write_still=True); print('OK', PL, i, flush=True)
