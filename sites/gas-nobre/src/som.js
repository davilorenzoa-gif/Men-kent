// Som todo sintetizado: zumbido de transformador (60 Hz da rede = 120 Hz no ouvido) + estalo da partida.
export function monta(ctx, saida) {
  const m = ctx.createGain(); m.gain.value = 0; m.connect(saida);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; lp.connect(m);
  [[120, .5, 'sawtooth'], [240.4, .18, 'square'], [60, .3, 'sine'], [3600, .012, 'sawtooth']].forEach(([f, g, t]) => { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = t; o.frequency.value = f; a.gain.value = g; o.connect(a).connect(f > 3000 ? m : lp); o.start(); });
  const L = ctx.sampleRate * .16 | 0, buf = ctx.createBuffer(1, L, ctx.sampleRate), d = buf.getChannelData(0); let s = 7;
  for (let i = 0; i < L; i++) { s = (s * 16807) % 2147483647; d[i] = (s / 1073741823 - 1) * Math.exp(-i / L * 9); }
  const estalo = (t, v = 1) => { const b = ctx.createBufferSource(), h = ctx.createBiquadFilter(), g = ctx.createGain(); b.buffer = buf; b.playbackRate.value = .8 + (t * 7.3 % 1) * .7; h.type = 'bandpass'; h.frequency.value = 2600; h.Q.value = .7; g.gain.value = .5 * v; b.connect(h).connect(g).connect(saida); b.start(t); };
  return { zumbido: m.gain, estalo };
}
let ctx, som, on = false, nivel = 0;
export const Som = {
  get ligado() { return on; },
  alterna() { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); const g = ctx.createGain(); g.gain.value = .55; g.connect(ctx.destination); som = monta(ctx, g); } on = !on; ctx.resume(); this.nivel(nivel); if (on) som.estalo(ctx.currentTime + .02, .5); return on; },
  nivel(v) { nivel = v; if (som) som.zumbido.setTargetAtTime(on ? v * .1 : 0, ctx.currentTime, .05); },
  estalo(v) { if (on) som.estalo(ctx.currentTime, v); },
};
// partida de um traço: duas piscadas e firma (nunca mais que 3 clarões por segundo)
const h = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export function partida(i, t, calmo) {
  if (t <= 0) return 0; if (calmo) return Math.min(1, t / .9);
  const d = h(i + 1) * .55, u = t - d; if (u < 0) return 0;
  if (u < .07) return .5; if (u < .3) return .02; if (u < .39) return .85; if (u < .6 + h(i + 9) * .3) return .05;
  return Math.min(1, .72 + (u - .6) * .9);
}
export const DUR_PARTIDA = 1.6;
