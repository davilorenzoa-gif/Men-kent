"""RÉSTIA · a sala. blender -b -P ferramentas/sala.py -- <pasta polyhaven> <saida> <L|P> [teste]
A luz do site é calculada no navegador; daqui saem só os ingredientes, de câmera fixa:
 - cor (albedo) da sala vazia e dos móveis, em camadas separadas (pra câmera poder mexer um pouco sem borrar)
 - 18 mapas de luz: janela como céu, preenchimento e 16 manchas (chão 4x3, parede esq. 2, dir. 2), cada uma acesa sozinha.
   Luz soma: no site, cada mancha é multiplicada pela cor que o vitral joga ali. Rebatida de verdade, em tempo real.
 - câmera e malhas (json/bin) pra sombra e projeção."""
import bpy, sys, math, json, os, numpy as np
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--')+1:]; PH, OUT, CAM = A[:3]; TESTE = 'teste' in A; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene
S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.use_denoising = False; S.render.use_persistent_data = True
X, Y, Z = 2.6, 4.6, 3.3   # meia largura, fundo até onde a luz alcança, pé-direito (m)
JX, JW, JZ0, JZ1, ESP = 0.0, .85, .5, 2.8, .3   # janela: centro, meia largura, peitoril, topo, espessura da parede
def mat(nome, pasta=None, esc=1, cor=None):
    m = bpy.data.materials.new(nome); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Specular IOR Level'].default_value = 0
    if pasta:
        uv = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (esc,)*3; nt.links.new(uv.outputs['UV'], mp.inputs[0])
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{PH}/{pasta}/Diffuse.jpg'); nt.links.new(mp.outputs[0], t.inputs[0])
        if cor:
            hsv = nt.nodes.new('ShaderNodeHueSaturation'); hsv.inputs['Saturation'].default_value = cor[1]; hsv.inputs['Value'].default_value = cor[0]; nt.links.new(t.outputs[0], hsv.inputs['Color']); nt.links.new(hsv.outputs[0], b.inputs['Base Color'])
        else: nt.links.new(t.outputs[0], b.inputs['Base Color'])
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = bpy.data.images.load(f'{PH}/{pasta}/nor_gl.jpg'); n.image.colorspace_settings.name = 'Non-Color'; nt.links.new(mp.outputs[0], n.inputs[0])
        nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
    elif cor: b.inputs['Base Color'].default_value = (*cor, 1)
    return m
def quad(nome, vs, m, uv=None):
    me = bpy.data.meshes.new(nome); me.from_pydata(vs, [], [(0, 1, 2, 3)]); o = bpy.data.objects.new(nome, me); S.collection.objects.link(o); me.materials.append(m)
    l = me.uv_layers.new(); a, b, d = Vector(vs[0]), Vector(vs[1]), Vector(vs[3]); u, v = (b-a).length, (d-a).length
    o0 = uv or (0, 0)
    for i, c in enumerate([(0, 0), (u, 0), (u, v), (0, v)]): l.data[i].uv = (c[0]+o0[0], c[1]+o0[1])
    return o
piso = mat('piso', 'herringbone_parquet', .42, (.95, .85)); cal = mat('cal', 'beige_wall_001', .4, (1.95, .4)); teto = mat('teto', cor=(.78, .77, .74)); mad = mat('mad', cor=(.05, .045, .04)); rod = mat('rodape', cor=(.72, .70, .66))
B = -7.2  # fundo, atrás da câmera
sala = [quad('piso', [(-X, B, 0), (X, B, 0), (X, 0, 0), (-X, 0, 0)], piso),
  quad('teto', [(-X, 0, Z), (X, 0, Z), (X, B, Z), (-X, B, Z)], teto),
  quad('esq', [(-X, B, 0), (-X, 0, 0), (-X, 0, Z), (-X, B, Z)], cal, (.7, 0)), quad('dir', [(X, 0, 0), (X, B, 0), (X, B, Z), (X, 0, Z)], cal, (5.1, 0)),
  quad('fe', [(-X, 0, 0), (-JW, 0, 0), (-JW, 0, Z), (-X, 0, Z)], cal), quad('fd', [(JW, 0, 0), (X, 0, 0), (X, 0, Z), (JW, 0, Z)], cal, (X+JW, 0)),
  quad('fb', [(-JW, 0, 0), (JW, 0, 0), (JW, 0, JZ0), (-JW, 0, JZ0)], cal, (X-JW, 0)), quad('fc', [(-JW, 0, JZ1), (JW, 0, JZ1), (JW, 0, Z), (-JW, 0, Z)], cal, (X-JW, JZ1)),
  quad('vb', [(-JW, 0, JZ0), (JW, 0, JZ0), (JW, ESP, JZ0), (-JW, ESP, JZ0)], cal), quad('vc', [(-JW, ESP, JZ1), (JW, ESP, JZ1), (JW, 0, JZ1), (-JW, 0, JZ1)], cal),
  quad('ve', [(-JW, 0, JZ0), (-JW, ESP, JZ0), (-JW, ESP, JZ1), (-JW, 0, JZ1)], cal), quad('vd', [(JW, ESP, JZ0), (JW, 0, JZ0), (JW, 0, JZ1), (JW, ESP, JZ1)], cal)]
def caixa(nome, a, b, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=[(p+q)/2 for p, q in zip(a, b)]); o = bpy.context.object; o.name = nome; o.scale = [abs(q-p) for p, q in zip(a, b)]; bpy.ops.object.transform_apply(location=False); o.data.materials.append(m); return o
sala += [caixa('rf', (-X, -.018, 0), (X, 0, .12), rod), caixa('re', (-X, B, 0), (-X+.018, 0, .12), rod), caixa('rd', (X-.018, B, 0), (X, 0, .12), rod)]
moveis = []
def movel(n, loc, ang, esc=1, quebra=None):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/{n}/{n}.gltf'); novos = [o for o in bpy.data.objects if o not in antes]
    M = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(ang), 4, 'Z') @ Matrix.Scale(esc, 4)
    for o in novos:
        if o.parent is None: o.matrix_world = M @ o.matrix_world
    bpy.context.view_layer.update(); r = [o for o in novos if o.type == 'MESH']
    zs = [(o.matrix_world @ Vector(c)) for o in r for c in o.bound_box]; print('MOVEL', n, [round(min(v[i] for v in zs), 2) for i in range(3)], [round(max(v[i] for v in zs), 2) for i in range(3)])
    for o in r:
        for m in o.data.materials:
            for nd in m.node_tree.nodes:
                if nd.type == 'BSDF_PRINCIPLED':
                    for k in ('Metallic', 'Specular IOR Level'):
                        for l in list(nd.inputs[k].links): m.node_tree.links.remove(l)
                        nd.inputs[k].default_value = 0
    moveis.extend(r)
movel('mid_century_lounge_chair', (1.72, -1.95, 0), -48)
movel('side_table_01', (2.0, -.55, 0), 20)
movel('ceramic_vase_02', (2.0, -.55, .55), 20)
movel('potted_plant_02', (-1.83, -.85, 0), 30, 1.3)
# câmera
cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); S.collection.objects.link(co); S.camera = co
if CAM == 'L': res, loc, alvo, lente = (1920, 1080), (-.45, -6.35, 2.05), (-.62, 0, .98), 26
else: res, loc, alvo, lente = (1080, 1920), (.0, -6.9, 2.1), (.0, 0, .98), 33
co.location = loc; co.rotation_euler = (Vector(alvo)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cd.sensor_fit = 'HORIZONTAL' if CAM == 'L' else 'VERTICAL'; cd.sensor_width = 36; cd.sensor_height = 36; cd.lens = lente
S.render.resolution_x, S.render.resolution_y = res; bpy.context.view_layer.update()
V = co.matrix_world.inverted(); P = co.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(), x=res[0], y=res[1])
json.dump(dict(view=[v for c in V.transposed() for v in c], proj=[v for c in P.transposed() for v in c], pos=loc, res=res), open(f'{OUT}/cam{CAM}.json', 'w'))
# malhas dos móveis (posição + normal) pro navegador
if CAM == 'L':
    for o in moveis:
        d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .4; d.show_render = False
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); vs, ns = [], []
    def alfa_img(m):  # folha recortada por transparência: guarda a textura pra não fazer sombra quadrada
        b = next((n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'), None); k = b.inputs['Alpha'] if b else None
        while k and k.links:
            n = k.links[0].from_node
            if n.type == 'TEX_IMAGE':
                i = n.image; a = np.empty(i.size[0]*i.size[1]*4, 'f4'); i.pixels.foreach_get(a); return a.reshape(i.size[1], i.size[0], 4)[..., 3]
            k = next((e for e in n.inputs if e.links), None)
    def corta(t, im, n):
        uv = (t[0][2]+t[1][2]+t[2][2])/3
        if n == 0:
            h, w = im.shape; return [t] if im[int(uv[1]*h) % h, int(uv[0]*w) % w] > .5 else []
        m = [tuple((t[i][k]+t[j][k])/2 for k in range(3)) for i, j in ((0, 1), (1, 2), (2, 0))]
        return sum((corta(q, im, n-1) for q in ((t[0], m[0], m[2]), (m[0], t[1], m[1]), (m[2], m[1], t[2]), (m[0], m[1], m[2]))), [])
    for o in moveis:
        me = o.evaluated_get(dg).to_mesh(); me.calc_loop_triangles(); M = o.matrix_world; N = M.to_3x3().inverted().transposed(); ims = [alfa_img(m) for m in o.data.materials]; uvl = me.uv_layers.active.data
        for t in me.loop_triangles:
            tri = tuple((np.array(M @ me.vertices[me.loops[l].vertex_index].co), np.array((N @ me.loops[l].normal).normalized()), np.array(uvl[l].uv)) for l in t.loops)
            im = ims[t.material_index] if ims else None; d = max(np.linalg.norm(tri[i][0]-tri[i-1][0]) for i in range(3))
            for q in ([tri] if im is None else corta(tri, im, 1 if d > .07 else 0)):
                for v in q: vs.append(tuple(v[0])); ns.append(tuple(v[1]))
    np.savez(f'{OUT}/malha.npz', v=np.array(vs, 'f4'), n=np.array(ns, 'f4')); print('TRI', len(vs)//3)
    if 'malha' in A: sys.exit()
# luzes: placas emissoras, de um lado só, invisíveis pra câmera
def emissor(vs):
    m = bpy.data.materials.new('e'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); g = nt.nodes.new('ShaderNodeNewGeometry'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeBsdfTransparent'); a = nt.nodes.new('ShaderNodeAddShader'); mx = nt.nodes.new('ShaderNodeMixShader'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(e.outputs[0], a.inputs[0]); nt.links.new(t.outputs[0], a.inputs[1]); nt.links.new(g.outputs['Backfacing'], mx.inputs[0]); nt.links.new(a.outputs[0], mx.inputs[1]); nt.links.new(t.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs[0])
    q = quad('luz', vs, m); q.visible_camera = False; q.hide_render = True; return q
ep = .004; L = [emissor([(-JW, ESP*.66, JZ0), (JW, ESP*.66, JZ0), (JW, ESP*.66, JZ1), (-JW, ESP*.66, JZ1)]), emissor([(X, B+.01, 0), (-X, B+.01, 0), (-X, B+.01, Z), (X, B+.01, Z)])]
for j in range(3):
    for i in range(4):
        x0, x1 = -X+2*X*i/4, -X+2*X*(i+1)/4; y1, y0 = -Y*j/3, -Y*(j+1)/3; L.append(emissor([(x0, y0, ep), (x1, y0, ep), (x1, y1, ep), (x0, y1, ep)]))
for lado in (-1, 1):
    for j in range(2):
        y1, y0 = -Y*j/2, -Y*(j+1)/2; x = lado*(X-.022)
        L.append(emissor([(x, y0, 0), (x, y1, 0), (x, y1, Z*.8), (x, y0, Z*.8)] if lado < 0 else [(x, y1, 0), (x, y0, 0), (x, y0, Z*.8), (x, y1, Z*.8)]))
vl = S.view_layers[0]; vl.use_pass_diffuse_color = vl.use_pass_diffuse_direct = vl.use_pass_diffuse_indirect = True; vl.use_pass_normal = True
S.use_nodes = True; nt = S.node_tree; nt.nodes.clear(); rl = nt.nodes.new('CompositorNodeRLayers'); fo = nt.nodes.new('CompositorNodeOutputFile'); fo.base_path = '/tmp/restia_'+CAM; fo.format.file_format = 'OPEN_EXR'; fo.format.color_depth = '32'; fo.file_slots.clear()
add = nt.nodes.new('CompositorNodeMixRGB'); add.blend_type = 'ADD'; add.inputs[0].default_value = 1; nt.links.new(rl.outputs['DiffDir'], add.inputs[1]); nt.links.new(rl.outputs['DiffInd'], add.inputs[2])
dn = nt.nodes.new('CompositorNodeDenoise'); dn.use_hdr = True; dn.prefilter = 'NONE'; nt.links.new(add.outputs[0], dn.inputs['Image']); nt.links.new(rl.outputs['Normal'], dn.inputs['Normal']); 
for n, s in (('luz', dn.outputs[0]), ('cor', rl.outputs['DiffCol']), ('alfa', rl.outputs['Alpha'])): fo.file_slots.new(n); nt.links.new(s, fo.inputs[n])
nt.nodes.new('CompositorNodeComposite'); nt.links.new(rl.outputs['Image'], nt.nodes[-1].inputs[0])
def tira(nome, esc, spp, guarda):
    S.render.resolution_percentage = int(esc); S.cycles.samples = spp; S.cycles.max_bounces = 4; S.cycles.diffuse_bounces = 3; bpy.ops.render.render()
    for k in guarda:
        im = bpy.data.images.load(f'/tmp/restia_{CAM}/{k}0001.exr'); a = np.empty(im.size[0]*im.size[1]*4, 'f4'); im.pixels.foreach_get(a); np.save(f'{OUT}/{CAM}_{nome}_{k}.npy', a.reshape(im.size[1], im.size[0], 4)[::-1].astype('f2')); bpy.data.images.remove(im)
import time; S.render.film_transparent = True
for cam, ver in (('sala', 0), ('moveis', 1)):
    for o in moveis: o.visible_camera = bool(ver)
    for o in sala: o.is_holdout = bool(ver)
    t = time.time(); tira(cam, 50 if TESTE else 100, 20, ('cor', 'alfa') if ver else ('cor',)); print('COR', cam, time.time()-t)
    for o in sala: o.is_holdout = False
    for i, l in enumerate(L[:3] if TESTE else L):
        l.hide_render = False; t = time.time(); tira(f'{cam}_{i:02d}', 25, (16 if i < 2 else 8) if TESTE else (64 if i < 2 else 28), ('luz',)); l.hide_render = True; print('LUZ', cam, i, round(time.time()-t, 1), flush=True)
