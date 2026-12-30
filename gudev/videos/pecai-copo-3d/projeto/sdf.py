import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from montagem import *
from mathutils.bvhtree import BVHTree
sc=cena(); t=topo_pronto(); bpy.context.view_layer.update()
c=torno('corpo',[(0,.3),(raio(.3),.3),(raio(H-.014),H-.014),(RT+.038,H-.007),(RT+.045,H+.010),(RT+.038,H+.027),(RT+.02,H+.034),(RT+.003,H+.027),(RT-.005,H),(0,H)],96)
def bvh(o,vox=None):
    if vox: m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox/max(o.scale)
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); bm=bmesh.new(); bm.from_mesh(me); return BVHTree.FromBMesh(bm)
T=[bvh(t,.012),bvh(c)]; g=.02; O=np.array((-.66,-.66,.4)); S=(67,67,72); F=np.zeros(S,np.float32)
for i in range(S[0]):
    for j in range(S[1]):
        for k in range(S[2]):
            p=Vector(O+g*np.array((i,j,k))); d=9
            for b in T:
                l,n,_,q=b.find_nearest(p); d=min(d,q if (p-l).dot(n)>=0 else -q)
            F[i,j,k]=d
np.savez(D+'/sdf.npz',F=F,O=O,g=g); print('SDF ok',F.min(),F.max())
