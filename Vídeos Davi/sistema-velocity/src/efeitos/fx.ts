// Tudo que pode acontecer com a imagem num instante. As transições só devolvem pedaços disso.
export type Fx = {
  zoom: number; rot: number; px: number; py: number; sx: number; sy: number; // câmera em volta dos olhos (px,py = fração da tela)
  bx: number; by: number; br: number; // borrão direcional (fração da tela) e radial
  turb: number; liq: number; risco: number; linha: number; linhaEixo: number; // linha: pixel stretch de verdade, quanto da tela já virou risco (+ come a partir da direita/de baixo, - o que falta soltar); eixo 0 = x, 1 = y
  fatia: number; lente: number; // distorções
  rgb: number; fantasma: number; // px em 1080
  exp: number; flash: number; raio: number; leak: number; pb: number; hq: number; scan: number; sirene: number;
  mistura: number; tipoMistura: number; painel: number; // mistura = quanto ainda aparece do plano anterior
};
export const NEUTRO: Fx = { zoom: 1, rot: 0, px: 0, py: 0, sx: 1, sy: 1, bx: 0, by: 0, br: 0, turb: 0, liq: 0, risco: 0, linha: 0, linhaEixo: 0, fatia: 0, lente: 0, rgb: 0, fantasma: 0, exp: 1, flash: 0, raio: 0, leak: 0, pb: 0, hq: 0, scan: 0, sirene: 0, mistura: 0, tipoMistura: 0, painel: 0 };
const VEZES = new Set(['zoom', 'sx', 'sy', 'exp']);
const MAIOR = new Set(['pb', 'hq', 'mistura', 'tipoMistura', 'painel', 'linha', 'linhaEixo']);
export const soma = (a: Fx, b: Partial<Fx>, f = 1): Fx => {
  const o = { ...a } as any;
  for (const k in b) { const v = (b as any)[k]; o[k] = VEZES.has(k) ? o[k] * (1 + (v - 1) * f) : MAIOR.has(k) ? (Math.abs(v) > Math.abs(o[k]) ? v : o[k]) : o[k] + v * f; }
  return o;
};
