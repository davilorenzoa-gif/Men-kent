"""blender -b carro.blend -P conserta_rodas.py -- SAIDA.blend
As rodas tinham sido recortadas do modelo 10 cm fora do cubo (as da frente) e com o pneu torto: giravam 'saindo do eixo'. Aqui: tira do corpo o resto de pneu,
aro de um gomo bom repetido 5 vezes em volta do cubo de verdade, pneu/disco torneados (redondos por construção), pinça parada, origem no cubo."""
import bpy, bmesh, sys, math, numpy as np
from mathutils import Matrix, Vector
SAI = sys.argv[-1]; D = bpy.data; sc = bpy.context.scene; RP = .366
CUBO = {'dd': (1.202, -1), 'de': (1.202, 1), 'td': (-1.265, -1), 'te': (-1.265, 1)}; pneu, aro = D.objects['roda_dd'].data.materials[:2]
def mundo(o):
    n = len(o.data.vertices); a = np.empty(n*3, 'f4'); o.data.vertices.foreach_get('co', a); M = np.array(o.matrix_world); return a.reshape(-1, 3)@M[:3, :3].T+M[:3, 3]
def mat(n, cor, rug, met): m = D.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = met; return m
def torno(perfil, mi, a0=0., a1=2*math.pi, n=128):
    """perfil fechado [(raio, y)] girado em volta de Y"""
    volta = a1-a0 > 6.28; k = n if volta else n+1; v = [(r*math.cos(a0+(a1-a0)*i/n), y, r*math.sin(a0+(a1-a0)*i/n)) for i in range(k) for r, y in perfil]; m = len(perfil)
    f = [(i*m+j, i*m+(j+1) % m, ((i+1) % k)*m+(j+1) % m, ((i+1) % k)*m+j) for i in range(n) for j in range(m)]
    if not volta: f += [tuple(range(m)), tuple(range((k-1)*m, k*m))]
    return v, f, mi
def objeto(nome, partes, mats, lugar):
    v, f, mi = [], [], []
    for a, b, k in partes: q = len(v); v += [tuple(x) for x in a]; f += [tuple(i+q for i in y) for y in b]; mi += [k]*len(b)
    me = D.meshes.new(nome); me.from_pydata(v, [], f); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', mi); b = bmesh.new(); b.from_mesh(me); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(me); b.free()
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38)); o = D.objects.new(nome, me); sc.collection.objects.link(o); o.location = lugar; return o
# corpo: tira tudo que sobrou dentro do círculo da roda
c = D.objects['corpo']; p = mundo(c); fora = np.zeros(len(p), bool)
for x, l in CUBO.values():
    fora |= (np.hypot(p[:, 0]-x, p[:, 2]-RP) < RP+.003) & (p[:, 1]*l > .60)
    fora |= (np.hypot(p[:, 0]-x, p[:, 2]-RP) < .335) & (p[:, 1]*l > .40)   # pinça antiga: o modelo pintou de vermelho aceso e ela brilhava por baixo do carro
b = bmesh.new(); b.from_mesh(c.data); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.where(fora)[0]], context='VERTS'); b.to_mesh(c.data); b.free(); print('corpo perdeu', int(fora.sum()), 'de', len(p))
# gomo bom do aro: lado do carro pra trás na roda dianteira direita (ali o recorte antigo pegou o raio inteiro)
o = D.objects['roda_dd']; p = mundo(o); q = np.c_[p[:, 0]-1.202, p[:, 1], p[:, 2]-.370]; r = np.hypot(q[:, 0], q[:, 2]); an = np.degrees(np.arctan2(q[:, 2], -q[:, 0])); t = 36.
ok = (r < .286) & (q[:, 1] < -.80); F = [tuple(f.vertices) for f in o.data.polygons if all(ok[i] for i in f.vertices)]; cen = np.array([q[list(f)].mean(0) for f in F]); ac = np.degrees(np.arctan2(cen[:, 2], -cen[:, 0])); F = [f for f, a in zip(F, ac) if -t <= a < t]
us = sorted({i for f in F for i in f}); ix = {i: k for k, i in enumerate(us)}; G = q[us]; F = [tuple(ix[i] for i in f) for f in F]; print('gomo', len(F), 'faces, y', G[:, 1].min().round(3), G[:, 1].max().round(3), 'raio', r[us].max().round(3))
yf = float(G[:, 1].min())                                                 # face de fora do aro (negativo = lado direito)
def copia(k, l):
    a = math.radians(72*k); ca, sa = math.cos(a), math.sin(a); v = np.c_[G[:, 0]*ca-G[:, 2]*sa, G[:, 1]*(-l), G[:, 0]*sa+G[:, 2]*ca]; return v, F, 1
red = mat('pinca', (.75, .02, .015), .30, 0.); aroc = mat('aro_claro', (.42, .43, .45), .30, 1.); disco = mat('disco', (.34, .34, .35), .32, 1.); preto = mat('fundo_preto', (.006, .006, .007), .9, 0.)
for k, (x, l) in CUBO.items():
    ye = l*(1.000 if k[0] == 'd' else 1.012); w = .27 if k[0] == 'd' else .31; Y = lambda d: ye-l*d                  # d = quanto pra dentro do carro
    for n in ('roda_', 'fundo_roda_'): D.objects.remove(D.objects[n+k])
    R = RP; tyre = [(.272, Y(.028)), (.285, Y(.010)), (.305, Y(.001)), (.325, Y(0)), (.345, Y(.008)), (R-.006, Y(.022)), (R-.001, Y(.040))]
    for s in (.30, .50, .70): d = w*s; tyre += [(R, Y(d-.005)), (R-.007, Y(d-.004)), (R-.007, Y(d+.004)), (R, Y(d+.005))]                # sulcos
    tyre += [(R-.001, Y(w-.040)), (R-.012, Y(w-.015)), (.32, Y(w)), (.275, Y(w-.02))]
    canal = [(.284, Y(.014)), (.288, Y(.020)), (.276, Y(.030)), (.272, Y(w-.02)), (.262, Y(w-.02)), (.262, Y(.05)), (.268, Y(.022))]; dc = [(.02, Y(.150)), (.205, Y(.150)), (.205, Y(.178)), (.02, Y(.178))]
    dy = abs(yf)-abs(ye)+.012; pr = [copia(j, l) for j in range(5)]; pr = [(np.c_[v[:, 0], v[:, 1]-l*dy, v[:, 2]], f, m) for v, f, m in pr]
    objeto('roda_'+k, [torno(tyre, 0), torno(canal, 1), torno(dc, 2, n=96)]+pr, [pneu, aroc, disco], (x, 0, RP))
    m = math.pi if k[0] == 'd' else 0.                                    # pinça atrás do eixo na frente, na frente do eixo atrás (como no modelo)
    objeto('fundo_roda_'+k, [torno([(.150, Y(.120)), (.238, Y(.120)), (.246, Y(.135)), (.246, Y(.200)), (.150, Y(.200))], 0, m-.52, m+.52, 24), torno([(.005, Y(w-.01)), (.362, Y(w-.01)), (.362, Y(w+.03)), (.005, Y(w+.03))], 1, n=64)], [red, preto], (x, 0, RP))
# assoalho preto: a textura do modelo tem manchas vermelhas embaixo, que o material lê como luz acesa e apareciam no reflexo do chão
c.data.materials.append(preto); p = mundo(c); me = c.data; n = len(me.polygons); N = np.empty(n*3, 'f4'); me.polygons.foreach_get('normal', N); N = N.reshape(-1, 3)@np.array(c.matrix_world)[:3, :3].T; N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
C = np.empty(n*3, 'f4'); me.polygons.foreach_get('center', C); C = C.reshape(-1, 3)@np.array(c.matrix_world)[:3, :3].T+np.array(c.matrix_world)[:3, 3]; mi = np.zeros(n, 'i4'); me.polygons.foreach_get('material_index', mi)
baixo = (C[:, 2] < .20) & (N[:, 2] < -.5) & (np.abs(C[:, 0]) < 1.95) & (np.abs(C[:, 1]) < .92); baixo |= (np.abs(C[:, 0]) < 1.72) & (np.abs(C[:, 1]) < .84) & (C[:, 2] < .42); mi[baixo] = len(me.materials)-1; me.polygons.foreach_set('material_index', mi); print('corpo: assoalho', int(baixo.sum()), 'faces')
D.orphans_purge(do_recursive=True); bpy.ops.wm.save_as_mainfile(filepath=SAI, copy=True); print('SALVO', SAI)
