// posição na estrada (m) e hora do dia, por p = 0..1 da rolagem
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// planos de perto só nos trechos mais retos (3640–3760, 3800–3950, 4640–4790); curva fechada passa vista de cima
const S_ = [[0, 3500], [.06, 3560], [.105, 3640], [.185, 3745], [.245, 3812], [.325, 3935], [.455, 4625], [.525, 4690], [.61, 4792], [.735, 5545], [.80, 5930], [.87, 6560], [.93, 6845], [1, 6858]];
const H_ = [[0, 4.6], [.30, 4.85], [.45, 5.1], [.58, 5.5], [.68, 5.92], [.77, 6.24], [.86, 6.42], [1, 6.58]];
const mono = k => { // curva lisa que nunca anda pra trás (Hermite monótona): o carro não soluça entre trechos
  const n = k.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0])); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return p => { p = clamp(p, 0, 1); let i = 0; while (i < n - 2 && p > k[i + 1][0]) i++; const h = k[i + 1][0] - k[i][0], t = (p - k[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * k[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * k[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; };
export const sDe = mono(S_), hDe = mono(H_);
