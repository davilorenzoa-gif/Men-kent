// Geometria do tubo: anéis com quadro paralelo, pontas que dobram pra parede e entram no eletrodo.
import * as THREE from 'three/webgpu';
import { reamostra } from './letras.js';

export function linhas3D(esc, escala, r, alt) {
  const passo = r * .62, out = []; const todos = [];
  esc.tracos.forEach((t, k) => {
    const p = reamostra(t.p.map(([x, y]) => [x * escala, y * escala]), passo), n = p.length, sobe = new Float32Array(n);
    // onde cruza com vidro que já passou, sobe por cima
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < j - 14; i++) { const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1]; if (dx * dx + dy * dy < r * r * 5.3) { sobe[j] = Math.max(sobe[j], sobe[i] * .0 + 2.35 * r); break; } }
      for (const q of todos) { const dx = q[0] - p[j][0], dy = q[1] - p[j][1]; if (dx * dx + dy * dy < r * r * 5.3) { sobe[j] = Math.max(sobe[j], q[2] - alt + 2.35 * r); break; } }
    }
    let s = sobe; for (let v = 0; v < 3; v++) { const m = new Float32Array(n); for (let j = 0; j < n; j++) { let mx = 0, a = 0, c = 0; for (let d = -7; d <= 7; d++) { const q = Math.min(n - 1, Math.max(0, j + d)); mx = Math.max(mx, s[q]); a += s[q]; c++; } m[j] = v ? a / c : mx; } s = m; }
    const pts = p.map(([x, y], j) => [x, y, alt + s[j]]);
    pts.forEach((q, j) => { if (j % 3 === 0) todos.push(q); });
    out.push({ pts, letra: t.letra });
  });
  return out;
}
// ponta: curva pra trás até a parede; devolve pontos + peso de tinta preta + engrossada
function gancho(P, T, r) {
  const R = 2.3 * r, o = [], l = Math.hypot(T[0], T[1]) || 1, tx = T[0] / l, ty = T[1] / l;
  for (let i = 1; i <= 7; i++) { const a = i / 7 * Math.PI / 2; o.push([P[0] + tx * R * Math.sin(a), P[1] + ty * R * Math.sin(a), P[2] - R * (1 - Math.cos(a)), i > 4 ? 1 : 0, 1]); }
  const u = o[6], z1 = Math.max(.02, 0); const f = Math.max(0.01, u[2] - z1);
  [[.2, 1], [.3, 1.55], [.75, 1.55], [.95, 1.3], [1, 1.1]].forEach(([k, g]) => o.push([u[0], u[1], u[2] - f * k, 1, g]));
  return o;
}
export function geometriaTubo(linhas, r, { lados = 10, ganchos = true } = {}) {
  const pos = [], nor = [], inf = [], idx = []; let comp = 0, base = 0;
  const L = linhas.map(l => { let s = 0; for (let i = 1; i < l.pts.length; i++) s += Math.hypot(l.pts[i][0] - l.pts[i - 1][0], l.pts[i][1] - l.pts[i - 1][1]); comp += s; return s; });
  let feito = 0; const v = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), Ta = new THREE.Vector3(), q = new THREE.Quaternion();
  linhas.forEach((l, k) => {
    let c = l.pts.map(p => [p[0], p[1], p[2], 0, 1]);
    if (ganchos && c.length > 3) {
      const a = c[0], b = c[2], y = c[c.length - 1], z = c[c.length - 3];
      c = [...gancho(a, [a[0] - b[0], a[1] - b[1]], r).reverse(), ...c, ...gancho(y, [y[0] - z[0], y[1] - z[1]], r)];
    }
    else if (c.length > 3) { const m = c.length; [0, .55, .85].forEach((g, i) => { c[i][4] = g; c[m - 1 - i][4] = g; }); }
    const n = c.length; let s = 0;
    for (let i = 0; i < n; i++) {
      const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      if (!i) { N.set(0, 0, 1).cross(T); if (N.lengthSq() < .01) N.set(1, 0, 0).cross(T); N.normalize(); }
      else { q.setFromUnitVectors(Ta, T); N.applyQuaternion(q); N.addScaledVector(T, -N.dot(T)).normalize(); s += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1], 0); }
      Ta.copy(T); B.crossVectors(T, N);
      for (let j = 0; j < lados; j++) {
        const an = j / lados * 6.28318530718, ca = Math.cos(an), sa = Math.sin(an);
        v.set(N.x * ca + B.x * sa, N.y * ca + B.y * sa, N.z * ca + B.z * sa); const R = r * c[i][4];
        pos.push(c[i][0] + v.x * R, c[i][1] + v.y * R, c[i][2] + v.z * R); nor.push(v.x, v.y, v.z);
        inf.push(Math.min(1, (feito + Math.min(s, L[k])) / comp), Math.min(k, 63), c[i][3]);
        if (i < n - 1) { const e = base + i * lados + j, f = base + i * lados + (j + 1) % lados; idx.push(e, f, e + lados, f, f + lados, e + lados); }
      }
    }
    base += n * lados; feito += L[k];
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('inf', new THREE.Float32BufferAttribute(inf, 3)); g.setIndex(idx);
  g.computeBoundingSphere(); g.userData = { comp, tracos: linhas.length };
  return g;
}
