// Som todo sintetizado. Só toca depois de um gesto.
let ac, ruidoBuf, ligado = true;
export const som = {
  get on() { return ligado; }, set on(v) { ligado = v; },
  abre() { if (!ligado) return null; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ruidoBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } if (ac.state === 'suspended') ac.resume(); } catch (e) { return null; } return ac; },
  pum(grave = 1) { // sopro com lábio batendo: serra grave picotada + ruído, tudo num filtro
    if (!this.abre()) return; const t = ac.currentTime, d = .16 + Math.random() * .3, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(), p = ac.createOscillator(), pg = ac.createGain(), n = ac.createBufferSource(), ng = ac.createGain();
    const b = (62 + Math.random() * 46) * grave; o.type = 'sawtooth'; o.frequency.setValueAtTime(b * 1.2, t); o.frequency.linearRampToValueAtTime(b * (.7 + Math.random() * .7), t + d);
    p.type = 'square'; p.frequency.setValueAtTime(24 + Math.random() * 16, t); p.frequency.linearRampToValueAtTime(15, t + d); pg.gain.value = .5; f.type = 'lowpass'; f.frequency.value = 520 * grave + 180; f.Q.value = 5;
    const am = ac.createGain(); am.gain.value = .5; p.connect(pg).connect(am.gain); n.buffer = ruidoBuf; ng.gain.value = .12; n.connect(ng).connect(am); o.connect(am); am.connect(f).connect(g).connect(ac.destination);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + .02); g.gain.setValueAtTime(.3, t + d * .7); g.gain.exponentialRampToValueAtTime(.001, t + d);
    [o, p, n].forEach(x => { x.start(t); x.stop(t + d + .02); });
  },
  ploc() { if (!ac || !ligado) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(210 + Math.random() * 70, t); o.frequency.exponentialRampToValueAtTime(55, t + .11); g.gain.setValueAtTime(.32, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .16);
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), k = ac.createGain(); n.buffer = ruidoBuf; f.type = 'bandpass'; f.frequency.value = 900; k.gain.setValueAtTime(.12, t); k.gain.exponentialRampToValueAtTime(.001, t + .07); n.connect(f).connect(k).connect(ac.destination); n.start(t, Math.random() * .8); n.stop(t + .08); },
};
