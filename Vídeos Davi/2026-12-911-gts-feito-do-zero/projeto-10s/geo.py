"""posição 3D e normal de cada pixel do carro, visto da câmera da foto"""
import bpy, sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Matrix
import tomadas, numpy as np
S = sys.argv[-1]; s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 1; s.cycles.use_denoising = False; s.cycles.pixel_filter_type = 'BOX'; s.cycles.filter_width = .01
s.render.resolution_x, s.render.resolution_y = 1344, 756; s.view_settings.view_transform = 'Raw'; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'
for o in bpy.data.objects: o.hide_render = o.type != 'MESH'
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
cd = bpy.data.cameras.new('c'); c = bpy.data.objects.new('c', cd); s.collection.objects.link(c); s.camera = c; cd.sensor_width = 36
for k in 'FT':
    R, t, F = tomadas.foto(S, k); M = np.eye(4); M[:3, :3] = R.T@np.diag([1, -1, -1]); M[:3, 3] = -R.T@t; c.matrix_world = Matrix(M.tolist()); cd.lens = F/1344*36
    for nome, sai in (('pos', 'Position'), ('nor', 'Normal')):
        for m in bpy.data.materials:
            if not m.use_nodes: continue
            nt = m.node_tree; e = nt.nodes.new('ShaderNodeEmission'); nt.links.new(nt.nodes.new('ShaderNodeNewGeometry').outputs[sai], e.inputs[0]); nt.links.new(e.outputs[0], [n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'][0].inputs[0])
        s.render.filepath = f'{S}/n/{nome}{k}.exr'; bpy.ops.render.render(write_still=True)
