// Tudo sintetizado. Só nasce depois de um gesto.
let ac, saida, ruido, mudo = false;
const hz = m => 440 * 2 ** ((m - 69) / 12);
export function abre() {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); saida = ac.createGain(); saida.gain.value = mudo ? 0 : .8; saida.connect(c).connect(ac.destination);
      ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume();
  } catch (e) { return false; } return true;
}
export const silencia = v => { mudo = v; if (saida) saida.gain.setTargetAtTime(v ? 0 : .8, ac.currentTime, .03); };
export const agora = () => ac ? ac.currentTime : 0;
function nota(f, t, d, v, tipo = 'sine', o = {}) {
  const os = ac.createOscillator(), g = ac.createGain(); os.type = tipo; os.frequency.setValueAtTime(o.de || f, t); if (o.de) os.frequency.exponentialRampToValueAtTime(f, t + (o.em || d));
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .005)); if (o.seg) g.gain.setValueAtTime(v, t + d * .7); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  let n = os; if (o.lp) { const f2 = ac.createBiquadFilter(); f2.type = o.ft || 'lowpass'; f2.frequency.setValueAtTime(o.lp, t); if (o.lp2) f2.frequency.exponentialRampToValueAtTime(o.lp2, t + d * .6); f2.Q.value = o.q || 1; n = n.connect(f2); }
  if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vibv || f * .012; l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + d); }
  n.connect(g).connect(saida); os.start(t); os.stop(t + d + .02);
}
function chia(t, d, v, f, q = 1, tipo = 'bandpass') { const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = ruido; b.type = tipo; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b).connect(g).connect(saida); n.start(t, Math.random() * .7); n.stop(t + d); }
const seguro = f => (...a) => { if (ac && ac.state === 'running' || abre()) try { f(...a); } catch (e) {} };
export const fx = {
  cleque: seguro(() => { const t = ac.currentTime; chia(t, .03, .35, 2400, 3); nota(190, t, .05, .2, 'square', { lp: 900 }); }),
  toc: seguro((v = 1) => { const t = ac.currentTime; nota(520 + Math.random() * 160, t, .06, .1 * v, 'triangle', { de: 900 }); }),
  boing: seguro(i => { const t = ac.currentTime; nota(hz([60, 62, 64, 67, 69, 72][i % 6]), t, .32, .24, 'triangle', { de: hz(48), em: .07 }); }),
  cai: seguro(() => { const t = ac.currentTime; [0, .22, .36, .45].forEach((d, i) => { nota(300, t + d, .08, .26 / (i + 1), 'triangle', { de: 620 }); chia(t + d, .04, .2 / (i + 1), 1500); }); }),
  abre: seguro(() => { const t = ac.currentTime; nota(700, t, .1, .4, 'sine', { de: 180 }); chia(t, .12, .4, 3000); [72, 76, 79, 84].forEach((m, i) => nota(hz(m), t + .08 + i * .07, .35, .16, 'triangle')); }),
  papel: seguro(() => { const t = ac.currentTime; for (let i = 0; i < 6; i++) chia(t + i * .055, .04, .11, 4200 + i * 200, 2); }),
};
// ---------- a banda: 4 compassos, 16 passos cada ----------
export const BPM = 104; const passo = 60 / BPM / 4;
const AC = [[50, 57, 60, 65], [55, 59, 62, 65], [48, 55, 59, 64], [57, 61, 64, 67]], RAIZ = [38, 43, 36, 45];
const TOCA = {
  coxinha(s, b, t) { if ([0, 6, 8, 10].includes(s % 16) && s % 16 !== 6 || s % 16 === 7) nota(48, t, .22, .75, 'sine', { de: 150, em: .06 }); if (s % 8 === 4) { chia(t, .14, .42, 1900, .7); nota(180, t, .08, .22, 'triangle'); } },
  cacto(s, b, t) { chia(t, s % 4 === 2 ? .1 : .035, s % 4 === 2 ? .17 : .09, 7800, 1.2, 'highpass'); },
  capivara(s, b, t) { const n = { 0: 0, 3: 0, 6: 12, 8: 7, 11: 10, 14: 12 }[s % 16]; if (n !== undefined) nota(hz(RAIZ[b] + n), t, .24, .42, 'sawtooth', { lp: 620, lp2: 160, q: 6 }); },
  cafe(s, b, t) { if ([2, 5, 10, 13].includes(s % 16)) AC[b].forEach(m => { nota(hz(m + 12), t, .3, .085, 'triangle'); nota(hz(m + 24), t, .12, .03, 'sine'); }); },
  pato(s, b, t) { const n = [[74, 0, 77, 74], [79, 77, 0, 74], [76, 0, 79, 76], [81, 79, 76, 73]][b][(s % 16) >> 2]; if (n && s % 4 === (b % 2 ? 2 : 0)) nota(hz(n - 12), t, .15, .5, 'sawtooth', { de: hz(n - 5), em: .1, lp: 1500, lp2: 750, q: 7, ft: 'bandpass' }); },
  fantasma(s, b, t) { if (s % 16 === 0) [AC[b][2], AC[b][3]].forEach(m => nota(hz(m + 12), t, passo * 15.5, .085, 'sine', { a: .35, seg: 1, vib: 5.2 })); },
  disco(s, b, t) { if (s % 2 === 0) nota(hz(AC[b][(s / 2) % 4] + 24), t, .13, .055, 'square', { lp: 3200, lp2: 700, q: 4 }); },
  trofeu(s, b, t) { const h = { 0: 1, 3: 1, 6: 1 }[s % 16]; if (h && b % 2 === 1 || (b === 3 && s % 16 === 12)) [AC[b][1], AC[b][2], AC[b][3]].forEach(m => nota(hz(m + 12), t, .2, .075, 'sawtooth', { lp: 700, lp2: 2600, a: .02 })); },
};
// passos em que cada um "pula" (pra dança)
export const banda = { on: false, ligados: new Set(), s: 0, prox: 0, fila: [], tm: 0,
  liga() { if (!abre()) return; this.on = true; this.s = 0; this.prox = ac.currentTime + .08; this.fila = []; clearInterval(this.tm); this.tm = setInterval(() => this.agenda(), 40); },
  para() { this.on = false; clearInterval(this.tm); this.fila = []; },
  agenda() { if (this.prox < ac.currentTime - .3) this.prox = ac.currentTime + .05; while (this.prox < ac.currentTime + .16) { const s = this.s % 64, b = s >> 4; for (const id of this.ligados) TOCA[id](s, b, this.prox); if (s % 4 === 0) this.fila.push([this.prox, s / 4]); this.s++; this.prox += passo; } },
  batida() { const t = ac ? ac.currentTime : 0; while (this.fila.length > 1 && this.fila[1][0] <= t) this.fila.shift(); const f = this.fila[0]; return this.on && f && f[0] <= t ? { n: f[1], x: (t - f[0]) / (passo * 4) } : null; },
  prova(id) { if (!abre()) return; const t = ac.currentTime + .02; for (let s = 0; s < 8; s++) TOCA[id](s, 0, t + s * passo); if (id === 'trofeu') TOCA.trofeu(0, 1, t); },
};
