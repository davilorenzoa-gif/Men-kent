import sys,trimesh,numpy as np,fast_simplification as fs
src,dst,tgt=sys.argv[1],sys.argv[2],int(sys.argv[3])
m=trimesh.load(src,force='mesh')
print(src,len(m.faces),m.extents)
r=1-tgt/len(m.faces)
if r>0:
  v,f=fs.simplify(m.vertices.astype(np.float32),m.faces.astype(np.int32),target_reduction=r)
  m=trimesh.Trimesh(v,f,process=True)
m.export(dst);print('->',len(m.faces))
