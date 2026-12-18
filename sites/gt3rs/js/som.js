/* Som sintetizado (Web Audio), nada gravado: boxer de 6 cilindros aspirado + vento do túnel.
   6 cilindros, 4 tempos = 3 explosões por volta → frequência base = rpm/60*3. */
(function () {
  'use strict';
  var ctx = null, mestre, motor, vento, ligado = false;
  function criar() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    mestre = ctx.createGain(); mestre.gain.value = 0; mestre.connect(ctx.destination);
    var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 6; comp.connect(mestre);

    // motor: 3 osciladores + distorção suave + filtro que abre com o giro
    var mg = ctx.createGain(); mg.gain.value = 0;
    var filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.Q.value = 2.2; filtro.frequency.value = 500;
    var ws = ctx.createWaveShaper(); var c = new Float32Array(1024);
    for (var i = 0; i < 1024; i++) { var x = i / 511.5 - 1; c[i] = Math.tanh(x * 2.6); } ws.curve = c;
    var oscs = [[1, 'sawtooth', .5], [2, 'square', .18], [.5, 'sawtooth', .35], [3, 'sawtooth', .08]].map(function (d) {
      var o = ctx.createOscillator(); o.type = d[1]; var g = ctx.createGain(); g.gain.value = d[2];
      o.connect(g); g.connect(ws); o.start(); return { o: o, k: d[0] };
    });
    ws.connect(filtro); filtro.connect(mg); mg.connect(comp);
    // admissão: ruído filtrado
    var rb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), rd = rb.getChannelData(0);
    for (i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
    var ru = ctx.createBufferSource(); ru.buffer = rb; ru.loop = true; ru.start();
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.value = 900;
    var rg = ctx.createGain(); rg.gain.value = 0; ru.connect(bp); bp.connect(rg); rg.connect(comp);
    motor = { g: mg, f: filtro, oscs: oscs, rg: rg, bp: bp };

    // vento
    var ru2 = ctx.createBufferSource(); ru2.buffer = rb; ru2.loop = true; ru2.start();
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
    var vg = ctx.createGain(); vg.gain.value = 0; ru2.connect(lp); lp.connect(vg); vg.connect(comp);
    vento = { g: vg, f: lp };
  }
  function suave(p, v) { if (!ctx) return; p.setTargetAtTime(v, ctx.currentTime, .04); }
  window.Som = {
    ligar: function (on) {
      if (on && !ctx) criar();
      ligado = on; if (!ctx) return;
      if (on && ctx.state === 'suspended') ctx.resume();
      mestre.gain.setTargetAtTime(on ? .5 : 0, ctx.currentTime, .15);
    },
    ligado: function () { return ligado; },
    motor: function (rpm, carga) { // carga 0..1 (0 = em silêncio)
      if (!ctx || !ligado) return;
      var f = Math.max(18, rpm / 60 * 3);
      motor.oscs.forEach(function (o) { suave(o.o.frequency, f * o.k); });
      suave(motor.f.frequency, 380 + rpm * .42);
      suave(motor.g.gain, carga * (.22 + rpm / 9000 * .3));
      suave(motor.rg.gain, carga * rpm / 9000 * .12); suave(motor.bp.frequency, 600 + rpm * .25);
    },
    vento: function (v) { // v 0..1
      if (!ctx || !ligado) return;
      suave(vento.g.gain, v * v * .55); suave(vento.f.frequency, 220 + v * 2400);
    }
  };
})();
