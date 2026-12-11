import { useEffect, useRef, useState } from 'react'
import { Reveal, Magnetic, FlowVideo, useDragRotate, useFadeIn } from '../components/ui'
import { gsap, ScrollTrigger, stickyProgress, reduced } from '../lib/motion'
import { scene } from '../three/state'
import { FINISHES } from '../data/product'
import { createCity, type Mode } from '../lib/city'

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/* ============ 04 PURE PERFORMANCE ============ */
const MODES: { id: Mode; name: string; chaos: number; led: number }[] = [
  { id: 'off', name: 'Off', chaos: 1, led: 0.45 },
  { id: 'ambient', name: 'Ambient', chaos: 0.45, led: 0.8 },
  { id: 'adaptive', name: 'Adaptive', chaos: 0.06, led: 1.25 },
]

export function Performance() {
  const sec = useRef<HTMLElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const crown = useRef<HTMLDivElement>(null)
  const modesRef = useRef<HTMLDivElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const [mode, setMode] = useState<Mode>('off')
  const [level, setLevel] = useState(0.6)
  const [playing, setPlaying] = useState(false)
  const city = useRef<ReturnType<typeof createCity> | null>(null)
  const live = useRef({ chaos: 1, target: 1, level: 0.6 })

  // ondas: o ruído da cidade desenhado como as linhas de luz do filme
  useEffect(() => {
    const c = cv.current!, g = c.getContext('2d')!
    let raf = 0, vis = false, t = 0
    const size = () => { const d = Math.min(devicePixelRatio, 2); c.width = c.clientWidth * d; c.height = c.clientHeight * d }
    size()
    addEventListener('resize', size)
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw) } })
    io.observe(c)
    const draw = () => {
      if (!vis) return
      raf = requestAnimationFrame(draw)
      const L = live.current
      L.chaos += (L.target - L.chaos) * 0.04
      t += reduced() ? 0 : 0.016
      const W = c.width, H = c.height
      g.clearRect(0, 0, W, H)
      g.globalCompositeOperation = 'lighter'
      const lines = 9
      for (let k = 0; k < lines; k++) {
        const ch = L.chaos
        const amp = H * (0.05 + 0.32 * ch) * (0.4 + L.level * 0.8) * (1 - Math.abs(k - 4) / 6)
        g.beginPath()
        for (let x = 0; x <= W; x += 6) {
          const u = x / W
          const env = Math.sin(u * Math.PI)
          const smooth = Math.sin(u * 5.5 + t * 0.9 + k * 0.5) * 0.6 + Math.sin(u * 2.1 - t * 0.5 + k) * 0.4
          const rough = Math.sin(u * 61 + t * 7 + k * 3) * Math.sin(u * 17 - t * 3.3) + Math.sin(u * 133 + t * 11 + k) * 0.5
          const y = H / 2 + env * amp * (smooth * (1 - ch * 0.6) + rough * ch * 0.75)
          if (x === 0) g.moveTo(x, y)
          else g.lineTo(x, y)
        }
        const a = k === 4 ? 0.9 : 0.25
        g.strokeStyle = `rgba(${Math.round(61 + 150 * L.chaos)},${Math.round(155 + 60 * L.chaos)},255,${a})`
        g.lineWidth = (k === 4 ? 1.6 : 1) * Math.min(devicePixelRatio, 2)
        g.shadowColor = '#3d9bff'
        g.shadowBlur = k === 4 ? 14 : 0
        g.stroke()
      }
    }
    return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', size) }
  }, [])

  // posição da pílula dos modos
  useEffect(() => {
    const b = modesRef.current!.querySelector<HTMLElement>(`[data-mode="${mode}"]`)!
    pill.current!.style.left = b.offsetLeft + 'px'
    pill.current!.style.width = b.offsetWidth + 'px'
    const m = MODES.find((x) => x.id === mode)!
    live.current.target = m.chaos
    scene.led = m.led
    scene.pulse = 0.6
    city.current?.setMode(mode)
  }, [mode])

  // coroa: girar com o dedo muda o volume e gira a coroa do 3D
  useEffect(() => {
    const el = crown.current!
    let on = false, last = 0, acc = level * 300
    const ang = (e: PointerEvent) => { const r = el.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI }
    const down = (e: PointerEvent) => { on = true; last = ang(e); el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => {
      if (!on) return
      let a = ang(e), d = a - last
      if (d > 180) d -= 360
      if (d < -180) d += 360
      last = a
      acc = Math.min(300, Math.max(0, acc + d))
      apply(acc / 300)
    }
    const up = () => (on = false)
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up) }
  }, [])
  const apply = (v: number) => {
    const c = Math.min(1, Math.max(0, v))
    setLevel(c)
    live.current.level = c
    scene.dial = c * Math.PI * 3
    crown.current!.style.setProperty('--a', `${c * 300}deg`)
    city.current?.setLevel(c)
  }

  useEffect(() => {
    // para o som ao sair da seção
    const st = ScrollTrigger.create({ trigger: sec.current, start: 'top bottom', end: 'bottom top', onLeave: () => stopSound(), onLeaveBack: () => stopSound() })
    return () => { st.kill(); city.current?.close() }
  }, [])
  const stopSound = () => { city.current?.stop(); setPlaying(false) }
  const toggle = async () => {
    if (playing) return stopSound()
    if (!city.current) { city.current = createCity(); city.current.setMode(mode); city.current.setLevel(level) }
    await city.current.start()
    setPlaying(true)
  }

  const fade = useFadeIn<HTMLDivElement>()
  return (
    <section className="sec sec--clear perf" id="performance" ref={sec} data-pose="performance" data-bg="0">
      <div className="perf__copy" ref={fade}>
        <span className="kicker" data-fade><b>04</b>Pure performance</span>
        <Reveal className="h-l" text={'Turn the city\ndown.'} />
        <p className="lede" data-fade>Switch noise control and watch the street flatten into a single line of light. Press play to hear it: the music stays, the city goes.</p>
        <div className="modes" ref={modesRef} role="group" aria-label="Noise control" data-fade>
          <span className="modes__pill" ref={pill} aria-hidden />
          {MODES.map((m) => (
            <button key={m.id} data-mode={m.id} aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>{m.name}</button>
          ))}
        </div>
        <div className="listen" data-fade>
          <Magnetic>
            <button className="btn btn--solid" onClick={toggle} aria-pressed={playing} data-cursor={playing ? 'Stop' : 'Listen'}>
              <span>{playing ? 'Stop the test' : 'Play the silence test'}</span>
            </button>
          </Magnetic>
          <div
            className="crown" ref={crown} style={{ ['--a' as string]: `${level * 300}deg` }} data-cursor="Turn"
            role="slider" tabIndex={0} aria-label="Volume, turn the crown" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(level * 100)}
            onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') apply(level + 0.05); if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') apply(level - 0.05) }}
          />
          <div className="level mono">
            <span>Turn the crown</span>
            <div className="level__bar" style={{ ['--v' as string]: level }}><i /></div>
          </div>
        </div>
        <p className="small" data-fade style={{ margin: 0 }}>The test is synthesised in your browser. Headphones recommended.</p>
      </div>
      <canvas className="perf__waves" ref={cv} aria-hidden />
      <dl className="specs">
        <div><dt>Noise control</dt><dd>Off · Ambient · Adaptive</dd></div>
        <div><dt>Controls</dt><dd>Knurled crown, two keys</dd></div>
        <div><dt>Charging</dt><dd>USB-C</dd></div>
        <div><dt>Light ring</dt><dd>Shows the listening mode</dd></div>
        <div><dt>Driver size</dt><dd className="tba">—</dd></div>
        <div><dt>Battery life</dt><dd className="tba">—</dd></div>
        <div><dt>Weight</dt><dd className="tba">—</dd></div>
        <div><dt>Frequency range</dt><dd className="tba">—</dd></div>
        <p className="specs__note small">Orbit Audio is a fictional brand. Figures marked — are left blank on purpose: we don't print numbers nobody has measured.</p>
      </dl>
    </section>
  )
}

/* ============ 05 THE COLLECTION ============ */
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
function scramble(el: HTMLElement, to: string) {
  if (reduced()) { el.textContent = to; return }
  let f = 0
  const total = 18
  const run = () => {
    f++
    el.textContent = to.split('').map((ch, i) => (i < (f / total) * to.length ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('')
    if (f < total) requestAnimationFrame(run)
    else el.textContent = to
  }
  run()
}

export function Collection() {
  const drag = useDragRotate<HTMLDivElement>(scene)
  const nameRef = useRef<HTMLSpanElement>(null)
  const [i, setI] = useState(0)
  const pick = (k: number) => {
    setI(k)
    scene.finish = FINISHES[k]
    scene.pulse = 1
    scene.dragVel += 0.09 // um meio giro para mostrar o novo acabamento
    scramble(nameRef.current!, FINISHES[k].name)
  }
  const fade = useFadeIn<HTMLElement>()
  const f = FINISHES[i]
  return (
    <section className="coll" id="collection" data-pose="collection" data-bg="0.22" ref={fade}>
      <div className="coll__name" aria-hidden><span className="h-xl">Orbit One</span></div>
      <div className="coll__top">
        <div style={{ display: 'grid', gap: 18 }}>
          <span className="kicker" data-fade><b>05</b>The collection</span>
          <Reveal className="h-m" text={'One shape.\nThree finishes.'} />
        </div>
        <p className="small" data-fade style={{ maxWidth: '30ch', margin: 0 }}>Same aluminium, same leather, same ring of light. Pick a finish and drag to turn it under the studio lights.</p>
      </div>
      <div className="coll__drag" ref={drag} data-cursor="Drag" aria-hidden />
      <div className="coll__foot">
        <div className="coll__finish" aria-live="polite" data-fade>
          <span className="mono" style={{ color: 'var(--mute)' }}>Finish {String(i + 1).padStart(2, '0')} / {String(FINISHES.length).padStart(2, '0')}</span>
          <span className="h-m" ref={nameRef}>{FINISHES[0].name}</span>
          <span className="small">{f.note}</span>
        </div>
        <div className="swatches" role="group" aria-label="Choose a finish" data-fade>
          {FINISHES.map((x, k) => (
            <button key={x.id} aria-pressed={i === k} aria-label={x.name} onClick={() => pick(k)} data-cursor={x.name}>
              <i style={{ ['--c' as string]: x.swatch }} />
            </button>
          ))}
        </div>
        <div className="coll__cta" data-fade>
          <Magnetic>
            <a className="btn btn--line" href="#experience"><span>Experience Orbit</span><span className="arrow" /></a>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}

/* ============ 06 EXPERIENCE ORBIT ============ */
export function Experience({ onFilm }: { onFilm: () => void }) {
  const sec = useRef<HTMLElement>(null)
  const word = 'Experience Orbit.'
  useEffect(() => {
    const el = sec.current!
    const pin = el.querySelector<HTMLElement>('.exp__pin')!
    const chars = el.querySelectorAll<HTMLElement>('.ch')
    const acts = el.querySelector<HTMLElement>('.exp__actions')!
    const st = stickyProgress(el, (p) => {
      pin.style.setProperty('--s', String(ss(0.0, 0.18, p)))
      pin.style.setProperty('--i', String(1 - ss(0.18, 0.55, p)))
      pin.style.setProperty('--o', String(1 - ss(0.3, 0.5, p)))
      chars.forEach((c, k) => {
        const t = ss(0.36 + k * 0.016, 0.52 + k * 0.016, p)
        c.style.opacity = String(t)
        c.style.transform = `translateY(${(1 - t) * 60}%)`
        c.style.filter = `blur(${(1 - t) * 12}px)`
      })
      acts.style.opacity = String(ss(0.7, 0.82, p))
      acts.style.pointerEvents = p > 0.72 ? 'auto' : 'none'
    })
    return () => st.kill()
  }, [])
  return (
    <section className="sec exp" id="experience" ref={sec} data-opaque>
      <div className="exp__pin">
        <div className="exp__film"><FlowVideo name="ambient" alt="Lines of blue light moving through a dark glass gallery" /></div>
        <div className="exp__slit" aria-hidden />
        <div className="exp__copy">
          <span className="kicker"><b>06</b>Experience Orbit</span>
          <h2 className="h-xl" aria-label={word}>
            {word.split(' ').map((wd, wi) => (
              <span className="wd" key={wi} aria-hidden>
                {wd.split('').map((c, k) => <span className="ch" key={k}>{c}</span>)}
              </span>
            ))}
          </h2>
          <div className="exp__actions" style={{ opacity: 0 }}>
            <Magnetic>
              <button className="btn btn--solid" onClick={onFilm} data-cursor="Play"><span>Watch the film</span><span className="arrow" /></button>
            </Magnetic>
            <Magnetic>
              <a className="btn btn--line" href="#collection"><span>Back to the collection</span></a>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (reduced()) return
    const spans = ref.current!.querySelectorAll('.foot__mark span')
    const tw = gsap.fromTo(spans, { yPercent: 100 }, { yPercent: 0, stagger: 0.05, duration: 1.4, scrollTrigger: { trigger: ref.current, start: 'top 80%', once: true } })
    return () => { tw.scrollTrigger?.kill(); tw.kill() }
  }, [])
  return (
    <footer className="sec foot" ref={ref}>
      <div className="foot__row">
        <div><span className="mono blue">Orbit Audio</span><p className="small">Sound without boundaries.</p></div>
        <div>
          <span className="mono">Explore</span>
          <p className="small"><a href="#sound">The Sound</a> · <a href="#engineered">Engineered</a> · <a href="#comfort">Comfort</a> · <a href="#performance">Performance</a> · <a href="#collection">Collection</a></p>
        </div>
        <div><span className="mono">Film</span><p className="small">Product films generated with Google Flow for this concept. 3D model built in code.</p></div>
        <div><span className="mono">Concept</span><p className="small">Orbit Audio is a fictional brand. Designed and built by GuDev, 2026.</p></div>
      </div>
      <p className="foot__mark" aria-hidden>{'ORBIT'.split('').map((c, i) => <span key={i}>{c}</span>)}</p>
    </footer>
  )
}
