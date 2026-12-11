import { useEffect, useRef, useState } from 'react'
import { Reveal, Magnetic, FlowVideo, useDragRotate, useFadeIn } from '../components/ui'
import { gsap, ScrollTrigger, stickyProgress, reduced } from '../lib/motion'
import { scene, labels, type LabelPart } from '../three/state'
import { asset } from '../lib/assets'

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/* ============ HERO ============ */
export function Hero({ onFilm }: { onFilm: () => void }) {
  const drag = useDragRotate<HTMLDivElement>(scene)
  const ui = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const els = ui.current!.querySelectorAll('[data-in]')
    if (reduced()) return
    gsap.set(els, { autoAlpha: 0, y: 16 })
    const on = () => gsap.to(els, { autoAlpha: 1, y: 0, stagger: 0.08, delay: 0.5, duration: 1.2 })
    if ((window as unknown as { __orbitIn?: boolean }).__orbitIn) on()
    else addEventListener('orbit:intro', on, { once: true })
    return () => removeEventListener('orbit:intro', on)
  }, [])
  return (
    <section className="hero" id="top" data-pose="hero" data-bg="0.42">
      <h1 className="hero__title" aria-label="Sound without boundaries.">
        <Reveal as="span" className="h-xl l1" text="Sound without" immediate />
        <Reveal as="span" className="h-xl l2" text="boundaries." immediate delay={0.12} />
      </h1>
      <div className="hero__drag" ref={drag} data-cursor="Drag" aria-hidden />
      <div className="hero__ui" ref={ui}>
        <div className="hero__tag mono" data-in>
          <span>Orbit One — over-ear, wireless</span>
          <span>Drag the headphones to turn them</span>
        </div>
        <div className="hero__foot">
          <p className="lede" data-in>Brushed aluminium, soft leather and a ring of light. Built so that nothing stands between you and the recording.</p>
          <div className="hero__hint mono" data-in aria-hidden><span>Scroll</span><i /></div>
          <div className="hero__actions" data-in>
            <Magnetic>
              <a className="btn btn--solid" href="#sound"><span>Discover Orbit One</span><span className="arrow" /></a>
            </Magnetic>
            <button className="btn btn--line" onClick={onFilm} data-cursor="Play"><span>Film</span></button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============ 01 THE SOUND ============ */
export function Sound() {
  const sec = useRef<HTMLElement>(null)
  const title = 'Silence first. Then everything you came to hear.'
  useEffect(() => {
    const el = sec.current!
    const pin = el.querySelector<HTMLElement>('.sound__pin')!
    const b = el.querySelector<HTMLElement>('.sound__film .b')!
    const ring = el.querySelector<HTMLElement>('.sound__ring')!
    const copy = el.querySelector<HTMLElement>('.sound__copy')!
    const words = el.querySelectorAll('.w')
    const st = stickyProgress(el, (p) => {
      const w = innerWidth, h = innerHeight
      const r0 = Math.min(w, h) * 0.13, r1 = Math.hypot(w, h) / 2 + 30
      const e = ss(0.02, 0.45, p)
      pin.style.setProperty('--r', `${r0 + (r1 - r0) * e * e}px`)
      ring.style.opacity = String(1 - ss(0.3, 0.44, p))
      b.style.opacity = String(ss(0.5, 0.66, p))
      pin.style.setProperty('--shade', String(ss(0.42, 0.58, p)))
      copy.style.opacity = String(ss(0.44, 0.56, p))
      copy.style.transform = `translateY(${(1 - ss(0.44, 0.6, p)) * 40}px)`
      const lit = ss(0.52, 0.9, p) * words.length
      words.forEach((wd, i) => wd.classList.toggle('on', i < lit))
    })
    return () => st.kill()
  }, [])
  return (
    <section className="sec sound" id="sound" ref={sec} data-opaque>
      <div className="sound__pin">
        <div className="sound__film">
          <FlowVideo name="logo-reveal" className="a" alt="Close-up of the Orbit logo engraved on the aluminium cap, pulling back to the ring of light" />
          <FlowVideo name="hero-rotunda" className="b" alt="Orbit One floating in a concrete rotunda" />
        </div>
        <div className="sound__ring" aria-hidden />
        <div className="sound__shade" />
        <div className="sound__top">
          <span className="kicker"><b>01</b>The Sound</span>
          <span className="sound__meta mono">Orbit One · Film</span>
        </div>
        <div className="sound__copy" style={{ opacity: 0 }}>
          <h2 className="h-l" aria-label={title}>
            {title.split(' ').map((w, i) => <span className="w" key={i} aria-hidden>{w} </span>)}
          </h2>
          <p className="lede">Orbit One opens a quiet room around you and lets the recording fill it. No boost, no tricks. The track, the way it was mixed.</p>
        </div>
      </div>
    </section>
  )
}

/* ============ 02 ENGINEERED TO FEEL ============ */
const LAYERS: { part: LabelPart; name: string; tag: string; label: string; at: number; dx: number; dy: number }[] = [
  { part: 'cap', name: 'Brushed aluminium cap', tag: 'Shell', label: 'Aluminium cap', at: 0.16, dx: -40, dy: -110 },
  { part: 'ring', name: 'Ring of light', tag: 'Status', label: 'Ring of light', at: 0.28, dx: 24, dy: 80 },
  { part: 'driver', name: 'Dynamic driver', tag: 'Sound', label: 'Dynamic driver', at: 0.42, dx: -70, dy: -120 },
  { part: 'cushion', name: 'Leather cushion', tag: 'Contact', label: 'Leather cushion', at: 0.56, dx: -110, dy: 100 },
  { part: 'dial', name: 'Knurled control crown', tag: 'Control', label: 'Control crown', at: 0.7, dx: 30, dy: 70 },
]

export function Engineered() {
  const sec = useRef<HTMLElement>(null)
  const [on, setOn] = useState(-1)
  useEffect(() => {
    const el = sec.current!
    const ls = [...el.querySelectorAll<HTMLElement>('.label')]
    ls.forEach((l, i) => labels.set(l, LAYERS[i].part))
    const bar = el.querySelector<HTMLElement>('.eng__progress')!
    const st = stickyProgress(el, (p) => {
      let k = -1
      LAYERS.forEach((L, i) => { if (p >= L.at) k = i })
      setOn(k)
      ls.forEach((l, i) => { l.classList.toggle('on', p >= LAYERS[i].at && p < 0.97); l.classList.toggle('last', i === k) })
      bar.style.setProperty('--p', String(p))
    })
    return () => { st.kill(); ls.forEach((l) => labels.delete(l)) }
  }, [])
  return (
    <section className="sec sec--clear eng" id="engineered" ref={sec} data-pose="engineered" data-bg="0.1">
      <div className="eng__pin">
        <div className="eng__copy">
          <span className="kicker"><b>02</b>Engineered to feel</span>
          <Reveal className="h-l" text={'Five layers.\nOne quiet object.'} />
          <p className="lede">Scroll to take Orbit One apart. Every layer has one job, and every surface you touch is metal, leather or light.</p>
          <ol className="eng__list">
            {LAYERS.map((L, i) => (
              <li key={L.part} className={i <= on ? 'on' : ''}>
                <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                <span>{L.name}</span>
                <em>{L.tag}</em>
              </li>
            ))}
          </ol>
        </div>
        {LAYERS.map((L) => (
          <div className="label" key={L.part} style={{ ['--dx' as string]: `${L.dx}px`, ['--dy' as string]: `${L.dy}px` }} aria-hidden>
            <svg width="1" height="1"><line x1="0" y1="0" x2={L.dx + 12} y2={L.dy + (L.dy < 0 ? 28 : 0)} /></svg>
            <i />
            <span>{L.label}</span>
          </div>
        ))}
        <div className="eng__progress mono" aria-hidden><span>Exploded view</span><b /></div>
      </div>
    </section>
  )
}

export function Macro() {
  const sec = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sec.current!
    const frame = el.querySelector<HTMLElement>('.macro__frame')!
    const v = frame.querySelector('video')!
    const a = ScrollTrigger.create({ trigger: frame, start: 'top bottom', end: 'center center', scrub: true, onUpdate: (s) => frame.style.setProperty('--i', `${(1 - s.progress) * 18}%`) })
    const tw = reduced() ? null : gsap.fromTo(v, { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true } })
    return () => { a.kill(); tw?.scrollTrigger?.kill(); tw?.kill() }
  }, [])
  const fade = useFadeIn<HTMLDivElement>()
  return (
    <section className="sec macro" ref={sec} aria-label="Macro details">
      <div className="macro__frame">
        <FlowVideo name="macro" alt="Macro film: brushed aluminium cap, stitched leather cushion, control crown and headband" />
      </div>
      <div className="macro__row" ref={fade}>
        <h3 className="h-m" data-fade>Close enough to see the grain of the metal.</h3>
        <p className="lede" data-fade>Concentric brushing on the cap, a stitched seam on every cushion, a crown cut with fine knurling so your thumb finds it without looking.</p>
      </div>
    </section>
  )
}

/* ============ 03 BEYOND COMFORT ============ */
export function Comfort() {
  const track = useRef<HTMLDivElement>(null)
  const [f, setF] = useState(0)
  const set = (v: number) => {
    const c = Math.min(1, Math.max(0, v))
    scene.fit = c
    setF(c)
  }
  useEffect(() => {
    const t = track.current!
    let on = false
    const at = (e: PointerEvent) => {
      const r = t.getBoundingClientRect()
      set((e.clientX - r.left) / r.width)
    }
    const down = (e: PointerEvent) => { on = true; t.setPointerCapture(e.pointerId); at(e) }
    const move = (e: PointerEvent) => on && at(e)
    const up = () => (on = false)
    t.addEventListener('pointerdown', down)
    t.addEventListener('pointermove', move)
    t.addEventListener('pointerup', up)
    // na primeira vez, o arco se ajusta sozinho para mostrar o gesto
    const o = { v: 0 }
    const st = ScrollTrigger.create({
      trigger: t, start: 'top 75%', once: true,
      onEnter: () => { if (!reduced()) gsap.timeline().to(o, { v: 0.75, duration: 1.4, ease: 'power2.inOut', onUpdate: () => set(o.v) }).to(o, { v: 0.35, duration: 1.1, ease: 'power2.inOut', onUpdate: () => set(o.v) }) },
    })
    return () => { st.kill(); t.removeEventListener('pointerdown', down); t.removeEventListener('pointermove', move); t.removeEventListener('pointerup', up) }
  }, [])
  const fade = useFadeIn<HTMLDivElement>()
  return (
    <section className="sec sec--clear comfort" id="comfort" data-pose="comfort" data-bg="0.08">
      <div className="comfort__copy" ref={fade}>
        <span className="kicker" data-fade><b>03</b>Beyond comfort</span>
        <Reveal className="h-l" text={'Made to be\nforgotten.'} />
        <p className="lede" data-fade>The best headphones disappear after a minute. The band slides on a metal rail and the cups pivot to follow the shape of your head. Try it.</p>
        <div className="fit" data-fade>
          <div className="fit__head mono"><span>Band extension</span><output>{String(Math.round(f * 10)).padStart(2, '0')} / 10</output></div>
          <div
            className="fit__track" ref={track} style={{ ['--f' as string]: `${f * 100}%` }} data-cursor="Slide"
            role="slider" tabIndex={0} aria-label="Band extension" aria-valuemin={0} aria-valuemax={10} aria-valuenow={Math.round(f * 10)}
            onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(f + 0.1); if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(f - 0.1) }}
          >
            <div className="fit__ticks" aria-hidden>{Array.from({ length: 21 }, (_, i) => <i key={i} />)}</div>
            <div className="fit__fill" />
            <div className="fit__thumb" />
          </div>
        </div>
      </div>
    </section>
  )
}

const MATS = [
  { img: 'detail-2.webp', n: 'M1', name: 'Leather cushions', text: 'Soft, stitched by seam, shaped to seal without pressing.' },
  { img: 'detail-4.webp', n: 'M2', name: 'Brushed band', text: 'One continuous arc of aluminium over a padded leather spine.' },
  { img: 'detail-3.webp', n: 'M3', name: 'Control crown', text: 'Turn for volume. Fine knurling you can read with a thumb.' },
]

export function Materials() {
  const sec = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sec.current!
    const figs = el.querySelectorAll<HTMLElement>('.mat')
    const tws: gsap.core.Tween[] = []
    figs.forEach((f) => {
      const box = f.querySelector('.mat__img')!, img = f.querySelector('img')!
      if (reduced()) { gsap.set(box, { clipPath: 'inset(0% 0 0 0)' }); gsap.set(img, { scale: 1 }); return }
      tws.push(gsap.to(box, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: f, start: 'top 85%', once: true } }))
      tws.push(gsap.to(img, { scale: 1, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 85%', once: true } }))
      tws.push(gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }))
    })
    return () => tws.forEach((t) => { t.scrollTrigger?.kill(); t.kill() })
  }, [])
  const fade = useFadeIn<HTMLDivElement>()
  return (
    <section className="sec mats" ref={sec} aria-label="Materials">
      <div className="mats__intro" ref={fade}>
        <span className="mono blue" data-fade>Materials</span>
        <Reveal className="h-m" text="Three things your hands will remember." />
        <p className="small" data-fade>Stills from the Orbit One film.</p>
      </div>
      {MATS.map((m) => (
        <figure className="mat" key={m.n}>
          <div className="mat__img"><img src={asset(m.img)} alt={m.name} loading="lazy" decoding="async" /></div>
          <figcaption>
            <span className="mono">{m.n}</span>
            <b>{m.name}</b>
            <p className="small">{m.text}</p>
          </figcaption>
        </figure>
      ))}
    </section>
  )
}
