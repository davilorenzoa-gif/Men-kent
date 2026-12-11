import { useEffect, useRef, useState } from 'react'
import { Reveal, Magnetic, FlowVideo, useDragRotate, useFadeIn } from '../components/ui'
import { gsap, ScrollTrigger, stickyProgress, reduced } from '../lib/motion'
import { scene } from '../three/state'
import { FINISHES } from '../data/product'
import { createCity, type Mode } from '../lib/city'
import Matter from 'matter-js'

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
  const sec = useRef<HTMLElement>(null)
  const nameRef = useRef<HTMLSpanElement>(null)
  const bigRef = useRef<HTMLSpanElement>(null)
  const [i, setI] = useState(0)
  const pick = (k: number, e?: React.MouseEvent) => {
    if (k === i) return
    setI(k)
    scene.finish = FINISHES[k]
    scene.pulse = 1.2
    scene.dragVel += 0.2 // giro de sabor: o fone dá uma volta mostrando o acabamento novo
    scramble(nameRef.current!, FINISHES[k].name)
    // a cor nova cobre a tela a partir da bolinha tocada
    const el = sec.current!
    const r = el.getBoundingClientRect()
    const x = e ? e.clientX - r.left : r.width / 2, y = e ? e.clientY - r.top : r.height - 60
    const wash = document.createElement('div')
    wash.className = 'coll__wash'
    wash.style.background = WASH[k]
    el.querySelector('.coll__washes')!.appendChild(wash)
    gsap.fromTo(wash, { clipPath: `circle(0px at ${x}px ${y}px)` }, {
      clipPath: `circle(${Math.hypot(r.width, r.height) * 1.1}px at ${x}px ${y}px)`, duration: reduced() ? 0 : 1.1, ease: 'expo.inOut',
      onComplete: () => { const all = el.querySelectorAll('.coll__wash'); all.forEach((w, n) => n < all.length - 1 && w.remove()) },
    })
    el.dataset.tone = k === 1 ? 'light' : 'dark'
    const big = bigRef.current!
    gsap.timeline()
      .to(big, { yPercent: -60, rotateX: 70, opacity: 0, duration: 0.35, ease: 'power2.in' })
      .add(() => { big.textContent = FINISHES[k].name })
      .fromTo(big, { yPercent: 60, rotateX: -70, opacity: 0 }, { yPercent: 0, rotateX: 0, opacity: 1, duration: 0.9, ease: 'expo.out' })
  }
  const fade = useFadeIn<HTMLDivElement>()
  const f = FINISHES[i]
  return (
    <section className="coll" id="collection" data-pose="collection" data-bg="0.22" ref={sec} data-tone="dark">
      <div className="coll__washes" aria-hidden><div className="coll__wash" style={{ background: WASH[0] }} /></div>
      <div className="coll__name" aria-hidden><span className="h-xl" ref={bigRef}>{FINISHES[0].name}</span></div>
      <div className="coll__inner" ref={fade}>
        <div className="coll__top">
          <div style={{ display: 'grid', gap: 18 }}>
            <span className="kicker" data-fade><b>05</b>The collection</span>
            <Reveal className="h-m" text={'One shape.\nThree finishes.'} />
          </div>
          <p className="small" data-fade style={{ maxWidth: '30ch', margin: 0 }}>Same aluminium, same leather, same ring of light. Pick a finish and the whole room changes with it. Drag to turn.</p>
        </div>
        <div className="coll__drag" ref={drag} data-cursor="Drag" aria-hidden />
        <div className="coll__foot">
          <div className="coll__finish" aria-live="polite" data-fade>
            <span className="mono coll__count">Finish {String(i + 1).padStart(2, '0')} / {String(FINISHES.length).padStart(2, '0')}</span>
            <span className="h-m" ref={nameRef}>{FINISHES[0].name}</span>
            <span className="small">{f.note}</span>
          </div>
          <div className="swatches" role="group" aria-label="Choose a finish" data-fade>
            {FINISHES.map((x, k) => (
              <button key={x.id} aria-pressed={i === k} aria-label={x.name} onClick={(e) => pick(k, e)} data-cursor={x.name}>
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
      </div>
    </section>
  )
}
const WASH = ['radial-gradient(ellipse 70% 60% at 50% 45%, #1c2024, #08090b 75%)', 'radial-gradient(ellipse 70% 60% at 50% 45%, #e4e8eb, #b9c0c6 80%)', 'radial-gradient(ellipse 70% 60% at 50% 45%, #18294d, #070c19 78%)']

/* ============ 06 EXPERIENCE ORBIT: a página cai (efeito 3 do vídeo de referência) ============ */
const CHIPS = ['Graphite', 'Ice', 'Cobalt', 'USB-C', 'Adaptive', 'Ring of light', 'Knurled crown', 'Leather']

export function Experience({ onFilm }: { onFilm: () => void }) {
  const sec = useRef<HTMLElement>(null)
  const [dropped, setDropped] = useState(false)
  const api = useRef<{ drop: () => void; rebuild: () => void } | null>(null)
  const word = 'Experience Orbit.'
  useEffect(() => {
    const el = sec.current!
    const pin = el.querySelector<HTMLElement>('.exp__pin')!
    const chars = [...el.querySelectorAll<HTMLElement>('.ch')]
    const chips = [...el.querySelectorAll<HTMLElement>('.chip')]
    const acts = el.querySelector<HTMLElement>('.exp__actions')!
    let engine: Matter.Engine | null = null
    let bodies: { el: HTMLElement; b: Matter.Body; hx: number; hy: number }[] = []
    let raf = 0, isDropped = false
    let grab: { c: Matter.Constraint; id: number } | null = null

    const drop = () => {
      if (isDropped) return
      isDropped = true
      setDropped(true)
      engine = Matter.Engine.create({ gravity: { x: 0, y: 1.1 } })
      const pr = pin.getBoundingClientRect()
      const W = pr.width, H = pr.height, t = 200
      Matter.Composite.add(engine.world, [
        Matter.Bodies.rectangle(W / 2, H + t / 2 - 18, W * 3, t, { isStatic: true }),
        Matter.Bodies.rectangle(-t / 2, H / 2, t, H * 4, { isStatic: true }),
        Matter.Bodies.rectangle(W + t / 2, H / 2, t, H * 4, { isStatic: true }),
      ])
      bodies = [...chars, ...chips].map((c, n) => {
        c.style.transform = ''
        const r = c.getBoundingClientRect()
        const hx = r.left - pr.left + r.width / 2, hy = r.top - pr.top + r.height / 2
        const isChip = c.classList.contains('chip')
        const b = Matter.Bodies.rectangle(isChip ? W * (0.15 + Math.random() * 0.7) : hx, isChip ? -60 - n * 40 : hy, r.width * 0.92, r.height * (isChip ? 1 : 0.72), {
          chamfer: { radius: isChip ? r.height / 2 - 1 : 6 }, restitution: 0.35, friction: 0.25, frictionAir: 0.012, density: 0.002,
        })
        if (!isChip) Matter.Body.setAngularVelocity(b, (Math.random() - 0.5) * 0.12)
        return { el: c, b, hx, hy }
      })
      Matter.Composite.add(engine.world, bodies.map((x) => x.b))
      chips.forEach((c) => c.classList.add('on'))
      let prev = performance.now()
      const step = (now: number) => {
        raf = requestAnimationFrame(step)
        Matter.Engine.update(engine!, Math.min(now - prev, 32))
        prev = now
        for (const x of bodies) x.el.style.transform = `translate(${x.b.position.x - x.hx}px, ${x.b.position.y - x.hy}px) rotate(${x.b.angle}rad)`
      }
      raf = requestAnimationFrame(step)
    }
    const rebuild = () => {
      if (!isDropped) return
      cancelAnimationFrame(raf)
      isDropped = false
      setDropped(false)
      if (engine) { Matter.Engine.clear(engine); engine = null }
      gsap.to(chars, { x: 0, y: 0, rotate: 0, duration: 1.1, ease: 'expo.out', stagger: 0.03, clearProps: 'transform' })
      chips.forEach((c) => { c.classList.remove('on'); c.style.transform = '' })
      bodies = []
    }
    api.current = { drop, rebuild }

    // pegar e arremessar
    const pt = (e: PointerEvent) => { const r = pin.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top } }
    const down = (e: PointerEvent) => {
      if (!engine) return
      const x = bodies.find((b) => b.el === (e.target as HTMLElement).closest('.ch, .chip'))
      if (!x) return
      e.preventDefault()
      const p = pt(e)
      const c = Matter.Constraint.create({ pointA: p, bodyB: x.b, pointB: { x: p.x - x.b.position.x, y: p.y - x.b.position.y }, stiffness: 0.12, damping: 0.08, length: 0 })
      Matter.Composite.add(engine.world, c)
      grab = { c, id: e.pointerId }
      pin.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => { if (grab && e.pointerId === grab.id) grab.c.pointA = pt(e) }
    const up = () => { if (grab && engine) Matter.Composite.remove(engine.world, grab.c); grab = null }
    pin.addEventListener('pointerdown', down)
    pin.addEventListener('pointermove', move)
    pin.addEventListener('pointerup', up)
    pin.addEventListener('pointercancel', up)

    const st = stickyProgress(el, (p) => {
      pin.style.setProperty('--s', String(ss(0.0, 0.16, p)))
      pin.style.setProperty('--i', String(1 - ss(0.16, 0.45, p)))
      pin.style.setProperty('--o', String(1 - ss(0.28, 0.42, p)))
      if (!isDropped) chars.forEach((c, k) => {
        const t = ss(0.34 + k * 0.012, 0.46 + k * 0.012, p)
        c.style.opacity = String(t)
        c.style.transform = `translateY(${(1 - t) * 60}%)`
      })
      acts.style.opacity = String(ss(0.5, 0.6, p))
      acts.style.pointerEvents = p > 0.52 ? 'auto' : 'none'
      if (p > 0.62 && !isDropped && !reduced()) drop()
      if (p < 0.3 && isDropped) rebuild()
    })
    return () => { st.kill(); cancelAnimationFrame(raf); pin.removeEventListener('pointerdown', down); pin.removeEventListener('pointermove', move); pin.removeEventListener('pointerup', up); pin.removeEventListener('pointercancel', up) }
  }, [])
  return (
    <section className="sec exp" id="experience" ref={sec} data-opaque>
      <div className="exp__pin">
        <div className="exp__film"><FlowVideo name="ambient" alt="Lines of blue light moving through a dark glass gallery" /></div>
        <div className="exp__slit" aria-hidden />
        <div className="exp__chips" aria-hidden>{CHIPS.map((c) => <span className="chip mono" key={c}>{c}</span>)}</div>
        <div className="exp__copy">
          <span className="kicker"><b>06</b>Experience Orbit</span>
          <h2 className="h-xl" aria-label={word}>
            {word.split(' ').map((wd, wi) => (
              <span className="wd" key={wi} aria-hidden>
                {wd.split('').map((c, k) => <span className="ch" key={k} data-cursor="Throw">{c}</span>)}
              </span>
            ))}
          </h2>
          <div className="exp__actions" style={{ opacity: 0 }}>
            <Magnetic>
              <button className="btn btn--solid" onClick={onFilm} data-cursor="Play"><span>Watch the film</span><span className="arrow" /></button>
            </Magnetic>
            <button className="btn btn--line" onClick={() => (dropped ? api.current?.rebuild() : api.current?.drop())}>
              <span>{dropped ? 'Put it back together' : 'Let it fall'}</span>
            </button>
          </div>
          <p className="exp__hint mono" style={{ opacity: dropped ? 1 : 0 }}>Grab a letter and throw it</p>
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
