"""Túnel em curva de raio constante. O carro fica parado em (0,0,0) andando pra +X;
o mundo inteiro gira em torno do centro da curva (0, R, 0) -> curva pra esquerda, em loop."""
import bpy, math
from mathutils import Vector
R = 170.0          # raio da curva
VEL = 32.0         # m/s
PASSO = 2*math.pi/ round(2*math.pi*R/9.0)   # vão entre luminárias (~9 m)
ARCO0, ARCO1 = 0, 2*math.pi               # círculo inteiro: o túnel nunca acaba

# ---------- materiais ----------
def mat(nome, cor, rough=.5, metal=0, emit=0, coat=0):
    m = bpy.data.materials.new(nome); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal; b.inputs['Coat Weight'].default_value = coat
    if emit:
        b.inputs['Emission Color'].default_value = (*cor, 1); b.inputs['Emission Strength'].default_value = emit
    return m

def concreto(nome, cor, rough, esc=1.0, forca=.25):
    m = mat(nome, cor, rough); nt = m.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (esc*.35, esc*.35, esc*1.6)
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Detail'].default_value = 5; n.inputs['Scale'].default_value = 1.2
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value = 1-forca*1.6; r.inputs[4].default_value = 1+forca
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
    mx.inputs[6].default_value = (*cor, 1)
    L = nt.links.new
    L(tc.outputs['Object'], mp.inputs[0]); L(mp.outputs[0], n.inputs['Vector']); L(n.outputs[0], r.inputs[0])
    L(r.outputs[0], mx.inputs[7]); L(mx.outputs[2], b.inputs['Base Color'])
    return m

def asfalto():
    m = mat('asfalto', (.022, .022, .024), .3); nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links.new
    tc = nt.nodes.new('ShaderNodeTexCoord')
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .22; n.inputs['Detail'].default_value = 4
    r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = .25; r.inputs[2].default_value = .75
    r.inputs[3].default_value = .13; r.inputs[4].default_value = .34      # poça x seco
    g = nt.nodes.new('ShaderNodeTexNoise'); g.inputs['Scale'].default_value = 38; g.inputs['Detail'].default_value = 3
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .10; bp.inputs['Distance'].default_value = .02
    for x in (n, g): L(tc.outputs['Object'], x.inputs['Vector'])
    L(n.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs['Roughness']); L(g.outputs[0], bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    b.inputs['Specular IOR Level'].default_value = .75
    return m

# ---------- geometria varrida no arco ----------
def P(a, y, z):                      # y = deslocamento lateral (esquerda +), a = ângulo ao longo da pista
    r = R - y
    return Vector((r*math.sin(a), R - r*math.cos(a), z))

def varrer(nome, perfil, m, a0=ARCO0, a1=ARCO1, passo=.012, fechado=False, liso=False):
    n = max(2, int(math.ceil((a1-a0)/passo))+1); vs = []; fs = []; k = len(perfil)
    for i in range(n):
        a = a0+(a1-a0)*i/(n-1)
        vs += [P(a, y, z) for y, z in perfil]
    for i in range(n-1):
        for j in range(k if fechado else k-1):
            fs.append((i*k+j, i*k+(j+1) % k, (i+1)*k+(j+1) % k, (i+1)*k+j))
    if fechado:
        fs.append(tuple(range(k))); fs.append(tuple(range((n-1)*k, n*k))[::-1])
    me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], fs); me.materials.append(m)
    if liso:
        me.polygons.foreach_set('use_smooth', [True]*len(me.polygons))
    o = bpy.data.objects.new(nome, me); bpy.context.collection.objects.link(o); return o

def ret(y0, y1, z0, z1): return [(y0, z0), (y1, z0), (y1, z1), (y0, z1)]

def juntar(objs, nome):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]; bpy.ops.object.join()
    objs[0].name = nome; return objs[0]

ESQ, DIR = 5.6, -7.4       # paredes (y); o carro roda na faixa de y=0
def construir(a_ini=0, a_fim=6.28):
    """só acende as luminárias do trecho que a tomada usa (menos ruído, render mais rápido)"""
    piv = bpy.data.objects.new('mundo', None); bpy.context.collection.objects.link(piv); piv.location = (0, R, 0)
    O = []
    M = dict(parede=concreto('parede', (.34, .335, .33), .40), teto=concreto('teto', (.085, .083, .080), .8, .5),
             asf=asfalto(), branco=mat('faixa', (.72, .70, .64), .45), amar=mat('amarelo', (.80, .50, .03), .45),
             guia=concreto('guia', (.30, .29, .27), .55), escuro=mat('escuro', (.012, .012, .013), .6),
             luz=mat('luz', (1, .87, .70), .5, emit=62), metal=mat('metal', (.25, .25, .26), .35, 1))
    O.append(varrer('pista', [(DIR, 0), (ESQ, 0)], M['asf']))
    # parede: painéis com junta; faixa amarela; arco do teto
    for lado, y in ((1, ESQ), (-1, DIR)):
        z = .55; alt = [.62, .30, .95, 1.0, 1.0]
        for i, h in enumerate(alt):
            m = M['amar'] if i == 1 else M['parede']
            O.append(varrer('painel', [(y, z), (y, z+h-.03)], m)); 
            O.append(varrer('junta', [(y+.03*lado, z+h-.04), (y+.03*lado, z+h+.01)], M['escuro']))
            z += h
        topo = z
        O.append(varrer('guia', [(y, .55), (y-.10*lado, .55), (y-.12*lado, .42), (y-.62*lado, .36), (y-.66*lado, .02), (y-.66*lado, 0)], M['guia']))
        O.append(varrer('linhaguia', [(y-1.05*lado, .006), (y-1.20*lado, .006)], M['branco']))
        O.append(varrer('calha', ret(y-.28*lado, y-.02*lado, topo-.02, topo+.16), M['escuro'], fechado=True))
    cy = (ESQ+DIR)/2; rx = (ESQ-DIR)/2; arco = []
    for i in range(33):
        t = math.pi*i/32; arco.append((cy+rx*math.cos(t), topo+3.3*math.sin(t)))
    O.append(varrer('teto', arco, M['teto'], liso=True))
    n0, n1 = 0, round(2*math.pi/PASSO)
    luz = []
    for i in range(n0, n1):
        a = i*PASSO
        # nervuras do teto e juntas verticais da parede
        O.append(varrer('nervura', [(cy+(y-cy)*.985, topo+(z-topo)*.975) for y, z in arco], M['escuro'], a, a+.0016, .001))
        for lado, y in ((1, ESQ), (-1, DIR)):
            for f in (0,):
                O.append(varrer('jv', [(y-.004*lado, .55), (y-.004*lado, topo)], M['escuro'], a+f*PASSO, a+f*PASSO+.00020, .001))
        # luminárias retangulares inclinadas, nos dois lados do teto (como nas fotos)
        for t in (.62, math.pi-.62):
            y, z = cy+rx*.96*math.cos(t), topo+3.3*.94*math.sin(t)
            ty, tz = -math.sin(t)*rx, 3.3*math.cos(t); L = math.hypot(ty, tz); ty /= L; tz /= L
            h = .30; a0, a1 = a+PASSO*.40, a+PASSO*.40+1.25/R
            q = [(y-ty*h, z-tz*h), (y+ty*h, z+tz*h)]
            if not (a_ini <= a <= a_fim or a_ini <= a-2*math.pi <= a_fim or a_ini <= a+2*math.pi <= a_fim): continue
            luz.append(varrer('lum', q, M['luz'], a0, a1, .01))
            O.append(varrer('caixa', [(y-ty*(h+.06)+.0, z-tz*(h+.06)+.05), (y+ty*(h+.06), z+tz*(h+.06)+.05)], M['metal'], a0-.0004, a1+.0004, .01))
        # tracejado: 4 m a cada 9 m, dos dois lados da faixa do carro
        O.append(varrer('trac', [(-2.05, .006), (-1.90, .006)], M['branco'], a, a+3.6/R, .01))
    mundo = juntar(O, 'tunel'); lz = juntar(luz, 'luzes')
    cols = []
    for o in (mundo, lz):
        o.parent = piv; o.matrix_parent_inverse = piv.matrix_world.inverted() if False else __import__('mathutils').Matrix.Translation((0, -R, 0))
    return piv, mundo, lz, M

def girar(piv, f, fps=24, a0=0):
    """ângulo do mundo no quadro f (módulo do passo das luminárias: nunca acaba o túnel)"""
    ang = (f/fps*VEL)/R + a0
    return -ang
