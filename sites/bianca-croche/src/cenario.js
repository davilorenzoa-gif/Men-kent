import * as T from 'three';
import { la, casca, elips, V, tuboLa, geoPA, geoV } from './pontos.js';
// "Bianca" num traço só (letra de mão)
const N = [[.62, 1.55], [.5, 1.05], [.4, .5], [.3, .04], [.26, .5], [.36, 1.1], [.52, 1.7], [.86, 2.02], [1.22, 1.86], [1.2, 1.4], [.86, 1.12], [.6, 1.06], [.98, 1.06], [1.36, .78], [1.32, .28], [.92, -.03], [.5, .04], [.42, .26], [.72, .3], [1.2, .1], [1.6, .3], [1.78, .72], [1.86, 1.0], [1.98, .96], [1.98, .5], [2.02, .08], [2.16, .06], [2.36, .4], [2.62, .86], [3.0, 1.0], [3.16, .86], [2.86, 1.03], [2.5, .8], [2.44, .3], [2.7, .0], [3.02, .24], [3.13, .8], [3.2, .95], [3.29, .86], [3.29, .4], [3.38, .05], [3.54, .12], [3.7, .5], [3.8, .92], [3.9, .98], [3.95, .8], [3.93, .3], [3.95, .02], [4.05, .1], [4.1, .55], [4.2, .96], [4.46, .9], [4.52, .46], [4.58, .08], [4.8, .06], [4.98, .4], [5.24, .84], [5.6, 1.0], [5.72, .8], [5.46, 1.02], [5.12, .76], [5.08, .28], [5.36, .0], [5.72, .12], [5.98, .5], [6.22, .86], [6.6, 1.0], [6.76, .86], [6.46, 1.03], [6.1, .8], [6.04, .3], [6.3, .0], [6.62, .24], [6.73, .8], [6.8, .95], [6.89, .86], [6.89, .4], [6.98, .05], [7.2, .1], [7.5, .42]];
export function fazNome(cor) {
  const uDedo = { value: new T.Vector2(99, 99) }, uPuxa = { value: new T.Vector2() }, uRaio = { value: .7 };
  const mat = la({ a: cor, inst: false, fio: { uDedo, uPuxa, uRaio } });
  const cru = new T.CatmullRomCurve3(N.map(([x, y], i) => V(x - 3.9, y - .95, .085 * Math.sin(i * 1.9))), false, 'centripetal').getSpacedPoints(640);
  const pts = cru.map((_, i) => { const q = V(0, 0, 0); let w = 0; for (let k = -7; k <= 7; k++) { const p = cru[Math.min(640, Math.max(0, i + k))], g = Math.exp(-k * k / 11); q.addScaledVector(p, g); w += g; } return q.multiplyScalar(1 / w); }).filter((_, i) => i % 3 === 0 || i === 640);
  const grupo = new T.Group(), t = tuboLa(pts, .098, innerWidth < 700 ? 720 : 1000, mat, 10, 11, 7); t.mesh.castShadow = true; grupo.add(t.mesh);
  const sm = new T.Mesh(t.mesh.geometry, new T.MeshBasicMaterial({ color: '#8f78d6', transparent: true, opacity: .42 })); sm.position.set(.09, -.13, -.35); sm.frustumCulled = false; grupo.add(sm);
  // o pingo do i é um botão
  const bt = new T.Group(), mb = new T.MeshPhongMaterial({ color: '#f0617e', shininess: 70, specular: '#ffb8c6' });
  const sh = new T.Shape(); sh.absarc(0, 0, .2, 0, 7); for (const [x, y] of [[.06, .06], [-.06, .06], [.06, -.06], [-.06, -.06]]) { const h = new T.Path(); h.absarc(x, y, .03, 0, 7); sh.holes.push(h); }
  const disco = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: true, bevelSize: .025, bevelThickness: .025, bevelSegments: 3, curveSegments: 28 }), mb), aro = new T.Mesh(new T.TorusGeometry(.19, .035, 10, 36), mb); aro.position.z = .06;
  const cruz = la({ a: '#fff1df', inst: false, fio: { uDedo: { value: new T.Vector2(99, 99) }, uPuxa: { value: new T.Vector2() }, uRaio } });
  bt.add(disco, aro, tuboLa([V(-.06, -.06, .02), V(0, 0, .1), V(.06, .06, .02)], .022, 8, cruz, 6, 20).mesh, tuboLa([V(-.06, .06, .02), V(0, 0, .1), V(.06, -.06, .02)], .022, 8, cruz, 6, 20).mesh); bt.position.set(1.98 - 3.9, 1.5 - .95, .05); grupo.add(bt);
  const tampa = new T.Mesh(new T.SphereGeometry(.1, 16, 12), la({ a: cor, inst: false, escuro: .96 })); grupo.add(tampa);
  return { grupo, tampa, ...t, mat, botao: bt, uDedo, uPuxa, uRaio };
}
// fio que muda de forma todo quadro
export function fioVivo(mat, raio = .05, seg = 44, rad = 6) {
  const n = (seg + 1) * (rad + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), ply = new Float32Array(n), idx = [];
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('aPly', new T.BufferAttribute(ply, 1)); g.setIndex(idx);
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; const c = new T.CubicBezierCurve3(V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)), p = V(0, 0, 0), t = V(0, 0, 0), b = V(0, 0, 0), m = V(0, 0, 0);
  return { mesh, c, de(P0, P1, P2, P3) { c.v0.copy(P0); c.v1.copy(P1); c.v2.copy(P2); c.v3.copy(P3); const L = P0.distanceTo(P3) * 1.15; let k = 0;
    for (let i = 0; i <= seg; i++) { c.getPoint(i / seg, p); c.getTangent(i / seg, t); b.set(-t.y, t.x, 0.0001).normalize(); m.crossVectors(t, b).normalize(); for (let j = 0; j <= rad; j++, k++) { const a = j / rad * 6.2832, x = Math.cos(a), y = Math.sin(a), nx = b.x * x + m.x * y, ny = b.y * x + m.y * y, nz = b.z * x + m.z * y; pos[k * 3] = p.x + nx * raio; pos[k * 3 + 1] = p.y + ny * raio; pos[k * 3 + 2] = p.z + nz * raio; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz; ply[k] = 3 * a - i / seg * L * 14; } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.aPly.needsUpdate = true; } };
}
export function fazNovelo(mat) {
  const g = new T.Group(), pts = []; const e = new T.Euler(), q = new T.Quaternion(); const voltas = 46;
  for (let i = 0; i <= voltas * 14; i++) { const t = i / 14, k = t / voltas; e.set(t * .37 + Math.floor(t / 8) * .9, Math.floor(t / 8) * 1.3 + t * .06, 0); q.setFromEuler(e); const a = t * 6.2832; pts.push(V(Math.cos(a), Math.sin(a), .24 * Math.sin(t * 2.4)).normalize().multiplyScalar(.86 + .1 * k + .05 * Math.sin(t * 5)).applyQuaternion(q)); }
  const m = tuboLa(pts, .085, 1500, mat, 6, 9).mesh; m.castShadow = true; g.add(m); const miolo = new T.Mesh(new T.SphereGeometry(.86, 24, 16), la({ a: '#fff1df', inst: false, escuro: .35 })); g.add(miolo); g.userData.miolo = miolo; return g;
}
export function fazAgulha() {
  const g = new T.Group(), met = new T.MeshPhongMaterial({ color: '#f3b64b', shininess: 90, specular: '#fff3cf' }), cabo = new T.MeshPhongMaterial({ color: '#f0617e', shininess: 60, specular: '#ffc2cf' });
  const tubo = (pts, r, m, n = 24) => { const k = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, 12), m); g.add(k); return k; };
  tubo([V(0, .1, 0), V(0, .8, 0), V(0, 1.7, 0)], .055, met); tubo([V(0, .14, 0), V(0, .02, 0), V(-.05, -.05, 0), V(-.11, -.02, 0), V(-.125, .05, 0)], .042, met);
  const pt = new T.Mesh(new T.SphereGeometry(.042, 12, 10), met); pt.position.set(-.125, .055, 0); g.add(pt);
  tubo([V(0, 1.2, 0), V(0, 1.8, 0), V(0, 2.5, 0)], .1, cabo); for (const y of [1.2, 2.5]) { const s = new T.Mesh(new T.SphereGeometry(.1, 16, 12), cabo); s.position.y = y; g.add(s); }
  return g;
}
// coberta: 12 quadradinhos da vovó
export const LADO = .96;
export function fazColcha(cols) {
  const PAL = ['#ff9db0', '#ffd873', '#a4e0c0', '#9fcdf7', '#fff1df', '#f0617e'], rows = 12 / cols;
  const M = [], anel = [], sx = [], q = new T.Quaternion(), up = V(0, 0, 1);
  const pt = (x, y, ang, w, h, r, z = 0) => { q.setFromAxisAngle(up, ang); M.push(new T.Matrix4().compose(V(x, y, z), q, V(w, h, .085))); anel.push(r); };
  for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832; pt(Math.cos(a) * .062, Math.sin(a) * .062, a - 1.57, .07, .1, 0, .03); }
  for (let r = 1; r <= 3; r++) { const h = .055 + r * .108; for (let s = 0; s < 4; s++) { const ang = s * 1.5708; for (let c = 0; c <= r; c++) { const u = (c / r * 2 - 1) * h; const canto = c === 0 || c === r;
    if (c === r) continue; for (let k = -1; k <= 1; k++) { let x, y, an; if (canto) { an = ang + .785 + k * .5; x = -h * .98 - Math.sin(an) * .0; y = h * .98; const dx = -Math.sin(an), dy = Math.cos(an); x = -h * .86 + dx * .055 * 1; y = h * .86 + dy * .055 * 1; an = .785 + k * .5; x = -h * .88 - Math.sin(an) * .07; y = h * .88 + Math.cos(an) * .07; } else { an = -k * .28; x = u + k * .046; y = h; } const ca = Math.cos(ang), sa = Math.sin(ang); pt(x * ca - y * sa, x * sa + y * ca, an + ang, .072, .118, r, .012 * (3 - r) / 3); } } } }
  const nb = 15, hb = LADO / 2 - .035; for (let s = 0; s < 4; s++) for (let i = 0; i < nb; i++) { const u = (i / nb * 2 - 1) * hb, a = s * 1.5708; pt(u * Math.cos(a) - hb * Math.sin(a), u * Math.sin(a) + hb * Math.cos(a), a - 1.57, .05, .05, 4, .01); }
  const mk = (geo, sel) => { const id = anel.map((r, i) => i).filter(i => sel(anel[i])); const g = new T.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setAttribute('aOrd', new T.InstancedBufferAttribute(new Float32Array(id.map((_, i) => i)), 1)); g.setAttribute('aRosa', new T.InstancedBufferAttribute(new Float32Array(id.map(i => (anel[i] === 2 || anel[i] === 0 ? 1 : 0))), 1)); return [g, id.map(i => M[i])]; };
  const [gm, mm] = mk(geoPA, r => r < 4), [gb, mbb] = mk(geoV, r => r === 4), uCobre = { value: 0 }, uAba = { value: 0 }, uVoo = { value: 0 }, uMeio = { value: 0 }, uManta = { value: new T.Matrix4() }, colcha = { uCobre, uAba, uVoo, uMeio, uManta };
  const borda = la({ a: '#fff6ea', colcha }), grupo = new T.Group(), quad = [], fundoG = new T.PlaneGeometry(LADO * 1.0, LADO * 1.0, 10, 10);
  for (let i = 0; i < 12; i++) { const ka = ((i % cols) * 2 + Math.floor(i / cols) * 3) % 5, a = PAL[ka], b = PAL[(ka === 0 ? [4, 2, 1] : ka === 4 ? [5, 3, 0] : [4, 5, 0])[(i * 7) % 3]]; const g = new T.Group();
    const m1 = new T.InstancedMesh(gm, la({ a, b, colcha }), mm.length); mm.forEach((m, k) => m1.setMatrixAt(k, m)); const m2 = new T.InstancedMesh(gb, borda, mbb.length); mbb.forEach((m, k) => m2.setMatrixAt(k, m));
    const f = new T.Mesh(fundoG, la({ a, inst: false, colcha, escuro: .72, lado: T.DoubleSide })); f.position.z = -.03 - i * .0012; for (const m of [m1, m2, f]) { m.frustumCulled = false; m.receiveShadow = true; g.add(m); }
    g.userData = { x: ((i % cols) - (cols - 1) / 2) * LADO, y: -(Math.floor(i / cols) + .5) * LADO, cor: a, pulo: 0, v: 0 }; grupo.add(g); quad.push(g); }
  return { grupo, quad, uCobre, uAba, uVoo, uMeio, uManta, cols, rows };
}
export function fazCeu() {
  const g = new T.Group(), nuvem = new T.Group(), mob = new T.Group(); const mat = la({ a: '#ffffff', b: '#ffffff' }), fr = la({ a: '#f3ecff', inst: false, escuro: .75 });
  for (const [x, y, z, r] of [[0, .2, -1.0, 1.5], [-1.55, .1, -.95, 1.15], [1.55, .15, -.95, 1.2], [-2.5, -.75, -.85, .95], [2.5, -.7, -.85, 1.0], [-1.3, -1.35, -.85, 1.3], [1.3, -1.35, -.85, 1.3]]) { const c = casca({ f: elips(r, r * .86, r * .62), w: .27, mat, forro: fr }); c.dentro.castShadow = false; c.grupo.position.set(x, y, z); nuvem.add(c.grupo); }
  const am = la({ a: '#ffd873', b: '#fff1df' }), af = la({ a: '#ffd873', inst: false, escuro: .6 }), mf = new T.LineBasicMaterial({ color: '#fff1df', transparent: true, opacity: .55 }), pend = [];
  const pendura = (o, x, y, z, s) => { const p = new T.Group(); p.position.set(x, y + 6, z); o.position.y = -6; o.scale.setScalar(s); const l = new T.Line(new T.BufferGeometry().setFromPoints([V(0, 0, 0), V(0, -6 + s * .8, 0)]), mf); p.add(o, l); mob.add(p); pend.push(p); return p; };
  const lua = casca({ mat: am, forro: af, w: .15, f: (a, v) => { const t = -2.15 + v * 4.3, r = .36 * Math.pow(Math.sin(v * Math.PI), .8) + .001; const R = .72; const cx = -(R + r * Math.cos(a) * 1) * Math.cos(t), cy = (R + r * Math.cos(a)) * Math.sin(t); return V(cx, cy, r * .8 * Math.sin(a)); } });
  g.add(nuvem, mob); g.userData = { nuvem, mob, pend };
  const L = new T.Group(); L.add(lua.grupo); L.rotation.z = -.35; pendura(L, 0, 0, 0, 1); 
  const st = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 + 1.5708, r = i % 2 ? .52 : 1; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const sg = new T.ExtrudeGeometry(st, { depth: .12, bevelEnabled: true, bevelSize: .2, bevelThickness: .24, bevelSegments: 5, curveSegments: 4 }); sg.center(); const cores = ['#ff9db0', '#fff1df', '#a4e0c0', '#ffd873', '#9fcdf7', '#ff9db0'];
  for (let i = 0; i < 6; i++) { const e = new T.Mesh(sg, new T.MeshLambertMaterial({ color: cores[i] })); pendura(e, 0, 0, -.4 - (i % 3) * .5, .2); }
  return g;
}
