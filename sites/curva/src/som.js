// Som sintetizado (Web Audio), desligado por padrão. Nada de arquivo de áudio.
export function criaSom() {
  let ctx = null, ligado = false, ruido = null;
  function base() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const n = ctx.sampleRate * 0.5; ruido = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function estoura(freq, q, dur, vol, quando = 0) {
    const c = base(), t = c.currentTime + quando;
    const s = c.createBufferSource(); s.buffer = ruido;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(c.destination); s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.02);
  }
  return {
    get ligado() { return ligado; },
    liga(v) { ligado = v; if (v) base(); },
    estalo() { if (!ligado) return; estoura(1800 + Math.random() * 2200, 3, 0.05 + Math.random() * 0.04, 0.5); if (Math.random() < 0.4) estoura(900 + Math.random() * 800, 4, 0.04, 0.3, 0.03); },
    tique() { if (!ligado) return; estoura(4200, 9, 0.025, 0.35); },
    colher() { if (!ligado) return; estoura(600 + Math.random() * 300, 1.5, 0.12, 0.08); },
    aroma() { if (!ligado) return; const c = base(), t = c.currentTime; const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(780, t + 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g).connect(c.destination); o.start(t); o.stop(t + 1); },
  };
}
