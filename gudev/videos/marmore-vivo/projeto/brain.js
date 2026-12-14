// cérebro escultural procedural (sulcos = linhas de zero de um ruído com domínio torcido)
import * as T from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const P = new Uint8Array(512); { const p = [...Array(256).keys()]; let s = 1234; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1);[p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + (b - a) * t;
function grad(h, x, y, z) { const u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
export function noise(x, y, z) { const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255; x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z); const u = fade(x), v = fade(y), w = fade(z);
  const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
  return lerp(lerp(lerp(grad(P[AA] & 15, x, y, z), grad(P[BA] & 15, x - 1, y, z), u), lerp(grad(P[AB] & 15, x, y - 1, z), grad(P[BB] & 15, x - 1, y - 1, z), u), v), lerp(lerp(grad(P[AA + 1] & 15, x, y, z - 1), grad(P[BA + 1] & 15, x - 1, y, z - 1), u), lerp(grad(P[AB + 1] & 15, x, y - 1, z - 1), grad(P[BB + 1] & 15, x - 1, y - 1, z - 1), u), v), w); }
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function makeBrain(detail = 7) {
  let g = new T.IcosahedronGeometry(1, detail); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g); const p = g.attributes.position; const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let ex = .68, ey = .64, ez = .88; let r = 1;
    // base: hemisférios, achatado embaixo, mais largo atrás
    const back = ss(.2, -.9, z); ex *= 1 + .08 * back; ey *= 1 - .18 * ss(-.1, -.8, y);
    // fissura entre os hemisférios
    const fis = Math.exp(-Math.pow(x / .045, 2)) * ss(-.35, .25, y);
    // sulcos
    const q = [x * 1.7, y * 1.7, z * 1.7];
    const wx = noise(q[0] * 1.3 + 3.1, q[1] * 1.3, q[2] * 1.3), wy = noise(q[0] * 1.3, q[1] * 1.3 + 7.7, q[2] * 1.3), wz = noise(q[0] * 1.3, q[1] * 1.3, q[2] * 1.3 + 1.3);
    const n0 = noise(q[0] + wx * .9, q[1] + wy * .9, q[2] + wz * .9) + .25 * noise(q[0] * 2 + 5, q[1] * 2, q[2] * 2);
    const st = .5 + .5 * Math.cos(n0 * Math.PI * 2 * 3.6);
    const round = Math.pow(st, .45), groove = 1 - ss(.0, .18, st);
    const syl = Math.exp(-Math.pow((y + .05 + .25 * z) / .05, 2)) * ss(.2, .7, Math.abs(x)) * ss(-.6, .3, z);
    r = 1 + .075 * round - .04 * groove - .14 * fis - .06 * syl - .045;
    const nx = x * ex * r, ny = y * ey * r, nz = z * ez * r;
    p.setXYZ(i, nx, ny, nz);
    const cav = .3 + .7 * round - .5 * fis - .4 * syl; col.set([cav, cav, cav], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
  // cerebelo
  const c = new T.SphereGeometry(1, 160, 100); const cp = c.attributes.position; const cc = new Float32Array(cp.count * 3);
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i); const st = Math.pow(Math.abs(Math.sin((y + .15 * x * x) * 26)), .5); const fis = Math.exp(-Math.pow(x / .08, 2)); const r = 1 - .03 * (1 - st) - .1 * fis; cp.setXYZ(i, x * .5 * r, y * .26 * r - .3, z * .36 * r - .55); const cv = .55 + .45 * st - .4 * fis; cc.set([cv, cv, cv], i * 3); }
  c.setAttribute('color', new T.BufferAttribute(cc, 3)); c.computeVertexNormals();
  const st = new T.CylinderGeometry(.11, .08, .5, 48, 8); st.rotateX(.35); st.translate(0, -.52, -.25); const sc = new Float32Array(st.attributes.position.count * 3).fill(.8); st.setAttribute('color', new T.BufferAttribute(sc, 3));
  return [g, c, st];
}
