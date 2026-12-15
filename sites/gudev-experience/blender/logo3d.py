# GuDev Digital Experience 2.0: logo extrudado em 3D + pôster (Cycles)
import bpy, sys, math, mathutils
argv = sys.argv[sys.argv.index('--')+1:]
SVG, OUT = argv[0], argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_curve.svg(filepath=SVG)
curves = sorted([o for o in bpy.context.scene.objects if o.type=='CURVE'], key=lambda o:o.name)
print('curvas', [o.name for o in curves])
# escala: largura total = 4.2 m
bpy.ops.object.select_all(action='DESELECT')
mn = mathutils.Vector((1e9,1e9,1e9)); mx = -mn
for o in curves:
    for c in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(c); mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
W = mx.x-mn.x; s = 4.2/W; ctr = (mn+mx)/2
names = ['gu','dev','cursor']
for i,o in enumerate(curves):
    o.name = names[i]
    d = o.data
    d.dimensions='2D'; d.fill_mode='BOTH'; d.resolution_u = 5
    o.location = (o.location - ctr)*s; o.scale = o.scale*s
    bpy.context.view_layer.objects.active=o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    d.extrude = (0.16 if i<2 else 0.10)/s
    d.bevel_depth = 0.018/s; d.bevel_resolution = 3
    bpy.ops.object.convert(target='MESH')
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.0004); bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(35))
    print(o.name, 'faces', len(o.data.polygons))

def mat(name, base, metal, rough, emit=None, strength=0):
    m = bpy.data.materials.new(name); m.use_nodes=True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*base,1); p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    if emit:
        p.inputs['Emission Color'].default_value=(*emit,1); p.inputs['Emission Strength'].default_value=strength
    return m
bpy.data.objects['gu'].data.materials.clear(); bpy.data.objects['gu'].data.materials.append(mat('cromo',(0.93,0.92,0.90),1.0,0.07))
bpy.data.objects['dev'].data.materials.clear(); bpy.data.objects['dev'].data.materials.append(mat('laranja-anodizado',(1.0,0.12,0.008),1.0,0.2))
bpy.data.objects['cursor'].data.materials.clear(); bpy.data.objects['cursor'].data.materials.append(mat('cursor-luz',(1.0,0.2,0.02),0.0,0.4,(1.0,0.18,0.01),9.0))

# exporta só o logo
bpy.ops.object.select_all(action='DESELECT')
for n in names: bpy.data.objects[n].select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT+'/logo.glb', use_selection=True, export_format='GLB', export_apply=True, export_yup=True)

# ---------- cena do pôster ----------
sc = bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(argv[2]) if len(argv)>2 else 96
sc.cycles.use_denoising=True; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Punchy'
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes=True
nt=world.node_tree; N=nt.nodes; L=nt.links
bg=N['Background']; env=N.new('ShaderNodeTexEnvironment'); env.image=bpy.data.images.load(argv[3])
mp=N.new('ShaderNodeMapping'); tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],env.inputs[0])
mp.inputs['Rotation'].default_value[2]=math.radians(float(argv[4]) if len(argv)>4 else 0)
L.new(env.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=0.8
bk=N.new('ShaderNodeBackground'); bk.inputs[0].default_value=(0.003,0.003,0.004,1)
lp=N.new('ShaderNodeLightPath'); mx_=N.new('ShaderNodeMixShader')
L.new(lp.outputs['Is Camera Ray'],mx_.inputs[0]); L.new(bg.outputs[0],mx_.inputs[1]); L.new(bk.outputs[0],mx_.inputs[2])
L.new(mx_.outputs[0],N['World Output'].inputs[0])
# logo levemente em pé (o SVG vem deitado no XY): gira 90° em X pra ficar de frente pra câmera
for n in names:
    o=bpy.data.objects[n]; o.rotation_euler=(math.radians(90),0,math.radians(-14)); o.location.z = 0.487
# chão escuro brilhante
bpy.ops.mesh.primitive_plane_add(size=40, location=(0,0,0))
fl=bpy.context.object; fl.data.materials.append(mat('chao',(0.004,0.004,0.005),0.0,0.16))
bpy.ops.mesh.primitive_plane_add(size=60, location=(0,7,0)); bd=bpy.context.object; bd.rotation_euler=(math.radians(90),0,0)
bd.data.materials.append(mat('fundo',(0.002,0.002,0.0025),0.0,0.9))
def area(name, loc, rot, size, color, energy, shape='RECTANGLE', sy=None):
    bpy.ops.object.light_add(type='AREA', location=loc); l=bpy.context.object; l.name=name
    l.rotation_euler=[math.radians(a) for a in rot]; l.data.shape=shape; l.data.size=size
    if sy: l.data.size_y=sy
    l.data.color=color; l.data.energy=energy; return l
# key quente em faixa alta (luminária), rim frio atrás, preenchimento baixo laranja
area('key',(-2.2,-2.6,3.4),(48,0,-35),6.0,(1.0,0.82,0.62),900,sy=0.35)
area('rim',(2.8,2.4,2.6),(-60,0,140),5.0,(0.55,0.68,1.0),700,sy=0.3)
area('topo',(0,0.2,4.5),(0,0,0),3.0,(1,0.95,0.9),220,sy=0.6).visible_glossy=False
area('brasa',(0,-1.6,0.08),(80,0,0),4.0,(1.0,0.32,0.06),160,sy=0.12).visible_glossy=False
bpy.ops.object.camera_add(); cam=bpy.context.object; sc.camera=cam; cam.data.lens=50
def shoot(path, w, h, loc, target, lens):
    sc.render.resolution_x=w; sc.render.resolution_y=h; cam.location=loc; cam.data.lens=lens
    d=mathutils.Vector(target)-mathutils.Vector(loc); cam.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=path; bpy.ops.render.render(write_still=True)
cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36
# mesmos enquadramentos da cena em Three.js (src/cena3d.js, CAM): Y do three = Z do Blender
so = argv[5] if len(argv) > 5 else 'tudo'
if so in ('tudo','desktop'): shoot(OUT+'/poster-desktop.png',1920,1080,(0.4,-8.6,1.6),(-1.1,0,0.05),42)
if so in ('tudo','mobile'): shoot(OUT+'/poster-mobile.png',1080,2340,(0.3,-7.4,1.0),(0.05,0,-1.6),52.3)
