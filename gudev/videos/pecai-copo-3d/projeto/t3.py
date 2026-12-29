import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from montagem import *
def liquido(arq,m):
    z=np.load(arq); me=bpy.data.meshes.new('calda'); v,t=z['v'],z['t']; me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(t.size); me.loops.foreach_set('vertex_index',t.ravel()); me.polygons.add(len(t)); me.polygons.foreach_set('loop_start',np.arange(0,t.size,3)); me.polygons.foreach_set('loop_total',np.full(len(t),3)); me.polygons.foreach_set('use_smooth',np.ones(len(t),bool)); me.update(); me.materials.append(m); o=bpy.data.objects.new('calda',me); bpy.context.scene.collection.objects.link(o); return o
if __name__=='__main__':
    sc=cena(400,720,8); topo_pronto(); torno('b',[(0,.4),(raio(.5),.5),(raio(H),H),(RT+.055,H+.004),(RT+.05,H+.028),(0,H+.02)],64,bpy.data.materials['acai']); liquido(sys.argv[-2],mat_choc()); sc.render.filepath=sys.argv[-1]; bpy.ops.render.render(write_still=True)
