# Luz, câmera e material "de foto" por cima da cena do filme.py (tutoriais estudados em 30/12/2026).
# Uso: REAL=1 blender -b -P filme.py -- render 240 240 1 64 720 pasta
import bpy, math
from mathutils import Vector
def negro(l, k):
    # cor da luz em kelvin (lâmpada de verdade), no lugar de rosa e lilás escolhidos no olho
    l.color = (1, 1, 1); l.use_nodes = True; nt = l.node_tree
    b = nt.nodes.new('ShaderNodeBlackbody'); b.inputs[0].default_value = k
    nt.links.new(b.outputs[0], nt.nodes['Emission'].inputs['Color'])
def aplica(sc):
    ob = bpy.data.objects
    def muda(n, loc, alvo, en, k, sx, sy, spread=180):
        o = ob[n]; l = o.data; o.location = loc; l.energy = en; l.size = sx; l.size_y = sy; l.spread = math.radians(spread)
        o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); negro(l, k)
    # chave de lado e alta (dá volume e textura), 2 tiras altas atrás (risco contínuo no copo), 1 tira fina na frente
    # refletindo no plástico, e quase nada enchendo do lado direito (sombra de verdade)
    muda('chave', (-2.6, -.9, 2.7), (0, 0, 1.2), 95, 4800, .7, 1.0, 80)
    muda('contraE', (-1.7, 1.5, 1.4), (0, 0, 1.0), 22, 5600, .30, 2.6, 70)
    muda('contraD', (1.8, 1.3, 1.4), (0, 0, 1.0), 34, 6500, .30, 2.6, 70)
    muda('enche', (1.9, -2.6, 1.3), (0, 0, .8), 9, 5600, .28, 2.6, 90)
    ob['clarao'].data.energy = 110; ob['clarao'].data.color = (1, .22, .75); ob['clarao'].data.size = ob['clarao'].data.size_y = 1.4
    sc.world.node_tree.nodes['Background'].inputs[1].default_value = .16
    # fundo: papel de estúdio, menos neon; mesa com aspereza irregular
    for n, c in (('fundo', (.075, .012, .075)), ('parede', (.075, .012, .075))):
        bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*c, 1)
    nt = bpy.data.materials['fundo'].node_tree; p = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 14; no.inputs['Detail'].default_value = 9
    mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .3; mr.inputs['From Max'].default_value = .7; mr.inputs['To Min'].default_value = .27; mr.inputs['To Max'].default_value = .40
    nt.links.new(tc.outputs['Object'], no.inputs[0]); nt.links.new(no.outputs[0], mr.inputs[0]); nt.links.new(mr.outputs[0], p.inputs['Roughness'])
    # câmera: 1 unidade = 10 cm, então f/5,6 de verdade = 0,56 aqui (estava 1,2 = f/12, tudo nítido)
    sc.camera.data.dof.aperture_fstop = .56; sc.camera.data.dof.aperture_blades = 9
    sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .1
    # comida: açaí mais escuro e frutas com a cor cheia (a textura do morango estava lavada)
    for n in ('acai', 'acai_copo'):
        bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.085, .006, .036, 1)
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        nt = m.node_tree
        for t in [x for x in nt.nodes if x.type == 'TEX_IMAGE' and x.image and x.image.name.startswith(('tx_morango', 'tx_banana'))]:
            g = nt.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value = 1.35 if 'morango' in t.image.name else 1.0
            alvo = [l.to_socket for l in t.outputs[0].links]; nt.links.new(t.outputs[0], g.inputs[0])
            for a in alvo: nt.links.new(g.outputs[0], a)
