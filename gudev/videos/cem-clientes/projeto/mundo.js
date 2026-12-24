// Medidas da torre e movimento dos obstáculos em função do tempo. Usado pela física (sim.mjs) e pelo desenho (filme.js).
export const B = .64275, FPS = 30, DUR = 31, N = 100, R = .36, H = .24;      // B = 1 tempo da música
export const W = 4.5, D = 1.8, ESP = 7, QUEDA = 1.5, FIM = 2.7, CHAO = -35, TOPO = 5.2;
export const T = { abre: B * 1, quebra: 16.07, sobe: 20.4, drop: 23.14, fim: DUR };   // 0 s do vídeo = 12,20 s da música
export const dir = i => i % 2 ? -1 : 1, y0 = i => -ESP * i, INC = Math.atan(QUEDA / (W + FIM));
export const yRampa = (i, x) => y0(i) - QUEDA * (x * dir(i) + W) / (W + FIM);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sv = x => (x = cl(x), x * x * (3 - 2 * x));
// 0 moldura sem foto: 3 pistões saem da parede do fundo, na batida
export const PX = [-1.9, .05, 2], PL = .82;
export const EV = { p: [[8], [6], [4.5]], r: [10, 15], q: [15, 17, 19], v: [[19, 22]], m: [[22.6, 24.4], [23.4, 25]] };   // em tempos da música
const golpe = (ev, b) => { for (const e of ev) { const p = b - e; if (p > -.01 && p < 1.4) return p < .16 ? cl(p / .16) : p < .6 ? 1 : 1 - sv((p - .6) / .5); } return 0; };
export const pistao = (j, t) => golpe(EV.p[j], t / B);
// 1 relógio: ponteiros andam 1/4 de volta por tempo
export const REL = { x: .2, r: 2.35 }; REL.y = yRampa(1, REL.x) + 2.62;
export const ponteiro = t => { const b = t / B, k = Math.floor(b), n = cl(k, EV.r[0], EV.r[1]), f = k < EV.r[0] || k >= EV.r[1] ? 0 : b - k; return -(n + (1 - Math.pow(1 - cl(f / .34), 3)) * (f > 0)) * Math.PI / 2 + Math.PI / 4; };
// 2 prensa PDF: cai a cada 2 tempos
export const PR = { x: .1, l: 1.75 };
export const prensa = t => { const b = t / B; for (const e of EV.q) { const p = b - e; if (p > -.14 && p <= 0) return 1 - Math.pow((p + .14) / .14, 2); if (p > 0 && p < 1.4) return p < .5 ? 0 : sv((p - .5) / .85); } return 1; }; // 1 = em cima
// 3 aspirador (vácuo)
export const VA = { x: .1, r: 2.5 }; VA.y = yRampa(3, VA.x) + 3.1;
export const suga = t => EV.v.some(([a, z]) => t / B > a && t / B < z) ? 1 : 0;
// 4 mola: placa que arremessa
export const MO = { x: [-1.3, 1.25], l: 1.15 };
export const mola = (j, t) => golpe(EV.m[j], t / B);
export { cl, sv };
