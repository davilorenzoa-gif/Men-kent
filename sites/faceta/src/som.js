// FACETA · som do ateliê, todo sintetizado na hora (Web Audio). Nenhum arquivo de áudio.
// Só liga com clique do usuário (botão "Som"), e a escolha fica guardada.

let ctx = null, mestre = null, eco = null, ligado = false;
let laser = null, brilho = null, amb = null, medidor = null;

function ruido(seg = 2) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seg, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}
// sala: resposta ao impulso gerada (ruído com queda exponencial, estéreo descorrelacionado)
function sala(seg = 2.4, queda = 3.2) {
  const n = ctx.sampleRate * seg, b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, queda); }
  return b;
}
const agora = () => ctx.currentTime;
const rampa = (p, v, t = 0.08) => { p.cancelScheduledValues(agora()); p.setTargetAtTime(v, agora(), t); };

function monta() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
  mestre = ctx.createGain(); mestre.gain.value = 0;
  mestre.connect(comp).connect(ctx.destination);
  medidor = ctx.createAnalyser(); medidor.fftSize = 2048; comp.connect(medidor);
  const conv = ctx.createConvolver(); conv.buffer = sala();
  eco = ctx.createGain(); eco.gain.value = 0.32; eco.connect(conv).connect(mestre);

  // ambiente: zumbido grave de oficina + ar filtrado
  amb = ctx.createGain(); amb.gain.value = 0.05; amb.connect(mestre);
  const ar = ctx.createBufferSource(); ar.buffer = ruido(4); ar.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  ar.connect(lp).connect(amb); ar.start();
  [55, 82.4].forEach((f, i) => { const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain(); g.gain.value = i ? 0.12 : 0.22; o.connect(g).connect(amb); o.start(); });

  // laser: dente de serra num passa-faixa + chiado de faísca; volume = velocidade do corte
  laser = { g: ctx.createGain(), o: ctx.createOscillator(), o2: ctx.createOscillator(), bp: ctx.createBiquadFilter(), chi: ctx.createGain() };
  laser.g.gain.value = 0;
  laser.o.type = 'sawtooth'; laser.o.frequency.value = 118; laser.o2.type = 'sine'; laser.o2.frequency.value = 1760;
  laser.bp.type = 'bandpass'; laser.bp.frequency.value = 900; laser.bp.Q.value = 2.5;
  const g2 = ctx.createGain(); g2.gain.value = 0.18;
  laser.o.connect(laser.bp); laser.o2.connect(g2).connect(laser.bp);
  laser.bp.connect(laser.g); laser.g.connect(mestre); laser.g.connect(eco);
  const fa = ctx.createBufferSource(); fa.buffer = ruido(2); fa.loop = true;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200;
  laser.chi.gain.value = 0; fa.connect(hp).connect(laser.chi).connect(mestre);
  laser.o.start(); laser.o2.start(); fa.start();

  // brilho da lanterna: banco de senos agudos com tremolo, volume = quanto está aceso
  brilho = { g: ctx.createGain(), os: [] };
  brilho.g.gain.value = 0; brilho.g.connect(mestre); brilho.g.connect(eco);
  [1318.5, 1975.5, 2637, 3520, 4186].forEach((f, i) => {
    const o = ctx.createOscillator(); o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.004);
    const g = ctx.createGain(); g.gain.value = 0.06 / (1 + i * 0.4);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 3 + i * 1.7; const lg = ctx.createGain(); lg.gain.value = g.gain.value * 0.9;
    lfo.connect(lg).connect(g.gain); o.connect(g).connect(brilho.g); o.start(); lfo.start(); brilho.os.push(o);
  });
}

// sino de vidro: parciais inarmônicos de uma taça (1, 2,76, 5,40, 8,93)
function sino(base = 660, vol = 0.22, dur = 2.6, quando = 0) {
  if (!ligado) return;
  const t = agora() + quando;
  [1, 2.76, 5.4, 8.93].forEach((r, i) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = base * r;
    const g = ctx.createGain(); const v = vol / (1 + i * 1.6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur / (1 + i * 0.7));
    o.connect(g); g.connect(mestre); g.connect(eco); o.start(t); o.stop(t + dur + 0.1);
  });
}
// estalo do corte: baque grave + lasca de ruído + um "ping" de pedra
function estalo(i = 0) {
  if (!ligado) return;
  const t = agora();
  const n = ctx.createBufferSource(); n.buffer = ruido(0.2);
  const hp = ctx.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 2400 + i * 300; hp.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.55, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  n.connect(hp).connect(g); g.connect(mestre); g.connect(eco); n.start(t);
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
  const go = ctx.createGain(); go.gain.setValueAtTime(0.5, t); go.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(go).connect(mestre); o.start(t); o.stop(t + 0.25);
  sino(1400 + i * 160, 0.06, 0.6, 0.01);
}
// casca se desfazendo: grãos curtinhos espalhados em 1,2 s
function esfarela() {
  if (!ligado) return;
  const t = agora(), b = ruido(0.05);
  for (let k = 0; k < 46; k++) {
    const q = t + Math.pow(Math.random(), 1.6) * 1.2;
    const n = ctx.createBufferSource(); n.buffer = b; n.playbackRate.value = 0.6 + Math.random() * 1.4;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 4000; f.Q.value = 3;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.12 + Math.random() * 0.12, q); g.gain.exponentialRampToValueAtTime(0.001, q + 0.03);
    n.connect(f).connect(g).connect(mestre); n.start(q); n.stop(q + 0.05);
  }
}
function tique(vol = 0.08, f = 3200) {
  if (!ligado) return;
  const t = agora(), o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
  const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
  o.connect(g).connect(mestre); o.start(t); o.stop(t + 0.05);
}

export const som = {
  get ligado() { return ligado; },
  liga(on) {
    if (on && !ctx) monta();
    if (!ctx) return;
    ligado = on;
    if (on) ctx.resume();
    rampa(mestre.gain, on ? 0.9 : 0, 0.25);
  },
  pausa(p) { if (ctx && ligado) p ? ctx.suspend() : ctx.resume(); },
  // velocidade do corte (0–1) e progresso (o tom sobe ao longo dos 6 cortes)
  laser(vel, p) {
    if (!ligado) return;
    rampa(laser.g.gain, Math.min(0.32, vel * 0.32), 0.05);
    rampa(laser.chi.gain, Math.min(0.09, vel * 0.09), 0.05);
    rampa(laser.o.frequency, 110 + p * 70, 0.1);
    rampa(laser.bp.frequency, 700 + p * 900 + vel * 500, 0.06);
  },
  brilho(h) { if (ligado) { rampa(brilho.g.gain, h * h * 0.55, 0.06); brilho.os.forEach((o, i) => rampa(o.detune, h * 60 + i, 0.2)); } },
  ambiente(v) { if (ligado) rampa(amb.gain, v, 0.6); },
  // nível de saída (RMS), só pra conferir no teste automático
  nivel() { if (!medidor) return 0; const d = new Float32Array(medidor.fftSize); medidor.getFloatTimeDomainData(d); let q = 0; for (const v of d) q += v * v; return Math.sqrt(q / d.length); },
  sino, estalo, esfarela, tique,
};
