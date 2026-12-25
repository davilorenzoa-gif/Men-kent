// Plano de corte: corte guilhotina (de ponta a ponta, como a seccionadora faz), serra de 4 mm, chapa 2750 x 1850.
export const CL = 2750, CA = 1850, SERRA = 4, MAXP = 150;
function tenta(itens, fina, regra) {
  const ch = []; const nova = () => { const c = { livres: [{ x: 0, y: 0, w: CL + SERRA, h: CA + SERRA }], p: [] }; ch.push(c); return c; };
  const poe = (c, it) => { let m = null; c.livres.forEach((f, i) => { for (const g of it.gira ? [0, 1] : [0]) { const w = (g ? it.h : it.w) + SERRA, h = (g ? it.w : it.h) + SERRA; if (w > f.w || h > f.h) continue; const s = regra ? f.w * f.h - w * h : Math.min(f.w - w, f.h - h); if (!m || s < m.s) m = { s, i, w, h, g }; } }); if (!m) return false;
    const f = c.livres.splice(m.i, 1)[0], rw = f.w - m.w, rh = f.h - m.h, hor = fina === 0 ? rw < rh : fina === 1 ? rw >= rh : true;
    if (hor) c.livres.push({ x: f.x + m.w, y: f.y, w: rw, h: m.h }, { x: f.x, y: f.y + m.h, w: f.w, h: rh }); else c.livres.push({ x: f.x + m.w, y: f.y, w: rw, h: f.h }, { x: f.x, y: f.y + m.h, w: m.w, h: rh });
    c.livres = c.livres.filter(r => r.w > 30 && r.h > 30); c.p.push({ ...it, x: f.x, y: f.y, w: m.w - SERRA, h: m.h - SERRA, girou: !!m.g }); return true; };
  for (const it of itens) if (!ch.some(c => poe(c, it))) poe(nova(), it); return ch;
}
export function calcula(linhas) {
  const it = [], erros = []; linhas.forEach((l, k) => { if (!(l.w > 0 && l.h > 0 && l.q > 0)) return; const cabe = (l.w <= CL && l.h <= CA) || (l.gira && l.h <= CL && l.w <= CA); if (!cabe) { erros.push(k); return; } for (let i = 0; i < l.q && it.length < MAXP; i++) it.push({ id: k + '-' + i, k, nome: l.nome, w: l.w, h: l.h, gira: l.gira }); });
  const ords = [(a, b) => b.w * b.h - a.w * a.h, (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h, (a, b) => b.h - a.h || b.w - a.w, (a, b) => b.w - a.w || b.h - a.h]; let m = null;
  for (const o of ords) { const s = [...it].sort(o); for (const f of [0, 1, 2]) for (const r of [0, 1]) { const c = tenta(s, f, r); const ult = c.length ? c[c.length - 1].p.reduce((a, p) => a + p.w * p.h, 0) : 0, sob = Math.max(0, ...c.flatMap(q => q.livres.map(l => l.w * l.h))), n = c.length * 1e9 + ult * 10 - sob; if (!m || n < m.n) m = { n, c }; } }
  const area = it.reduce((a, p) => a + p.w * p.h, 0), chapas = m ? m.c : []; let fita = 0; linhas.forEach((l, k) => { if (!(l.w > 0 && l.h > 0 && l.q > 0) || erros.includes(k)) return; fita += l.q * (l.fita === 4 ? 2 * (l.w + l.h) : l.fita === 1 ? Math.max(l.w, l.h) : 0); });
  return { chapas, erros, n: it.length, uso: chapas.length ? area / (chapas.length * CL * CA) : 0, fita: fita / 1000, cheio: it.length >= MAXP };
}
