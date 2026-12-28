import bpy, math, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mathutils import Vector
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def render_cfg(w=720, h=1280, am=16):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = am; c.use_adaptive_sampling = True; c.adaptive_threshold = .05
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_prefilter = 'FAST'
    c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 2; c.transparent_max_bounces = 4
    c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4; c.blur_glossy = .5
    s.render.use_persistent_data = True; s.render.resolution_x, s.render.resolution_y = w, h
    s.render.resolution_percentage = 100; s.render.fps = 24
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.image_settings.file_format = 'PNG'
    w_ = bpy.data.worlds.new('w'); s.world = w_; w_.use_nodes = True
    w_.node_tree.nodes['Background'].inputs[0].default_value = (.5, .6, .8, 1); w_.node_tree.nodes['Background'].inputs[1].default_value = .004
    return s
def camera(pos, alvo, lente=35, roll=0):
    s = bpy.context.scene
    if not s.camera:
        cd = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', cd); s.collection.objects.link(c); s.camera = c
    c = s.camera; c.location = pos; c.data.lens = lente; c.data.sensor_fit = 'VERTICAL'; c.data.sensor_height = 36
    c.data.clip_start = .05
    q = (Vector(alvo)-Vector(pos)).to_track_quat('-Z', 'Y'); c.rotation_mode = 'QUATERNION'
    c.rotation_quaternion = q @ __import__('mathutils').Quaternion((0, 0, 1), roll); return c
