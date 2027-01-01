import { Vector3, Color, MathUtils } from 'three'; import { sDe, hDe } from './tempo.js';
const { lerp, clamp } = MathUtils, V = (x, y, z) => new Vector3(x, y, z), C = (r, g, b) => new Color(r, g, b);
// A luz de cada hora (valores lineares). O sol nasce no azimute 80°, do lado do vale.
export const HORAS = [
  { h: 4.5, el: -16, zen: C(.006, .014, .042), hor: C(.020, .042, .100), glow: C(0, 0, 0), sol: C(0, 0, 0), amb: 1, est: 1, haze: .00007, exp: 1.5, lamp: 1, farol: 1 },
  { h: 5.3, el: -9, zen: C(.010, .028, .090), hor: C(.045, .095, .185), glow: C(.020, .010, .006), sol: C(0, 0, 0), amb: 1, est: .75, haze: .00007, exp: 1.45, lamp: 1, farol: 1 },
  { h: 5.9, el: -4, zen: C(.030, .068, .175), hor: C(.20, .22, .30), glow: C(.30, .11, .035), sol: C(0, 0, 0), amb: 1, est: .15, haze: .00006, exp: 1.25, lamp: .75, farol: 1 },
  { h: 6.25, el: .2, zen: C(.060, .140, .36), hor: C(.56, .37, .30), glow: C(1.15, .38, .07), sol: C(1.3, .48, .14), amb: .95, est: 0, haze: .00006, exp: 1.05, lamp: .35, farol: .8 },
  { h: 6.6, el: 5, zen: C(.055, .175, .54), hor: C(.70, .48, .36), glow: C(1.05, .42, .09), sol: C(3.1, 1.55, .62), amb: .9, est: 0, haze: .00006, exp: .95, lamp: 0, farol: .35 },
  { h: 7.5, el: 17, zen: C(.055, .19, .62), hor: C(.44, .62, .86), glow: C(.16, .11, .06), sol: C(3.6, 2.75, 1.85), amb: .95, est: 0, haze: .00005, exp: .88, lamp: 0, farol: 0 }
];
const suave = x => { x = clamp(x, 0, 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const linha = (k, p) => { let i = 0; while (i < k.length - 2 && p > k[i + 1][0]) i++; const a = k[i], b = k[i + 1]; return lerp(a[1], b[1], suave((p - a[0]) / (b[0] - a[0]))); };
const reta = (k, p) => { let i = 0; while (i < k.length - 2 && p > k[i + 1][0]) i++; const a = k[i], b = k[i + 1]; return lerp(a[1], b[1], clamp((p - a[0]) / (b[0] - a[0]), 0, 1)); };

// ---------- a subida, em números (p = 0..1 da rolagem) ----------
const TOPO = [[0, 1420], [.62, 1420], [.735, 1338], [.80, 1270], [1, 1262]], DENS = [[0, 0], [.455, 0], [.53, .030], [.70, .030], [.80, .020], [1, .020]], BRUMA = [[0, 0], [.47, 0], [.53, .035], [.62, .03], [.70, 0], [1, 0]];
// planos: recebem a base do carro (q = posição, f = frente, d = direita) e devolvem de onde e pra onde olhar
const carro = (o, l, fov, ex = {}) => b => ({ pos: b.v(o[0] * (b.ret ? ex.rx ?? 1 : 1), o[1], o[2] * (b.ret ? ex.rz ?? 1.25 : 1)), olha: b.v(...(b.ret && ex.lr || l)), fov: fov + (b.ret ? ex.rf ?? 10 : 0), ...ex });
const drone = (o, l, fov, ex = {}) => b => ({ pos: b.q.clone().add(V(...o).multiplyScalar(b.ret ? ex.rk ?? 1.35 : 1)), olha: b.q.clone().add(V(...l)), fov: fov + (b.ret ? 8 : 0), ...ex });
const fixo = (o, l, fov, r) => b => ({ pos: V(...(b.ret && r ? r[0] : o)), olha: V(...(b.ret && r ? r[1] : l)), fov: b.ret && r ? r[2] : fov });
export const PLANOS = [
  [0, 'serra', fixo([-1180, 1520, 420], [-905, 1150, 86], 50, [[-1180, 1540, 430], [-985, 1085, 80], 62])],
  [.045, 'serra', fixo([-1170, 1505, 405], [-905, 1150, 86], 50, [[-1170, 1525, 415], [-985, 1085, 80], 62])],
  [.085, 'vem', drone([-70, 210, 50], [0, 0, 0], 44, { rk: 1.15 })],
  [.125, 'atras', carro([1.2, 2.3, -9.5], [0, .9, 6], 42)],
  [.185, 'atras', carro([-.6, 1.5, -6.8], [0, .9, 6], 42)],
  [.245, 'roda', carro([-1.75, .42, -2.7], [-.35, .55, 3], 44, { rz: 1.15, rx: 1.1, folga: .3 })],
  [.315, 'frente', carro([-2.3, .95, 6.2], [0, .75, 0], 36)],
  [.385, 'cima', drone([20, 250, 60], [0, 0, 0], 44, { rk: 1.25 })],
  [.455, 'cima', drone([-10, 190, 45], [0, 0, 0], 44, { rk: 1.25 })],
  [.525, 'bruma', carro([-2.5, 1.3, 9], [0, .85, 0], 36)],
  [.595, 'bruma', carro([-1.1, 1.35, 6.4], [0, .8, 0], 36)],
  [.665, 'sobe', drone([-26, 62, 16], [0, 0, 0], 44, { rk: 1.1 })],
  [.735, 'fura', drone([-74, 58, 30], [52, -8, -18], 46, { rk: 1 })],
  [.815, 'mar', drone([-150, 70, 60], [160, -20, -46], 50, { rk: 1 })],
  [.90, 'mirante', carro([-4.4, 2.6, -8.2], [2.9, .9, 2], 40, { lr: [1.4, -.5, 1] })],
  [1, 'mirante', carro([-5.6, 2.5, -6.4], [3.5, .85, 1.9], 40, { lr: [1.1, -1.15, .6], rz: 1.5 })]
];
// quando a rolagem para, o Fusca segue devagar por uns metros, só nos trechos de estrada
const janela = p => suave((p - .06) / .06) * suave((.36 - p) / .05) + suave((p - .47) / .05) * suave((.66 - p) / .05);
export function cenas(p, M, asp, tempo) {
  const base = (s, sf = s) => { const q = M.naPista(s, 1.75), f = [8, 18, 30].reduce((v, e) => v.add(M.naPista(sf + e).sub(M.naPista(sf - e)).divideScalar(e)), V(0, 0, 0)).normalize(), d = V(-f.z, 0, f.x).normalize(); return { q, ret: asp < .8, v: (x, y, zz) => q.clone().addScaledVector(d, x).addScaledVector(f, zz).add(V(0, y, 0)) }; };
  const em = p => clamp(sDe(p) + (M.embalo || 0) * janela(p), 0, M.tam - 4), s = em(p), b = base(s), q = b.q;
  let i = 0; while (i < PLANOS.length - 2 && p > PLANOS[i + 1][0]) i++; const A = PLANOS[i], B = PLANOS[i + 1], t0 = clamp((p - A[0]) / (B[0] - A[0]), 0, 1), k = suave(t0), preso = z => 'atras roda frente bruma mirante'.includes(z[1]), livre = preso(A) !== preso(B),
    // indo de perto do carro pro drone (ou voltando), a câmera não gira junto com a curva
    x = A[2](livre && preso(A) ? base(s, em(A[0])) : b), y = B[2](livre && preso(B) ? base(s, em(B[0])) : b);
  // a câmera voa em volta do carro (distância, giro e altura), nunca em linha reta por dentro dele
  const esf = (v, c) => { const o = v.pos.clone().sub(c), r = o.length(); return [Math.log(r), Math.atan2(o.x, o.z), Math.asin(o.y / r)]; }, volta = a => Math.atan2(Math.sin(a), Math.cos(a));
  const b0 = base(em(A[0])), b1 = livre && preso(B) ? base(em(A[0]), em(B[0])) : b0, ga = volta(esf(B[2](b1), b0.q)[1] - esf(A[2](b0), b0.q)[1]), ea = esf(x, q), eb = esf(y, q), dg = ga + volta(eb[1] - ea[1] - ga);
  const R = Math.exp(lerp(ea[0], eb[0], k)), g = ea[1] + dg * k + (M.giro || 0), // subir: primeiro ganha altura; descer: só baixa no fim (não raspa no barranco)
    ke = eb[2] - ea[2] > .3 ? suave(Math.min(1, t0 * 1.9)) : ea[2] - eb[2] > .35 ? suave(Math.max(0, t0 * 1.7 - .7)) : k, e = lerp(ea[2], eb[2], ke), pos = V(Math.sin(g) * Math.cos(e), Math.sin(e), Math.cos(g) * Math.cos(e)).multiplyScalar(R).add(q);
  const olha = q.clone().addScaledVector(x.olha.clone().sub(q), (1 - k) * Math.min(1, R / Math.exp(ea[0]))).addScaledVector(y.olha.clone().sub(q), k * Math.min(1, R / Math.exp(eb[0])));
  const r = { s, h: hDe(p), onda: M.onda ?? 9999, farol: 1, fov: lerp(x.fov, y.fov, k), pos, olha, folga: lerp(x.folga ?? 1, y.folga ?? 1, k), plano: k < .5 ? A[1] : B[1], nuv: [reta(TOPO, p), 15, reta(DENS, p), 120], bruma: reta(BRUMA, p) };
  // câmera na mão, bem de leve
  r.pos.y += Math.sin(tempo * .7) * .012; r.pos.x += Math.sin(tempo * .53 + 1) * .012; return r;
}
