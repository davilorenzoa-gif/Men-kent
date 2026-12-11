import { useEffect, useRef, type ReactNode, type ElementType } from 'react'
import { gsap, ScrollTrigger, fine, reduced } from '../lib/motion'
import { video as videoSrc, videoFallback, asset } from '../lib/assets'

/** Texto que sobe palavra por palavra por trás de uma máscara (React Bits "Split Text", reescrito). */
export function Reveal({ text, as: Tag = 'h2', className, delay = 0, start = 'top 85%', immediate = false }: { text: string; as?: ElementType; className?: string; delay?: number; start?: string; immediate?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current!
    const inner = el.querySelectorAll('.mask > span')
    if (reduced()) return
    gsap.set(inner, { yPercent: 110 })
    const play = () => gsap.to(inner, { yPercent: 0, duration: 1.25, stagger: 0.06, delay, ease: 'expo.out' })
    if (immediate) {
      const on = () => play()
      if ((window as unknown as { __orbitIn?: boolean }).__orbitIn) on()
      else addEventListener('orbit:intro', on, { once: true })
      return () => removeEventListener('orbit:intro', on)
    }
    const st = ScrollTrigger.create({ trigger: el, start, once: true, onEnter: play })
    return () => st.kill()
  }, [delay, start, immediate])
  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {text.split('\n').map((line, li) => (
        <span key={li} style={{ display: 'block' }} aria-hidden>
          {line.split(' ').map((w, i) => (
            <span className="mask" key={i}>
              <span>{w}&nbsp;</span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}

/** Fade + subida simples ao entrar na tela. */
export function useFadeIn<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (reduced()) return
    const els = ref.current!.querySelectorAll('[data-fade]')
    gsap.set(els, { autoAlpha: 0, y: 24 })
    const st = ScrollTrigger.batch(els, { start: 'top 97%', once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 1.1 }) })
    return () => st.forEach((s) => s.kill())
  }, [])
  return ref
}

/** Botão magnético (React Bits "Magnet", reescrito): segue o cursor de leve e volta com mola. */
export function Magnetic({ children, strength = 0.32 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!fine() || reduced()) return
    const el = ref.current!
    const xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'elastic.out(1, 0.45)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'elastic.out(1, 0.45)' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
      const near = Math.hypot(dx, dy) < Math.max(r.width, r.height) * 0.9
      xTo(near ? dx * strength : 0)
      yTo(near ? dy * strength : 0)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [strength])
  return <span ref={ref} style={{ display: 'inline-block' }}>{children}</span>
}

/** Vídeo do Google Flow: pôster na hora, vídeo só perto da tela, pausa fora dela. */
export function FlowVideo({ name, className, alt = '' }: { name: string; className?: string; alt?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = ref.current!
    if (reduced()) return
    let loaded = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!loaded) { videoFallback(v, name); v.src = videoSrc(name); loaded = true }
          v.play().catch(() => {})
        } else v.pause()
      },
      { rootMargin: '30% 0px' },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [name])
  return <video ref={ref} className={className} poster={asset(`${name}-poster.webp`)} muted loop playsInline preload="none" aria-label={alt || undefined} aria-hidden={alt ? undefined : true} />
}

/** Arrastar para girar o fone (com inércia). */
export function useDragRotate<T extends HTMLElement>(scene: { dragY: number; dragVel: number; dragging: boolean }) {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current!
    let lx = 0, ly = 0, id = -1, locked: 'x' | 'y' | null = null
    const down = (e: PointerEvent) => { id = e.pointerId; lx = e.clientX; ly = e.clientY; locked = e.pointerType === 'mouse' ? 'x' : null; if (locked) start(e) }
    const start = (e: PointerEvent) => { scene.dragging = true; el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      const dx = e.clientX - lx, dy = e.clientY - ly
      if (!locked) {
        if (Math.abs(dx) + Math.abs(dy) < 6) return
        locked = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
        if (locked === 'x') start(e)
        else { id = -1; return }
      }
      if (locked !== 'x') return
      lx = e.clientX; ly = e.clientY
      const d = (dx / innerWidth) * 5.5
      scene.dragY += d
      scene.dragVel = d
    }
    const up = () => { id = -1; locked = null; scene.dragging = false }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up) }
  }, [scene])
  return ref
}
