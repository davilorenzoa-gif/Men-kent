import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import LETRAS from './letras.json';

export const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (a, b, x) => { const t = lim((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
export function sorte(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k;
  const a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), c = h * h * (3 - 2 * h), L = mix;
  return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b),
    L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c);
}
const cor = (g, c) => { const k = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const solta = g => { const o = g.index ? g.toNonIndexed() : g; o.deleteAttribute('uv'); return o; };
const junta = l => mergeGeometries(l.map(solta));
const mv = (g, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));

// ---------- a bosta ----------
export function geoBosta(det = 20, amp = .16, freq = 2.1, semente = 0) {
  let g = new THREE.IcosahedronGeometry(1, det); const p = g.attributes.position, c = new Float32Array(p.count * 3), v = new THREE.Vector3();
  const A = new THREE.Color('#3b1d0c'), B = new THREE.Color('#7d4a1f'), C = new THREE.Color('#a9743a'), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const x = v.x + semente, y = v.y + semente * 2, z = v.z;
    const n = ruido(x * freq + 9, y * freq + 9, z * freq + 9), m = ruido(x * 7 + 3, y * 7 + 3, z * 7 + 3), f = ruido(x * 26, y * 9, z * 26);
    v.multiplyScalar(1 + (n - .5) * amp * 2 + (m - .5) * amp * .7 + (f - .5) * amp * .22); p.setXYZ(i, v.x, v.y, v.z);
    k.copy(A).lerp(B, lim(n * .5 + m * .7 - .1)).lerp(C, f > .74 ? .55 : 0).toArray(c, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  // normais lisas mesmo sem índice
  const mapa = new Map(); g.computeVertexNormals(); const q = g.attributes.normal, ch = i => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
  for (let i = 0; i < p.count; i++) { const s = ch(i); if (!mapa.has(s)) mapa.set(s, new THREE.Vector3()); mapa.get(s).add(v.fromBufferAttribute(q, i)); }
  for (let i = 0; i < p.count; i++) { v.copy(mapa.get(ch(i))).normalize(); q.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
export function palhas(n, r, rnd) {
  const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(.011, .008, 1, 5), new THREE.MeshStandardMaterial({ color: '#e2b562', roughness: .8 }), n), o = new THREE.Object3D(), d = new THREE.Vector3(), t = new THREE.Vector3();
  for (let i = 0; i < n; i++) { d.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); t.set(rnd() - .5, rnd() - .5, rnd() - .5).cross(d).normalize().addScaledVector(d, (rnd() - .35) * .7).normalize();
    o.position.copy(d).multiplyScalar(r); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), t); o.scale.set(1, .16 + rnd() * .3, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  return m;
}
// ---------- letras ----------
export function geoLetra(c, H, sx) {
  const L = LETRAS[c], sp = new THREE.ShapePath();
  for (const k of L.c) k[0] === 'M' ? sp.moveTo(k[1], k[2]) : k[0] === 'L' ? sp.lineTo(k[1], k[2]) : k[0] === 'Q' ? sp.quadraticCurveTo(k[1], k[2], k[3], k[4]) : k[0] === 'C' ? sp.bezierCurveTo(k[1], k[2], k[3], k[4], k[5], k[6]) : 0;
  // o furo é o contorno que cai dentro do maior
  const sh = sp.subPaths.map(s => s.getPoints(10)).filter(p => p.length > 3), area = p => Math.abs(THREE.ShapeUtils.area(p));
  sh.sort((a, b) => area(b) - area(a)); const fora = new THREE.Shape(sh[0]); sh.slice(1).forEach(p => fora.holes.push(new THREE.Path(p)));
  const g = new THREE.ExtrudeGeometry(fora, { depth: .1, bevelEnabled: true, bevelThickness: .055, bevelSize: .03, bevelOffset: -.018, bevelSegments: 6, curveSegments: 10 });
  const e = H / L.h; g.translate(-L.w / 2, 0, -.05); g.scale(e * sx, e, e); g.computeVertexNormals(); g.userData.w = L.w * e * sx; return g;
}
// ---------- jardim ----------
export function geoFlor(petala, miolo = '#ffc527', n = 6) {
  const l = [cor(mv(new THREE.CylinderGeometry(.018, .025, .7, 5), 0, .35, 0), '#3f8f2c'), cor(mv(new THREE.SphereGeometry(.1, 8, 6), .09, .25, 0, 1.3, .3, .6, 0, 0, .5), '#4fa534')];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283; l.push(cor(mv(new THREE.SphereGeometry(.13, 7, 4), Math.cos(a) * .15, .72, Math.sin(a) * .15, 1.05, .34, .72, 0, -a, .25), petala)); }
  l.push(cor(mv(new THREE.SphereGeometry(.085, 8, 6), 0, .75, 0, 1, .7, 1), miolo)); return junta(l);
}
export function geoTufo(c1, c2) { const l = []; for (let i = 0; i < 6; i++) { const a = i * 1.05; l.push(cor(mv(new THREE.ConeGeometry(.035, .5 + (i % 3) * .13, 4), Math.cos(a) * .07, .24, Math.sin(a) * .07, 1, 1, 1, Math.sin(a) * .35, 0, -Math.cos(a) * .35), i % 2 ? c1 : c2)); } return junta(l); }
export function geoArvore(c1, c2, tronco = '#6b3d1e') {
  const l = [cor(mv(new THREE.CylinderGeometry(.09, .16, 1.2, 7), 0, .6, 0), tronco)];
  [[0, 1.75, 0, .78], [.5, 1.45, .1, .52], [-.48, 1.5, .12, .55], [.05, 1.5, .5, .5], [0, 1.45, -.48, .5], [.2, 2.2, .05, .48]].forEach((b, i) => l.push(cor(mv(new THREE.IcosahedronGeometry(1, 2), b[0], b[1], b[2], b[3], b[3] * .88, b[3]), i % 2 ? c1 : c2)));
  const g = junta(l); return g;
}
export function geoPedra() { return cor(solta(mv(new THREE.IcosahedronGeometry(.3, 1), 0, .1, 0, 1.2, .7, .9)), '#a8643f'); }
export function nuvem(rnd) { return junta([[0, .5, 0, 1.35], [-1.25, .1, .1, .95], [1.3, .15, 0, 1.05], [-.55, .95, -.2, .95], [.75, .85, .2, .9], [-2.15, -.15, 0, .6], [2.25, -.12, .1, .62], [0, 0, .5, 1]].map(b => mv(new THREE.SphereGeometry(1, 20, 14), b[0], b[1], b[2], b[3], b[3] * .82, b[3] * .8))); }

export function girassol() {
  const g = new THREE.Group(), std = (c, r = .7) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
  const curva = new THREE.CatmullRomCurve3([[0, 0, 0], [.12, 1, 0], [-.06, 2.1, .02], [0, 3, .1]].map(a => new THREE.Vector3(...a)));
  const caule = new THREE.Mesh(new THREE.TubeGeometry(curva, 24, .1, 10), std('#4b9a2f')); g.add(caule);
  const cab = new THREE.Group(); cab.position.set(0, 3, .12); cab.rotation.x = .35; g.add(cab); const pets = [];
  for (let c = 0; c < 2; c++) for (let i = 0; i < 16; i++) { const a = (i + c * .5) / 16 * 6.283, p = new THREE.Group(), m = new THREE.Mesh(new THREE.SphereGeometry(.36, 12, 8), std(c ? '#ffb400' : '#ffd02e', .55)); m.scale.set(1.25, .5, .16); m.position.x = .86 - c * .1; p.add(m); p.rotation.z = a; p.position.z = -c * .07; m.castShadow = true; cab.add(p); pets.push(p); }
  const mio = new THREE.Mesh(geoBosta(12, .07, 5), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 })); mio.scale.set(.62, .62, .26); mio.castShadow = true; cab.add(mio);
  const folhas = [[1, .9], [-1, 1.5]].map(([s, y]) => { const f = new THREE.Mesh(new THREE.SphereGeometry(.5, 12, 8), std('#5db338')); f.scale.set(1.1, .14, .55); f.position.set(s * .55, y, 0); f.rotation.z = s * .45; f.castShadow = true; g.add(f); return f; });
  caule.castShadow = true;
  g.userData.abre = t => { const e = t <= 0 ? .0001 : t; g.scale.setScalar(Math.max(.0001, suave(0, .55, e) * 1.15)); const o = suave(.4, 1, t); pets.forEach((p, i) => { p.children[0].scale.x = 1.25 * mix(.15, 1, lim(o * 1.6 - i / 32 * .6)); p.children[0].rotation.y = -1.1 * (1 - o); }); cab.rotation.z = (1 - o) * 1.2; };
  return g;
}
export function minhoca() {
  const g = new THREE.Group(), c = new THREE.CatmullRomCurve3([[-.55, -.25, 0], [-.52, .3, 0], [-.3, .72, .02], [.05, .62, .1], [.2, .36, .2], [.42, .42, .28], [.52, .74, .3]].map(a => new THREE.Vector3(...a)));
  const geo = new THREE.TubeGeometry(c, 130, .135, 18), p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, k = [], A = new THREE.Color('#e8798f'), B = new THREE.Color('#c9546f'), D = new THREE.Color('#f7a8b4'), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const t = u.getX(i), a = Math.sin(t * 150) * .5 + .5, cinta = t > .34 && t < .44, r = a * .014 + (cinta ? .022 : 0); p.setXYZ(i, p.getX(i) + n.getX(i) * r, p.getY(i) + n.getY(i) * r, p.getZ(i) + n.getZ(i) * r); q.copy(B).lerp(A, a); if (cinta) q.lerp(D, .8); k.push(q.r, q.g, q.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); geo.computeVertexNormals();
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .4, clearcoat: .4 }), corpo = new THREE.Mesh(geo, m); corpo.castShadow = true; g.add(corpo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(.165, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#e8798f', roughness: .4, clearcoat: .4 })); cab.position.set(.535, .8, .3); cab.scale.y = 1.12; cab.castShadow = true; g.add(cab);
  for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.036, 12, 10), new THREE.MeshPhysicalMaterial({ color: '#1a0d08', roughness: .15 })); o.position.set(.535 + .075 * s + .05, .84, .3 + .14 - .02 * s); g.add(o); }
  const monte = new THREE.Mesh(geoBosta(10, .2, 3), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); monte.scale.set(.42, .15, .4); monte.position.set(-.52, 0, 0); monte.castShadow = true; g.add(monte);
  return g;
}
