// "Noite Feliz" (Franz Gruber, 1818, domínio público), arranjo nosso de caixinha de música. 1 compasso = 6 colcheias.
export const COMPASSO = 2.6, COLCHEIA = COMPASSO / 6, ENTRADA = 1.3;
const N = {C:0, D:2, E:4, F:5, G:7, A:9, B:11}, hz = m => 440 * 2 ** ((m - 69) / 12);
const m = s => N[s[0]] + 12 * (+s[1] + 1);
// melodia por compasso: [nota, duração em colcheias]
const MEL = [
  ['G5',1.5,'A5',.5,'G5',1,'E5',3], ['G5',1.5,'A5',.5,'G5',1,'E5',3], ['D6',2,'D6',1,'B5',3], ['C6',2,'C6',1,'G5',3],
  ['A5',2,'A5',1,'C6',1.5,'B5',.5,'A5',1], ['G5',1.5,'A5',.5,'G5',1,'E5',3], ['A5',2,'A5',1,'C6',1.5,'B5',.5,'A5',1], ['G5',1.5,'A5',.5,'G5',1,'E5',3],
  ['D6',2,'D6',1,'F6',1.5,'D6',.5,'B5',1], ['C6',3,'E6',3], ['C6',1.5,'G5',.5,'E5',1,'G5',1.5,'F5',.5,'D5',1], ['C5',6]];
const AC = {C:['C4','E4','G4'], G:['B3','D4','G4'], F:['C4','F4','A4']}, HARM = 'C C G C F C F C G C CG C'.split(' ');
const ARP = [0, 1, 2, 1, 2, 1];
/* voo = compassos em que os sites passam (1 por colcheia); depois vêm os 4 últimos, em que a árvore se monta */
export function partitura(voo) {
  const ordem = [-1]; const cheio = [0,1,2,3,4,5,6,7], bis = [4,5,6,7];
  if (voo > 8) ordem.push(...cheio); while (ordem.length + 4 <= voo) ordem.push(...bis); while (ordem.length < voo) ordem.unshift(-1);
  ordem.push(8, 9, 10, 11);
  const ev = [];
  ordem.forEach((c, k) => {
    const t0 = ENTRADA + k * COMPASSO, arvore = k >= voo, h = c < 0 ? 'C' : HARM[c];
    for (let i = 0; i < 6; i++) {
      const ac = AC[h.length > 1 ? h[i < 3 ? 0 : 1] : h];
      if (c === 11 && i > 0) break;
      ev.push({t: t0 + i * COLCHEIA, f: hz(m(ac[ARP[i]]) + (arvore ? 12 : 0)), v: c < 0 ? .34 : .2, d: 1.5});
      if (i % 3 === 0) ev.push({t: t0 + i * COLCHEIA, f: hz(m(ac[0]) - 12), v: .2, d: 2.6});
    }
    if (c < 0) return;
    let x = 0; const L = MEL[c];
    for (let j = 0; j < L.length; j += 2) {
      const t = t0 + x * COLCHEIA, n = m(L[j]); x += L[j + 1];
      ev.push({t, f: hz(n), v: .62, d: 2.6}); if (arvore || k > 8) ev.push({t: t + .012, f: hz(n + 12), v: .17, d: 1.8});
    }
    if (c === 11) ['E5', 'G5', 'C6', 'E6', 'G6', 'C7'].forEach((s, j) => ev.push({t: t0 + .35 + j * .16, f: hz(m(s)), v: .34 - j * .025, d: 3.4}));
  });
  return {ev: ev.sort((a, b) => a.t - b.t), arvore: ENTRADA + voo * COMPASSO, fim: ENTRADA + (voo + 4) * COMPASSO};
}
// lâmina de metal da caixinha: fundamental + parciais de barra presa (2,76 e 5,4), estalo curto do pino
export function nota(ac, saida, t, {f, v, d}) {
  for (const [r, a, k] of [[1, 1, 1], [2.76, .23, .36], [5.4, .09, .14], [2, .12, .7]]) {
    if (f * r > 15000) continue;
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * r * (1 + (r > 1 ? .0008 : 0));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a * .34, t + .003); g.gain.exponentialRampToValueAtTime(1e-4, t + d * k);
    o.connect(g).connect(saida); o.start(t); o.stop(t + d * k + .02);
  }
}
export function mesa(ac) {   // sala pequena de madeira
  const ent = ac.createGain(), seco = ac.createGain(), sala = ac.createConvolver(), mol = ac.createGain(), lim = ac.createDynamicsCompressor();
  const n = ac.sampleRate * 2.4 | 0, b = ac.createBuffer(2, n, ac.sampleRate); let s = 7;
  for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; lp += ((s / 1073741823.5 - 1) - lp) * .35; x[i] = lp * Math.exp(-i / ac.sampleRate * 2.6); } }
  sala.buffer = b; seco.gain.value = .85; mol.gain.value = .5; lim.threshold.value = -9; lim.ratio.value = 6;
  ent.connect(seco).connect(lim); ent.connect(sala).connect(mol).connect(lim); lim.connect(ac.destination); return ent;
}
