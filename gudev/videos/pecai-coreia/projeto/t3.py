import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from montagem import *
def liquido(arq,m):
    z=np.load(arq); me=bpy.data.meshes.new('calda'); v,t=z['v'],z['t']; me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(t.size); me.loops.foreach_set('vertex_index',t.ravel()); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start',np.arange(0,t.size,3)); me.polygons.foreach_set('loop_total',np.full(len(t),3)); me.polygons.foreach_set('use_smooth',np.ones(len(t),bool)); me.update(); me.materials.append(m); o=bpy.data.objects.new('calda',me); bpy.context.scene.collection.objects.link(o); return o
