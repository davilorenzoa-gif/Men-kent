"""blender -b carro.blend -P cena2.py -- S tomada ini fim [escala%] [amostras]"""
import bpy, sys, math, os, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Matrix, Vector
import tunel2, tomadas
A = sys.argv[sys.argv.index('--')+1:]; S, TOM, F0, F1 = A[0], A[1], int(A[2]), int(A[3]); ESC = int(A[4]) if len(A) > 4 else 100; AM = int(A[5]) if len(A) > 5 else 40; PASSO = int(A[6]) if len(A) > 6 else 1
s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = AM; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 2; c.diffuse_bounces = 0; c.glossy_bounces = 2; c.sample_clamp_indirect = 12; c.sample_clamp_direct = 60; c.use_light_tree = False
s.render.use_persistent_data = True; s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage, s.render.fps = 1080, 1920, ESC, 24
s.view_settings.view_transform = 'Raw'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'; s.render.image_settings.exr_codec = 'DWAA'
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
carro = bpy.data.objects.new('carro', None); s.collection.objects.link(carro)
T = tomadas.T[TOM]
for o in list(bpy.data.objects):
    if o.type != 'MESH': continue
    if o.name == 'corpo' or o.name.startswith(('roda_', 'fundo_')): o.parent = carro; o.modifiers.new('d', 'DECIMATE').ratio = .08; o.visible_camera = False; o.visible_diffuse = False
    else: o.hide_render = True
# carro só aparece no reflexo do chão: cor própria escurecida + luzes
for m in bpy.data.materials:
    if not m.use_nodes or m.name not in ('carro', 'aro', 'pneu'): continue
    nt = m.node_tree; m.cycles.emission_sampling = 'NONE'; out = [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0]; b = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]
    e = nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = .22; q = b.inputs['Base Color']
    if q.links: nt.links.new(q.links[0].from_socket, e.inputs[0])
    else: e.inputs[0].default_value = q.default_value
    r = e.outputs[0]
    if False:                            # farol e lanterna no chão entram no comp.py (luz pequena = ruído que muda por quadro)
        e2 = nt.nodes.new('ShaderNodeEmission'); nt.links.new(b.inputs['Emission Color'].links[0].from_socket, e2.inputs[0]); nt.links.new(b.inputs['Emission Strength'].links[0].from_socket, e2.inputs[1]); ad = nt.nodes.new('ShaderNodeAddShader'); nt.links.new(r, ad.inputs[0]); nt.links.new(e2.outputs[0], ad.inputs[1]); r = ad.outputs[0]
    nt.links.new(r, out.inputs[0])
piv = tunel2.construir(S+'/n/luz.npy', esp=T['lado'], lim=(T['s0']-(150 if T['foto'] == 'F' else 25), T['s0']+T['n']/24*tomadas.VEL+(25 if T['foto'] == 'F' else 160)))
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); s.collection.objects.link(cam); s.camera = cam; cam.rotation_mode = 'QUATERNION'; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36; cd.clip_start = .05; cd.clip_end = 800
def quadro(f):
    piv.rotation_euler = (0, 0, -T['lado']*(tomadas.andado(TOM, f)/tunel2.R))
    M, lente, sx, sy = tomadas.camera(S, TOM, f); M = Matrix(M.tolist()); cam.location = M.to_translation(); cam.rotation_quaternion = M.to_quaternion(); cd.lens, cd.shift_x, cd.shift_y = lente, sx, sy
s.render.use_motion_blur = True; s.render.motion_blur_shutter = .5
for f in range(F0-1, F1+2):
    quadro(f)
    for o, ks in ((piv, ['rotation_euler']), (cam, ['location', 'rotation_quaternion']), (cd, ['lens', 'shift_x', 'shift_y'])):
        for k in ks: o.keyframe_insert(k, frame=f)
for o in (piv, cam, cd):
    for fc in o.animation_data.action.fcurves:
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
OUT = f'{S}/e/{TOM}{"" if ESC == 100 else "_%d" % ESC}'; os.makedirs(OUT, exist_ok=True)
for f in range(F0, F1, PASSO):
    fp = f'{OUT}/{f:04d}.exr'
    if os.path.exists(fp): continue
    open(fp, 'w').close(); s.frame_set(f); s.render.filepath = fp; t = time.time(); bpy.ops.render.render(write_still=True); print('QUADRO', TOM, f, round(time.time()-t, 1), flush=True)
