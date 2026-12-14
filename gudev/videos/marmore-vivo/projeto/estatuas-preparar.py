import trimesh,numpy as np,sys
from trimesh.transformations import rotation_matrix as R
cfg={'aphrodite':[('x',180)]}
ax={'x':[1,0,0],'y':[0,1,0],'z':[0,0,1]}
for n,rots in cfg.items():
  m=trimesh.load(f'statg/{n}.glb',force='mesh')
  for a,d in rots: m.apply_transform(R(np.radians(d),ax[a]))
  b=m.bounds; h=b[1][1]-b[0][1]; m.apply_translation([-(b[0][0]+b[1][0])/2,-b[0][1],-(b[0][2]+b[1][2])/2]); m.apply_scale(1/h)
  m.merge_vertices(); m.export(f'statg/{n}-up.glb'); print(n,m.extents.round(3),len(m.faces))
