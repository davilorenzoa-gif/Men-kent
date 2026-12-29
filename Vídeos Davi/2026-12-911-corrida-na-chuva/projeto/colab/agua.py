"""Gotas de verdade saindo dos pneus + chuva caindo, pra placa de vídeo. Cada gota segue uma fórmula (nasce no pneu, freia no ar, cai), então qualquer quadro sai sozinho e nada pula.
Ideia estudada no rallybench-film (MIT); código nosso. Uso na cena: agua.poe(bpy, sc, pista, estado, t, cam_pos)"""
import numpy as np, math, os
QTD = float(os.environ.get('GOTAS', '1')); POOL = {}
def pistas(s, d, RETA=700., RAIO=95., ARCO=math.radians(120)):
    h = np.clip((s-RETA)/RAIO, 0, ARCO); x = np.minimum(s, RETA)+RAIO*np.sin(h); y = RAIO-RAIO*np.cos(h); r = np.maximum(s-RETA-RAIO*ARCO, 0); x = x+np.cos(h)*r; y = y+np.sin(h)*r
    return x-np.sin(h)*d, y+np.cos(h)*d
def pneus(estado, t, vida=.75, taxa=240000):
    P, V, R = [], [], []
    for c in (0, 1):
        for w, (dx, y) in enumerate(((-1.285, -.76), (-1.285, .76), (1.095, -.76), (1.095, .76))):
            tx = taxa*(1 if dx < 0 else .45)*QTD; k0 = int((t-vida)*tx); k = np.arange(k0, int(t*tx)); r = np.random.default_rng(977*c+31*w).random((800011, 8))[k % 800011]; tb = k/tx; a = t-tb
            ts = np.linspace(t-vida, t, 13); e = [estado(float(q))[c] for q in ts]; e2 = estado(float(t)+.01)[c]; s0 = np.interp(tb, ts, [q[0] for q in e]); d0 = np.interp(tb, ts, [q[1] for q in e]); vc = (e2[0]-e[-1][0])/.01
            lam = .55+.45*np.sin(tb*61+w*2.1+np.sin(tb*23)*2)*np.sin(tb*17+c); m = r[:, 7] < .25+.75*lam                 # a água sai em lençóis, não em pó
            lado = np.sign(y); baixo = r[:, 6] < .38                                                                    # 38% abre rente ao chão, pros lados
            vs = vc*np.where(baixo, .06+.16*r[:, 0], .12+.30*r[:, 0]); vz = np.where(baixo, .3+1.5*r[:, 1], .6+5.2*r[:, 1]**1.6); vd = np.where(baixo, lado*(1.2+5.*r[:, 2]), (r[:, 2]+r[:, 3]-1)*2.4+lado*.5)
            rd = .00045+.0021*r[:, 4]**3.2; kd = .0052/rd**.72; kd = np.clip(kd, .5, 6.5)
            def lugar(a_): g_ = (1-np.exp(-kd*a_))/kd; x, y_ = pistas(s0+dx+vs*g_, d0+y+(r[:, 5]-.5)*.26+vd*g_); z = .02+(vz+9.81/kd)*g_-9.81/kd*a_; return np.stack([x, y_, z], 1)
            p = lugar(a); v = (p-lugar(np.maximum(a-.001, 0)))/.001; m &= (p[:, 2] > .004) & (a > .002); P.append(p[m]); V.append(v[m]); R.append(rd[m]*3.1)                  # cada ponto vale pelas vizinhas pequenas demais pra simular
    return map(np.concatenate, (P, V, R))
def chuva(t, c, alvo, dens=110):
    r = np.random.default_rng(5); B = np.array((18., 18., 7.)); n = int(B.prod()*dens*QTD); u = r.random((n, 3)); rd = .0005+.0007*r.random(n)**2; v = np.stack([r.normal(1.2, .25, n), r.normal(.4, .25, n), -(5.5+3.5*rd/.0012)], 1)
    f = np.array(alvo)-np.array(c); f /= np.linalg.norm(f); lo = np.array(c)+f*7.5-B/2; lo[2] = 0; p = lo+np.mod(u*B+v*t-lo, B); return p, v, rd*1.8
def material(bpy, nome, claro):
    m = bpy.data.materials.new(nome); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links; n.clear(); N = lambda q: n.new('ShaderNode'+q); o = N('OutputMaterial'); g = N('BsdfGlass'); g.inputs['IOR'].default_value = 1.33; g.inputs['Roughness'].default_value = 0
    a, b, tp, lp = N('BsdfTranslucent'), N('BsdfDiffuse'), N('BsdfTransparent'), N('LightPath'); [setattr(x.inputs[0], 'default_value', (claro*1.5, claro*1.5, claro*1.5, 1)) for x in (a, b)]; x1, x2, x3 = N('MixShader'), N('MixShader'), N('MixShader'); x1.inputs[0].default_value = .4; x2.inputs[0].default_value = .62
    l.new(a.outputs[0], x1.inputs[1]); l.new(b.outputs[0], x1.inputs[2]); l.new(g.outputs[0], x2.inputs[1]); em, ad = N('Emission'), N('AddShader'); em.inputs[0].default_value = (.66, .61, .62, 1); em.inputs[1].default_value = float(os.environ.get('LUZ_AGUA', '1.0')); l.new(x1.outputs[0], ad.inputs[0]); l.new(em.outputs[0], ad.inputs[1]); l.new(ad.outputs[0], x2.inputs[2]);   # luz que a água espalha pra frente mx = N('Math'); mx.operation = 'MAXIMUM'; l.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); l.new(lp.outputs['Is Diffuse Ray'], mx.inputs[1]); l.new(mx.outputs[0], x3.inputs[0]); l.new(x2.outputs[0], x3.inputs[1]); l.new(tp.outputs[0], x3.inputs[2]); l.new(x3.outputs[0], o.inputs['Surface']); return m
def nuvem(bpy, sc, nome, p, v, r, claro):
    """pontos -> gotas redondas por Geometry Nodes (a velocidade de cada uma vira o risco do movimento)"""
    if nome not in POOL:
        o = bpy.data.objects.new(nome, bpy.data.meshes.new(nome)); sc.collection.objects.link(o); g = bpy.data.node_groups.new(nome, 'GeometryNodeTree'); g.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry')
        N = g.nodes.new; e, sa, mp, na, sm = N('NodeGroupInput'), N('NodeGroupOutput'), N('GeometryNodeMeshToPoints'), N('GeometryNodeInputNamedAttribute'), N('GeometryNodeSetMaterial'); na.data_type = 'FLOAT'; na.inputs['Name'].default_value = 'raio'; sm.inputs['Material'].default_value = material(bpy, nome, claro)
        L = g.links.new; L(e.outputs[0], mp.inputs['Mesh']); L(na.outputs[0], mp.inputs['Radius']); L(mp.outputs[0], sm.inputs[0]); L(sm.outputs[0], sa.inputs[0]); o.modifiers.new('g', 'NODES').node_group = g; POOL[nome] = o
    o = POOL[nome]; velha = o.data; me = bpy.data.meshes.new(nome); me.vertices.add(len(p)); me.vertices.foreach_set('co', np.asarray(p, 'f4').ravel())
    me.attributes.new('raio', 'FLOAT', 'POINT').data.foreach_set('value', np.asarray(r, 'f4')); me.attributes.new('velocity', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', np.asarray(v, 'f4').ravel()); o.data = me; bpy.data.meshes.remove(velha)
AJUSTE = {1: (.7, .6, 2.6), 6: (.75, .6, 2.6)}                          # cena: (água que sobra, chuva que sobra, distância livre na frente da lente). Nestas a câmera anda dentro da água do outro carro
def poe(bpy, sc, estado, t, c, alvo, pl=0):
    qa, qc, perto = AJUSTE.get(pl, (1., .7, 1.4)); c = np.array(c); e = estado(t+.01)[2]-estado(t)[2]; eixo = np.array(tuple(e)); an = np.linalg.norm(eixo); eixo = eixo/an if an > .02 else None
    def sobra(p, q, sem):
        """tira o que está colado na lente e, em volta do ponto pra onde a câmera corre (ali as gotas viram estrela), deixa só um pouco"""
        d = p-c; r = np.linalg.norm(d, axis=1); k = q*np.clip((r-perto)/3., 0, 1)
        if eixo is not None: a = np.degrees(np.arccos(np.clip(np.abs(d@eixo)/np.maximum(r, 1e-6), 0, 1))); k = k*np.clip((a-1.2)/6., .0, 1) if pl in (1, 6) else k
        return ((np.arange(len(p))*.6180339887) % 1) < k
    p, v, r = pneus(estado, t); m = sobra(p, qa, 1); nuvem(bpy, sc, 'gotas_pneu', p[m], v[m], r[m], .93)
    q, w, rr = chuva(t, c, alvo); k = sobra(q, qc, 2); nuvem(bpy, sc, 'chuva', q[k], w[k], rr[k]*.75, .9); print('gotas', int(m.sum()), 'chuva', int(k.sum()), flush=True)
