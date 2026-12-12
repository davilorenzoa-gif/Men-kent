// O vaso do torno: um perfil (raio por altura) que vira LatheGeometry.
// 1 unidade = 20 cm. Tudo que muda a peça mexe só no perfil.
import * as THREE from 'three';

export const N = 56;            // linhas do perfil
export const CM = 20;           // cm por unidade
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const g = (x, c, s) => Math.exp(-(((x - c) / s) ** 2));

function perfil(H, abre, t, f) {
  const r = new Float32Array(N);
  for (let i = 0; i < N; i++) r[i] = f(i / (N - 1));
  return { H, abre, t, r };
}

// TROQUE AQUI: as formas (a abertura passa pelas 5 primeiras, os botões usam as 4 últimas)
export const FORMAS = {
  bola: () => perfil(0.62, 0, 0.16, h => Math.max(0.52 * Math.sqrt(Math.max(0, 1 - (2 * h - 1) ** 2)), h < 0.2 ? 0.4 + h : 0)),
  cone: () => perfil(0.95, 0, 0.16, h => (0.44 - 0.2 * h) * Math.sqrt(Math.max(0.02, 1 - h ** 6))),
  aberto: () => perfil(0.6, 0.85, 0.16, h => 0.52 - 0.03 * h),
  cilindro: () => perfil(1.15, 1, 0.07, h => 0.34 + 0.02 * (1 - h)),
  vaso: () => perfil(1.25, 1, 0.055, h => 0.11 + 0.27 * g(h, 0.36, 0.27) + 0.09 * ss(0.8, 1, h) + 0.05 * (1 - h)),
  tigela: () => perfil(0.48, 1, 0.055, h => 0.17 + 0.42 * Math.pow(Math.sin(h * Math.PI / 2), 0.75)),
  caneca: () => perfil(0.55, 1, 0.05, h => 0.215 + 0.012 * Math.sin(h * 6) + 0.01 * ss(0.9, 1, h)),
  garrafa: () => perfil(1.4, 1, 0.05, h => 0.065 + 0.3 * g(h, 0.27, 0.22) + 0.03 * ss(0.9, 1, h) + 0.03 * (1 - h)),
};
export const SEQUENCIA = ['bola', 'cone', 'aberto', 'cilindro', 'vaso'];

export function copia(p) { return { H: p.H, abre: p.abre, t: p.t, r: new Float32Array(p.r) }; }
export function mistura(a, b, k, out) {
  out = out || copia(a);
  out.H = a.H + (b.H - a.H) * k; out.abre = a.abre + (b.abre - a.abre) * k; out.t = a.t + (b.t - a.t) * k;
  for (let i = 0; i < N; i++) out.r[i] = a.r[i] + (b.r[i] - a.r[i]) * k;
  return out;
}

export function geometria(p, segs) {
  const pts = [], { H, abre, t, r } = p, V = THREE.Vector2;
  const y = i => (i / (N - 1)) * H;
  pts.push(new V(0, 0), new V(r[0] * 0.86, 0), new V(r[0], 0.025));
  for (let i = 1; i < N; i++) pts.push(new V(r[i], y(i)));
  if (abre < 0.02) {
    pts.push(new V(r[N - 1] * 0.5, H + 0.01), new V(0, H + 0.012));
  } else {
    const fundo = Math.max(t * 1.3, H * (1 - abre * 0.92));
    const ri = i => Math.max(0.004, r[i] - t);
    // boca arredondada
    pts.push(new V(r[N - 1] - t * 0.15, H + t * 0.3), new V(r[N - 1] - t * 0.5, H + t * 0.45), new V(r[N - 1] - t * 0.85, H + t * 0.3), new V(ri(N - 1), H));
    for (let i = N - 2; i >= 0; i--) { if (y(i) < fundo) break; pts.push(new V(ri(i), y(i))); }
    pts.push(new V(0, fundo));
  }
  return new THREE.LatheGeometry(pts, segs);
}

export function medidas(p) {
  const H = p.H * CM, boca = 2 * p.r[N - 1] * CM;
  let max = 0; for (let i = 0; i < N; i++) max = Math.max(max, p.r[i]);
  const D = 2 * max * CM;
  let tipo;
  if (H < D * 0.35) tipo = 'um prato';
  else if (H < D * 0.78) tipo = 'uma tigela';
  else if (boca < D * 0.42 && H > 17) tipo = 'uma garrafa';
  else if (boca < D * 0.78) tipo = 'um vaso';
  else if (H < 15) tipo = 'um copo';
  else tipo = 'um vaso reto';
  return { H, boca, D, tipo };
}

// pincel: muda o raio em volta da altura hN (0..1), com queda gaussiana
export function puxa(p, hN, alvo, forca, sigma = 0.075) {
  for (let i = 0; i < N; i++) {
    const w = Math.exp(-((i / (N - 1) - hN) ** 2) / (2 * sigma * sigma));
    p.r[i] += (alvo - p.r[i]) * w * forca;
    p.r[i] = Math.min(0.62, Math.max(p.t + 0.025, p.r[i]));
  }
  p.r[0] = Math.max(0.1, p.r[0]);
}
export function alisa(p, vezes = 3) {
  for (let k = 0; k < vezes; k++) {
    const r = new Float32Array(p.r);
    for (let i = 1; i < N - 1; i++) p.r[i] = (r[i - 1] + 2 * r[i] + r[i + 1]) / 4;
  }
}
