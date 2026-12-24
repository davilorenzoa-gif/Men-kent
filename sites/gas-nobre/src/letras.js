// Texto -> traços contínuos (linha de centro do vidro), já dobrados e em 3D.
import FONTES from './fontes.json';
export { FONTES };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// curva passa pelos pontos (Catmull-Rom) e a quina vira dobra: vidro não faz canto vivo
function amacia(p) {
  p = p.filter((a, i) => !i || dist(a, p[i - 1]) > 1.5); if (p.length < 2) return p;
  const n = p.length, quina = i => { if (i <= 0 || i >= n - 1) return true; const a = Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0]), b = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]); return Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) > 1.02; };
  const Q = p.map((_, i) => quina(i)); let o = [p[0]];
  for (let i = 0; i < n - 1; i++) {
    const p1 = p[i], p2 = p[i + 1], p0 = Q[i] ? [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]] : p[i - 1], p3 = Q[i + 1] ? [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]] : p[i + 2];
    const d = (a, b) => Math.sqrt(dist(a, b)) || 1e-3, t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), k = Math.max(2, Math.ceil(dist(p1, p2) / 9));
    for (let j = 1; j <= k; j++) {
      const t = t1 + (t2 - t1) * j / k, L = (a, b, ta, tb) => { const w = (t - ta) / (tb - ta); return [a[0] + (b[0] - a[0]) * w, a[1] + (b[1] - a[1]) * w]; };
      const A = L(p0, p1, 0, t1), B = L(p1, p2, t1, t2), C = L(p2, p3, t2, t3); o.push(L(L(A, B, 0, t2), L(B, C, t1, t3), t1, t2));
    }
  }
  o = reamostra(o, 9);
  for (let v = 0; v < 7; v++) o = o.map((q, i) => i && i < o.length - 1 ? [(o[i - 1][0] + 2 * q[0] + o[i + 1][0]) / 4, (o[i - 1][1] + 2 * q[1] + o[i + 1][1]) / 4] : q);
  return o;
}
export function reamostra(p, passo) {
  let L = 0; for (let i = 1; i < p.length; i++) L += dist(p[i - 1], p[i]);
  const n = Math.max(3, Math.round(L / passo)), d = L / n, out = [p[0].slice()];
  let i = 1, resto = d, a = p[0];
  while (out.length < n && i < p.length) {
    const s = dist(a, p[i]);
    if (s >= resto) { const t = resto / s; a = [a[0] + (p[i][0] - a[0]) * t, a[1] + (p[i][1] - a[1]) * t]; out.push(a); resto = d; }
    else { resto -= s; a = p[i++]; }
  }
  out.push(p[p.length - 1].slice()); return out;
}
// devolve {tracos:[{pts:[[x,y]..], letra}], w, h, metros(por unidade)} centrado em 0,0 com largura = 1em/1000 * escala
export function escreve(texto, fonte = 'cursiva', { junta = 34, unico = false } = {}) {
  const F = FONTES[fonte]; let x = 0; const tr = []; let li = 0;
  for (const c of texto.normalize('NFC')) {
    const g = F[c] || F[c.toUpperCase()]; if (!g) continue;
    for (const s of g[1]) { const p = []; for (let i = 0; i < s.length; i += 2) p.push([s[i] + x, s[i + 1]]); tr.push({ p, letra: li }); }
    x += g[0]; li++;
  }
  // emenda traços que encostam (na cursiva, uma letra continua na outra)
  let mudou = true;
  while (mudou) {
    mudou = false;
    fora: for (let i = 0; i < tr.length; i++) for (let j = 0; j < tr.length; j++) {
      if (i === j) continue; const a = tr[i].p, b = tr[j].p, fa = a[a.length - 1];
      if (dist(fa, b[0]) < junta) { a.push(...b); tr.splice(j, 1); mudou = true; break fora; }
      if (i < j && dist(fa, b[b.length - 1]) < junta) { a.push(...b.slice().reverse()); tr.splice(j, 1); mudou = true; break fora; }
      if (i < j && dist(a[0], b[0]) < junta) { a.reverse(); a.push(...b); tr.splice(j, 1); mudou = true; break fora; }
    }
  }
  if (unico) { // um tubo só: encosta cada traço no fim do anterior, da esquerda pra direita
    tr.sort((a, b) => Math.min(...a.p.map(q => q[0])) - Math.min(...b.p.map(q => q[0]))); const a = tr[0].p;
    for (const t of tr.slice(1)) { const f = a[a.length - 1]; if (dist(f, t.p[0]) > dist(f, t.p[t.p.length - 1])) t.p.reverse(); a.push(...t.p); } tr.length = 1;
  }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  tr.forEach(t => { t.p = amacia(t.p); t.p.forEach(([a, b]) => { x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }); });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let comp = 0;
  tr.forEach(t => { t.p = t.p.map(([a, b]) => [a - cx, b - cy]); for (let i = 1; i < t.p.length; i++) comp += dist(t.p[i - 1], t.p[i]); });
  return { tracos: tr, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0), comp, letras: li };
}

// uma ou mais linhas, centralizadas; em pé quebra por palavra
export function compor(texto, fonte = 'cursiva', { retrato = false, max = 7, unico = false } = {}) {
  let ls = [texto.trim() || ' '];
  if (retrato) { ls = []; for (const p of texto.trim().split(/\s+/)) { const u = ls[ls.length - 1]; if (u && (u + ' ' + p).length <= max) ls[ls.length - 1] = u + ' ' + p; else ls.push(p); } }
  const es = ls.map(l => escreve(l, fonte, { unico })).filter(e => e.tracos.length); if (!es.length) return { tracos: [], w: 1000, h: 500, comp: 0 };
  const vao = fonte === 'cursiva' ? 90 : 190, H = es.reduce((a, e) => a + e.h, 0) + vao * (es.length - 1); let y = H / 2, comp = 0; const tracos = [];
  for (const e of es) { const cy = y - e.h / 2; e.tracos.forEach(t => { t.p = t.p.map(([a, b]) => [a, b + cy]); tracos.push(t); }); y -= e.h + vao; comp += e.comp; }
  return { tracos, w: Math.max(...es.map(e => e.w)), h: H, comp };
}
