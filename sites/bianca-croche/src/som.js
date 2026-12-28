// tudo sintetizado, nada de arquivo
let c, m, on = true, ninar = 0, prox = 0, passo = 0, tk = 0, vt, vf;
export const som = {
  ligar() { if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); m = c.createGain(); m.gain.value = on ? .5 : 0; m.connect(c.destination); } if (c.state === 'suspended') c.resume(); },
  mudo(v) { on = !v; if (m) m.gain.setTargetAtTime(on ? .5 : 0, c.currentTime, .05); },
  nota(f, d = .3, v = .2, tipo = 'sine', ate = f, quando = 0) { if (!c || !on) return; const t = c.currentTime + quando, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ate, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(m); o.start(t); o.stop(t + d + .02); },
  ponto() { const a = performance.now(); if (a - tk < 55) return; tk = a; this.nota(900 + Math.random() * 500, .035, .035, 'triangle', 500); },
  encaixe() { this.nota(330, .16, .22, 'sine', 180); this.nota(660, .2, .07, 'triangle', 880, .04); },
  guincho(b = 1) { this.nota(620 * b, .13, .13, 'triangle', 1050 * b); this.nota(980 * b, .16, .1, 'triangle', 700 * b, .12); },
  espirro() { this.nota(700, .1, .1, 'triangle', 1200); this.nota(1500, .12, .12, 'square', 300, .16); },
  caixinha(f, v = .16, q = 0) { this.nota(f, 1.5, v, 'sine', f, q); this.nota(f * 3.01, .5, v * .22, 'sine', f * 3.01, q); },
  bee() { for (let i = 0; i < 5; i++) this.nota(430 + (i % 2) * 34, .11, .1, 'sawtooth', 415 + (i % 2) * 34, i * .085); },
  piu() { this.nota(2100, .09, .09, 'sine', 3100); this.nota(2300, .1, .08, 'sine', 3300, .13); },
  baleia() { this.nota(190, 1.1, .2, 'sine', 430); this.nota(410, 1.2, .13, 'sine', 170, .9); this.nota(382, 1.1, .06, 'triangle', 860); },
  vento(k) { if (!c || (!vt && k < .01)) return; if (!vt) { const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); let x = 0; for (let i = 0; i < d.length; i++) { x = x * .97 + (Math.random() * 2 - 1) * .1; d[i] = x; } const n = c.createBufferSource(); n.buffer = b; n.loop = true; vf = c.createBiquadFilter(); vf.type = 'bandpass'; vf.Q.value = .6; vt = c.createGain(); vt.gain.value = 0; n.connect(vf).connect(vt).connect(m); n.start(); } vt.gain.setTargetAtTime(k * .9, c.currentTime, .15); vf.frequency.setTargetAtTime(260 + k * 700, c.currentTime, .2); },
  // cantiga original, 3 por 4, bem devagar
  noite(k) { ninar = k; if (!c || !on || k < .25) { prox = 0; return; } const t = c.currentTime; if (!prox) { prox = t + .1; } const S = [523, 0, 659, 784, 0, 659, 587, 0, 698, 880, 0, 0, 784, 0, 659, 523, 0, 587, 659, 0, 0, 392, 0, 0]; while (prox < t + .25) { const f = S[passo % 24]; if (f) this.caixinha(f, .1 * k, prox - t); if (passo % 6 === 0) this.caixinha([262, 294, 330, 262][(passo / 6) % 4 | 0], .07 * k, prox - t); passo++; prox += .36; } },
};
