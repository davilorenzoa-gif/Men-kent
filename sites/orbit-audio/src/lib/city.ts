/**
 * Teste de silêncio: uma cidade sintetizada (ruído marrom + passagens de carro + estalos) e uma
 * música simples por cima. O modo de redução de ruído só mexe na cidade; a música fica.
 * Tudo gerado no navegador, sem arquivo de áudio.
 */
export type Mode = 'off' | 'ambient' | 'adaptive'

export function createCity() {
  const ctx = new AudioContext()
  const master = ctx.createGain()
  master.gain.value = 0.0001
  master.connect(ctx.destination)

  // ruído marrom
  const len = ctx.sampleRate * 4
  const buf = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c)
    let last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      last = (last + 0.02 * w) / 1.02
      d[i] = last * 3.2
    }
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buf
  noise.loop = true
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 5000
  const city = ctx.createGain()
  city.gain.value = 1
  // passagens de carro: o volume sobe e desce devagar
  const swell = ctx.createGain()
  swell.gain.value = 0.7
  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.13
  const lfoAmt = ctx.createGain()
  lfoAmt.gain.value = 0.35
  lfo.connect(lfoAmt).connect(swell.gain)
  noise.connect(swell).connect(lp).connect(city).connect(master)

  // estalos e buzina ao longe
  const clatter = setInterval(() => {
    if (ctx.state !== 'running') return
    const t = ctx.currentTime
    const b = ctx.createBufferSource()
    b.buffer = buf
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 900 + Math.random() * 2400
    bp.Q.value = 6
    const g = ctx.createGain()
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.5 + Math.random() * 0.6, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
    b.connect(bp).connect(g).connect(lp)
    b.start(t, Math.random() * 3, 0.25)
  }, 700)

  // música: acorde lento em Lá menor com respiração
  const music = ctx.createGain()
  music.gain.value = 0.11
  music.connect(master)
  const notes = [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]]
  const oscs = [0, 1, 2].map(() => {
    const o = ctx.createOscillator()
    o.type = 'triangle'
    const g = ctx.createGain()
    g.gain.value = 0.33
    o.connect(g).connect(music)
    o.start()
    return o
  })
  let step = 0
  const chord = () => {
    const t = ctx.currentTime
    notes[step % 4].forEach((f, i) => oscs[i].frequency.setTargetAtTime(f, t, 0.25))
    step++
  }
  chord()
  const chords = setInterval(chord, 2400)

  noise.start()
  lfo.start()

  let level = 0.6
  let on = false
  const apply = (mode: Mode) => {
    const t = ctx.currentTime
    const cfg = { off: [5200, 1], ambient: [1600, 0.38], adaptive: [260, 0.035] }[mode]
    lp.frequency.setTargetAtTime(cfg[0], t, 0.25)
    city.gain.setTargetAtTime(cfg[1], t, 0.3)
  }
  return {
    async start() { await ctx.resume(); on = true; master.gain.setTargetAtTime(level * 0.5, ctx.currentTime, 0.2) },
    stop() { on = false; master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15) },
    setMode: apply,
    setLevel(v: number) { level = v; if (on) master.gain.setTargetAtTime(v * 0.5, ctx.currentTime, 0.08) },
    close() { clearInterval(clatter); clearInterval(chords); ctx.close() },
  }
}
