import { useEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, fine, reduced } from '../lib/motion'
import { scene } from '../three/state'
import { video as videoSrc, asset } from '../lib/assets'

export const SECTIONS = [
  { id: 'sound', n: '01', name: 'The Sound' },
  { id: 'engineered', n: '02', name: 'Engineered' },
  { id: 'comfort', n: '03', name: 'Comfort' },
  { id: 'performance', n: '04', name: 'Performance' },
  { id: 'collection', n: '05', name: 'Collection' },
]

/** Abertura: anéis de órbita acendem com o progresso real (fontes + primeiro quadro do 3D), depois o fone se monta. */
export function Loader({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [n, setN] = useState(0)
  useEffect(() => {
    const el = ref.current!
    const rings = el.querySelectorAll<SVGCircleElement>('.lit')
    let target = 0, shown = 0, raf = 0, finished = false
    const steps = { fonts: false, stage: false, poster: false }
    const bump = () => (target = (Number(steps.fonts) + Number(steps.stage) + Number(steps.poster)) / 3)
    document.fonts.ready.then(() => { steps.fonts = true; bump() })
    const onReady = () => { steps.stage = true; bump() }
    if (scene.ready || !scene.webgl) onReady()
    addEventListener('orbit:ready', onReady)
    const img = new Image()
    img.onload = img.onerror = () => { steps.poster = true; bump() }
    img.src = asset('ambient-poster.webp')
    const safety = setTimeout(() => { steps.fonts = steps.stage = steps.poster = true; bump() }, 6000)
    const t0 = performance.now()
    let tl0 = t0
    const tick = () => {
      const now = performance.now(), dt = (now - tl0) / 1000
      tl0 = now
      // mínimo de ~1,2 s para a abertura respirar
      const cap = Math.min(1, (performance.now() - t0) / 1200)
      const goal = Math.min(target, cap)
      shown = goal > shown ? Math.min(goal, shown + dt * 1.6) : goal
      setN(Math.round(shown * 100))
      rings.forEach((r, i) => {
        const len = r.getTotalLength()
        const local = Math.min(1, Math.max(0, shown * rings.length - i))
        r.style.strokeDasharray = `${len}`
        r.style.strokeDashoffset = `${len * (1 - local)}`
      })
      if (shown >= 1 && !finished) {
        finished = true
        const tl = gsap.timeline({ onComplete: onDone })
        tl.to(el.querySelector('svg'), { scale: 0.2, opacity: 0, duration: 0.8, ease: 'expo.in' })
          .to(el.querySelector('.loader__meta'), { opacity: 0, duration: 0.4 }, 0)
          .to(el, { clipPath: 'inset(50% 0 50% 0)', duration: 0.9, ease: 'expo.inOut' }, 0.55)
          .add(() => {
            ;(window as unknown as { __orbitIn?: boolean }).__orbitIn = true
            dispatchEvent(new Event('orbit:intro'))
            gsap.to(scene, { intro: 0, duration: reduced() ? 0 : 2.2, ease: 'expo.out' })
            scene.pulse = 1.2
          }, 0.9)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf); clearTimeout(safety); removeEventListener('orbit:ready', onReady) }
  }, [onDone])
  return (
    <div className="loader" ref={ref} style={{ clipPath: 'inset(0 0 0 0)' }} role="status" aria-label="Loading Orbit Audio">
      <svg viewBox="-110 -110 220 220" aria-hidden>
        {[100, 78, 56, 34].map((r) => <circle key={r} r={r} />)}
        {[100, 78, 56, 34].map((r, i) => <circle key={'l' + r} className="lit" r={r} transform={`rotate(${-90 + i * 40})`} />)}
      </svg>
      <div className="loader__meta mono">
        <span>Orbit Audio</span>
        <span className="loader__count">{String(n).padStart(3, '0')}</span>
      </div>
    </div>
  )
}

export function Nav({ onFilm }: { onFilm: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const [cur, setCur] = useState('')
  useEffect(() => {
    let last = scrollY
    const onScroll = () => {
      const y = scrollY
      ref.current!.classList.toggle('is-hidden', y > last && y > innerHeight * 0.6)
      last = y
    }
    addEventListener('scroll', onScroll, { passive: true })
    const sts = SECTIONS.map((s) => ScrollTrigger.create({ trigger: '#' + s.id, start: 'top 50%', end: 'bottom 50%', onToggle: (st) => st.isActive && setCur(s.id), onLeaveBack: () => s.id === 'sound' && setCur('') }))
    return () => { removeEventListener('scroll', onScroll); sts.forEach((s) => s.kill()) }
  }, [])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [open])
  return (
    <>
      <header className="nav" ref={ref}>
        <a href="#top" className="nav__brand" aria-label="Orbit Audio, back to top"><i />ORBIT</a>
        <nav className="nav__links" aria-label="Sections">
          {SECTIONS.map((s) => (
            <a key={s.id} href={'#' + s.id} aria-current={cur === s.id}><small>{s.n}</small>{s.name}</a>
          ))}
        </nav>
        <button className="btn btn--line nav__cta" onClick={onFilm} data-cursor="Play"><span>Watch the film</span></button>
        <button className="nav__burger" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}><span /><span /></button>
      </header>
      <div id="menu" className={'menu' + (open ? ' is-open' : '')} aria-hidden={!open} inert={!open}>
        {SECTIONS.map((s) => (
          <a key={s.id} href={'#' + s.id} onClick={() => setOpen(false)}><small>{s.n}</small>{s.name}</a>
        ))}
        <a href="#experience" onClick={() => setOpen(false)}><small>06</small>Experience</a>
        <p className="small">Orbit Audio is a fictional brand. A concept experience by GuDev.</p>
      </div>
    </>
  )
}

/** Cursor: ponto + anel com rótulo sobre o que tem data-cursor (só mouse). */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  useEffect(() => {
    if (!fine()) return
    const el = ref.current!
    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' })
    const move = (e: PointerEvent) => {
      xTo(e.clientX); yTo(e.clientY)
      const t = (e.target as HTMLElement).closest?.('[data-cursor]') as HTMLElement | null
      setLabel(t?.dataset.cursor ?? '')
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])
  if (typeof window !== 'undefined' && !matchMedia('(pointer: fine)').matches) return null
  return (
    <div className={'cursor' + (label ? ' has-label' : '')} ref={ref} aria-hidden>
      <div className="cursor__dot" />
      <div className="cursor__ring">{label}</div>
    </div>
  )
}

/** O filme: os dois planos do Google Flow em sequência (close do logo → rotunda). */
export function Film({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const vid = useRef<HTMLVideoElement>(null)
  const clips = ['logo-reveal', 'hero-rotunda', 'macro']
  const [i, setI] = useState(0)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    ref.current!.querySelector<HTMLButtonElement>('.film__close')!.focus()
    document.body.style.overflow = 'hidden'
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') { e.preventDefault(); ref.current!.querySelector<HTMLButtonElement>('.film__close')!.focus() }
    }
    addEventListener('keydown', k)
    gsap.fromTo(ref.current, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', duration: 0.9, ease: 'expo.inOut' })
    return () => { removeEventListener('keydown', k); document.body.style.overflow = ''; prev?.focus() }
  }, [onClose])
  useEffect(() => {
    const v = vid.current!
    v.src = videoSrc(clips[i])
    v.play().catch(() => {})
  }, [i])
  return (
    <div className="film" ref={ref} role="dialog" aria-modal="true" aria-label="Orbit One film">
      <div className="film__bar mono">
        <span>Orbit One — the film · {String(i + 1).padStart(2, '0')}/{String(clips.length).padStart(2, '0')}</span>
        <button className="film__close" onClick={onClose}>Close</button>
      </div>
      <video ref={vid} playsInline muted autoPlay onEnded={() => setI((i + 1) % clips.length)} />
      <div className="film__steps" aria-hidden>{clips.map((c, k) => <i key={c} className={k === i ? 'on' : ''} />)}</div>
    </div>
  )
}
