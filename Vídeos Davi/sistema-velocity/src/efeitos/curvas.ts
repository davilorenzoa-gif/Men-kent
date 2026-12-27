// Curvas de animação. Nada é linear.
export const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * lim(x)));
export const inExpo = (x: number) => (x <= 0 ? 0 : Math.pow(2, 10 * lim(x) - 10));
export const inOutQuart = (x: number) => ((x = lim(x)), x < 0.5 ? 8 * x ** 4 : 1 - Math.pow(-2 * x + 2, 4) / 2);
export const outBack = (x: number, s = 1.70158) => ((x = lim(x)), 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2);
export const inCubic = (x: number) => lim(x) ** 3;
export const outCubic = (x: number) => 1 - (1 - lim(x)) ** 3;
export const suave = (x: number) => ((x = lim(x)), x * x * (3 - 2 * x));
/** Passa do ponto e assenta: 0 -> 1 com uma ou duas voltas. */
export const assenta = (x: number, voltas = 1.5, freio = 6) => 1 - Math.exp(-freio * lim(x)) * Math.cos(lim(x) * voltas * Math.PI * 2) * (1 - lim(x));
/** cubic-bezier(x1,y1,x2,y2), igual ao CSS e ao gráfico do After Effects. */
export const bezier = (x1: number, y1: number, x2: number, y2: number) => (x: number) => {
  let a = 0, b = 1, t = lim(x);
  const f = (p: number, q: number, u: number) => 3 * (1 - u) ** 2 * u * p + 3 * (1 - u) * u * u * q + u ** 3;
  for (let i = 0; i < 24; i++) { const v = f(x1, x2, t); if (Math.abs(v - x) < 1e-5) break; if (v < x) a = t; else b = t; t = (a + b) / 2; }
  return f(y1, y2, t);
};
export const CURVAS: Record<string, (x: number) => number> = {
  linear: (x) => x, suave: (x) => 0.55 * x + 0.45 * suave(x), expo: outExpo, quad: (x) => 0.35 * x + 0.65 * x * x, quart: inOutQuart, sai: outCubic,
};
/** Ruído determinístico: o mesmo quadro sai igual em qualquer máquina. */
export const sorte = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const ruido = (x: number, s = 0) => { const i = Math.floor(x), f = suave(x - i); return mix(sorte(i + s * 57), sorte(i + 1 + s * 57), f) * 2 - 1; };
