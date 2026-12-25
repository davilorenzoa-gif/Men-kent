export const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mapa = (v, a, b) => lim((v - a) / (b - a));
export const suave = t => t * t * (3 - 2 * t);
export const mix = (a, b, t) => a + (b - a) * t;
export const saiEntra = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
// trilha de quadros-chave [[p, valor|[..]], ...]
export function trilha(ks, p) { if (p <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (p <= ks[i][0]) { const t = saiEntra(mapa(p, ks[i - 1][0], ks[i][0])), a = ks[i - 1][1], b = ks[i][1]; return Array.isArray(a) ? a.map((v, k) => mix(v, b[k], t)) : mix(a, b, t); } return ks[ks.length - 1][1]; }
