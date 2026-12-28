// Linha do tempo: do JSON pro estado da câmera e dos efeitos em qualquer instante.
import TR, { Transicao } from '../transicoes';
import { CURVAS, lim, mix, ruido, suave } from './curvas';
import { Fx, NEUTRO, soma } from './fx';
export type Marcas = { bpm: number; fase: number };
export type Rastro = Record<string, { w: number; h: number; n: number; rosto: number[][]; achou: boolean }>;
export type Edicao = any;
export const Q = 1 / 30;
export const segundo = (p: any, m: Marcas, s = '') => (p['b' + s] !== undefined ? m.fase + (p['b' + s] * 60) / m.bpm : p['t' + s] ?? p[s]);
export function monta(e: Edicao, m: Marcas) {
  // A imagem chega um tico ANTES do som (adianta): atrasada o olho percebe na hora, adiantada não. assenta encurta a volta de toda transição.
  const ad = e.adianta ?? 0.042, as = e.assenta ?? 0.7, bat = (x: any, s = '') => segundo(x, m, s) - (x['b' + s] !== undefined ? ad : 0);
  const pl = e.planos.map((p: any) => { const tr = TR[p.entra ?? 'corte'] as Transicao; return { ...p, t: bat(p) - (tr?.centro ?? 0) * Q, tr: tr && { ...tr, pos: tr.pos > 5 ? Math.max(5, Math.round(tr.pos * as)) : tr.pos } }; }); pl.forEach((p: any, i: number) => { p.fim = pl[i + 1]?.t ?? e.fim; if (!p.tr) throw new Error('transição desconhecida: ' + p.entra); });
  const tx = (e.textos ?? []).map((x: any) => ({ ...x, t: bat(x), palavras: x.tipo === 'batida' ? x.palavras.map(([w, b]: any) => [w, bat({ b })]) : x.palavras, golpes: x.golpesb ? x.golpesb.map((b: number) => bat({ b })) : x.golpes, ate: x.bate !== undefined ? segundo({ b: x.bate }, m) : x.ateb !== undefined ? segundo({ b: x.ateb }, m) : x.ate })); return { ...e, planos: pl, textos: tx };
}
export type Montada = ReturnType<typeof monta>;
export const qual = (M: Montada, t: number) => { let k = 0; while (k < M.planos.length - 1 && t >= M.planos[k + 1].t - 1e-4) k++; return k; };
export function efeito(M: Montada, k: number, t: number): Fx {
  const p = M.planos[k], n = M.planos[k + 1], F = M.fxTotal ?? 1; let f = { ...NEUTRO };
  if (p.tr.pos) { const q = (t - p.t) / Q, x = q / p.tr.pos; if (x < 1 && p.tr.entra) f = soma(f, p.tr.entra(lim(x), Math.max(0, Math.floor(q + 1e-3))), F); if (p.entra === 'impactZoom' && x >= 1) f = soma(f, { zoom: 1.03 }); }
  if (n?.tr.pre && n.tr.sai) { const q = (t - n.t) / Q + n.tr.pre; if (q > 0) f = soma(f, n.tr.sai(lim(q / n.tr.pre), Math.floor(q + 1e-3)), F); }
  if (p.pb) f.pb = Math.max(f.pb, mix(p.pb[0], p.pb[1], suave((t - p.t) / p.pb[2])));
  if (p.sirene) f.sirene += p.sirene;
  for (const g of p.golpes ?? []) { const s = segundo({ b: g }, M.marcas) - (M.adianta ?? 0.042), d = t - s; if (d >= 0 && d < 0.3) f = soma(f, { zoom: 1 + 0.045 * Math.exp(-d / 0.07), exp: 1 + 0.25 * Math.exp(-d / 0.06) });
    // tremor: ruído contínuo (não sorteio por quadro), então o obturador consegue borrar; morre em ~0,25 s. Desligado por padrão.
    const T = p.tremor ?? 0; if (T && d >= 0 && d < 0.45) { const a = T * Math.exp(-d / 0.09); f = soma(f, { px: 0.03 * a * ruido(d * 17, 5), py: 0.036 * a * ruido(d * 19, 6), rot: 2.4 * a * ruido(d * 14, 7), zoom: 1 + 0.05 * a }); } }
  return f;
}
/** Onde a câmera está: foto(px) no centro da tela + escala. O zoom é sempre em volta dos olhos. */
export function vista(M: Montada, k: number, t: number, R: Rastro, W: number, H: number): Vista {
  const v = crua(M, k, t, R, W, H), p = M.planos[k], a = M.planos[k - 1]; if (p.entra !== 'matchCut' || !a || !R[a.id] || !R[p.id]) return v;
  // match cut: os olhos do plano novo nascem no mesmo lugar e do mesmo tamanho dos do anterior, e só soltam na segunda metade
  const b = crua(M, k - 1, p.t - 1e-3, R, W, H), i = crua(M, k, p.t, R, W, H), g = 1 - suave(((t - p.t) / (p.fim - p.t) - 0.4) / 0.6), f = 1 + (lim(b.face / i.face, 0.8, 2.4) - 1) * g, S = v.V[2] * f, r = R[p.id].rosto[v.quadro];
  const o = { x: v.olho.x + (b.olho.x - i.olho.x) * g, y: v.olho.y + (b.olho.y - i.olho.y) * g }; return { ...v, V: [r[0] - o.x / S, r[1] - o.y / S, S], olho: o, face: v.face * f };
}
export type Vista = { V: number[]; T: number[]; olho: { x: number; y: number }; face: number; quadro: number; giro: number };
function crua(M: Montada, k: number, t: number, R: Rastro, W: number, H: number): Vista {
  const p = M.planos[k], r = R[p.id]; if (!r) return { V: [W / 2, H / 2, 1], T: [W, H], olho: { x: 0, y: -H * 0.05 }, face: H * 0.3, quadro: 0, giro: 0 };
  const cam = p.camera ?? {}, z = cam.zoom ?? [1, 1.06], u = CURVAS[cam.curva ?? 'suave'](lim((t - p.t) / (p.fim - p.t))), s0 = Math.max(W / r.w, H / r.h);
  let tq = t - p.t; const n = M.planos[k + 1]; if (n?.entra === 'congela') tq = Math.min(tq, n.t - p.t - n.tr.pre * Q); const quadro = Math.min(r.n - 1, Math.max(0, Math.round(tq * 60)));
  const med = r.rosto.reduce((a, b) => [a[0] + b[0] / r.n, a[1] + b[1] / r.n], [0, 0]), at = r.rosto[quadro], alt = H > W;
  const hw = W / s0 / 2, hh = H / s0 / 2, tr = (v: number, a: number, b: number) => (a > b ? (a + b) / 2 : lim(v, a, b));
  const cx = tr(cam.cx !== undefined ? cam.cx * r.w : mix(r.w / 2, med[0], alt ? 1 : 0.6), hw, r.w - hw), cy = tr(cam.cy !== undefined ? cam.cy * r.h : med[1] + hh * 0.22, hh, r.h - hh);
  // trava (0 a 1): câmera presa no objeto. Ele fica no mesmo ponto e do mesmo tamanho, o mundo é que anda. O zoom sobe o quanto precisar pra borda não aparecer.
  const tv = cam.trava ?? 0; if (tv) { const i = r.rosto[0], [ax, ay] = cam.ancora ?? [0.5, 0.52], S = s0 * mix(z[0], z[1], u) * mix(1, lim(i[2] / at[2], 0.4, 2.5), tv), hw = W / S / 2, hh = H / S / 2;
    const X = tr(mix(r.w / 2, at[0], tv) + (0.5 - ax) * 2 * hw, hw, r.w - hw), Y = tr(mix(r.h / 2, at[1], tv) + (0.5 - ay) * 2 * hh, hh, r.h - hh); const S2 = Math.max(S, s0);
    return { V: [S2 > S ? r.w / 2 : X, S2 > S ? r.h / 2 : Y, S2], T: [r.w, r.h], olho: { x: (at[0] - (S2 > S ? r.w / 2 : X)) * S2, y: (at[1] - (S2 > S ? r.h / 2 : Y)) * S2 }, face: at[2] * S2, quadro, giro: at[7] ?? 0 }; }
  const e = [at[0], at[1]], zz = mix(z[0], z[1], u); const S = s0 * zz, X = e[0] - (e[0] - cx) / zz, Y = e[1] - (e[1] - cy) / zz;
  return { V: [X, Y, S], T: [r.w, r.h], olho: { x: (e[0] - X) * S, y: (e[1] - Y) * S }, face: at[2] * S, quadro, giro: at[7] ?? 0 };
}
