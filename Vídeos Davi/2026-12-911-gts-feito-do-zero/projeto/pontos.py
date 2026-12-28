"""blender -b carro.blend -P pontos.py -- textura_cor.png saida.npz  ->  nuvem de pontos do carro com a cor da textura"""
import bpy, sys, numpy as np
A = sys.argv[sys.argv.index('--')+1:]; im = bpy.data.images.load(A[0]); W, H = im.size; px = np.empty(W*H*4, 'f4'); im.pixels.foreach_get(px); px = px.reshape(H, W, 4)[:, :, :3]
rng = np.random.default_rng(3); P = []; C = []; Nn = []
for o in bpy.data.objects:
    if o.type != 'MESH' or not (o.name == 'corpo' or o.name.startswith('roda_')): continue
    m = o.data; n = len(m.polygons); a = np.empty(n, 'f4'); m.polygons.foreach_get('area', a); li = np.empty(n*3, 'i4'); m.loops.foreach_get('vertex_index', li); li = li.reshape(-1, 3)
    v = np.empty(len(m.vertices)*3, 'f4'); m.vertices.foreach_get('co', v); v = v.reshape(-1, 3); uv = np.empty(n*6, 'f4'); m.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1, 3, 2)
    q = int(230000*a.sum()/60) if o.name == 'corpo' else 22000; f = rng.choice(n, q, p=a/a.sum()); r = rng.random((q, 2)); r[r.sum(1) > 1] = 1-r[r.sum(1) > 1]; b = np.stack([1-r.sum(1), r[:, 0], r[:, 1]], 1)
    p = (v[li[f]]*b[..., None]).sum(1); M = np.array(o.matrix_world); P.append(p@M[:3, :3].T+M[:3, 3]); t = (uv[f]*b[..., None]).sum(1); C.append(px[(t[:, 1]%1*(H-1)).astype(int), (t[:, 0]%1*(W-1)).astype(int)])
    e = v[li[f]]; nn = np.cross(e[:, 1]-e[:, 0], e[:, 2]-e[:, 0]); Nn.append(nn/(np.linalg.norm(nn, axis=1, keepdims=True)+1e-9)); print(o.name, n, q, a.sum())
np.savez_compressed(A[1], p=np.concatenate(P).astype('f4'), c=np.concatenate(C).astype('f4'), n=np.concatenate(Nn).astype('f4'), tris=sum(len(o.data.polygons) for o in bpy.data.objects if o.type == 'MESH' and (o.name == 'corpo' or o.name.startswith('roda_'))))
