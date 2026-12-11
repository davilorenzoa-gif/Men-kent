import { useEffect, useRef } from 'react'
import { Reveal } from '../components/ui'
import { gsap, reduced } from '../lib/motion'
import { asset } from '../lib/assets'

/**
 * Galeria gelatina (efeito 5 do vídeo de referência): rolar rápido faz as fotos atrasarem,
 * esticarem e balançarem como gelatina, cada coluna com uma mola diferente.
 */
const CARDS = [
  { img: 'jelly-g1.webp', tag: 'Cap', text: 'Concentric brushing on aluminium', h: 1.25 },
  { img: 'jelly-g2.webp', tag: 'Cushion', text: 'Leather with a stitched seam', h: 0.8 },
  { img: 'jelly-g3.webp', tag: 'Crown', text: 'Knurled, turn for volume', h: 1.1 },
  { img: 'jelly-g9.webp', tag: 'Rotunda', text: 'Orbit One in concrete and light', h: 0.75 },
  { img: 'jelly-g4.webp', tag: 'Keys', text: 'Two keys and the light ring', h: 1.2 },
  { img: 'jelly-g5.webp', tag: 'Yoke', text: 'A fork that lets the cup pivot', h: 0.95 },
  { img: 'jelly-g6.webp', tag: 'Band', text: 'One arc of brushed metal', h: 0.8 },
  { img: 'jelly-g8.webp', tag: 'Ring', text: 'Blue when you are listening', h: 1.2 },
  { img: 'jelly-g7.webp', tag: 'Silhouette', text: 'The whole shape, at rest', h: 0.95 },
]

export function JellyGallery() {
  const sec = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = sec.current!
    const cards = [...el.querySelectorAll<HTMLElement>('.jelly__card')]
    const imgs = cards.map((c) => c.querySelector('img')!)
    if (reduced()) return
    const cols = innerWidth < 768 ? 2 : 3
    const st = cards.map((_, i) => ({ y: 0, v: 0, k: 70 + (i % cols) * 26, c: 9 + (i % cols) * 1.5 }))
    let lastY = scrollY, vel = 0, raf = 0, vis = false, prev = performance.now()
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { prev = performance.now(); lastY = scrollY; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) } })
    io.observe(el)
    const tick = (now: number) => {
      if (!vis) return
      raf = requestAnimationFrame(tick)
      const dt = Math.min((now - prev) / 1000, 0.04)
      prev = now
      const y = scrollY
      const v = (y - lastY) / Math.max(dt, 0.001) // px/s
      lastY = y
      const dv = v - vel
      vel = v
      st.forEach((s, i) => {
        // a mudança de velocidade da página empurra a foto para trás; a mola puxa de volta
        s.v += (-s.k * s.y - s.c * s.v) * dt - dv * 0.022
        s.y += s.v * dt
        s.y = Math.max(-140, Math.min(140, s.y))
        const sk = Math.max(-9, Math.min(9, s.v * 0.012))
        cards[i].style.transform = `translate3d(0, ${s.y.toFixed(2)}px, 0) skewY(${sk.toFixed(2)}deg) scaleY(${(1 + Math.min(0.12, Math.abs(s.y) * 0.0012)).toFixed(4)})`
        imgs[i].style.transform = `scale(1.15) translateY(${(-s.y * 0.35).toFixed(2)}px)`
      })
    }
    // entrada: as fotos sobem com atraso por coluna
    const tw = gsap.from(el.querySelectorAll('.jelly__img'), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', stagger: 0.07, scrollTrigger: { trigger: el.querySelector('.jelly__grid'), start: 'top 85%', once: true } })
    return () => { cancelAnimationFrame(raf); io.disconnect(); tw.scrollTrigger?.kill(); tw.kill() }
  }, [])
  return (
    <section className="sec jelly" ref={sec} aria-label="Details">
      <div className="jelly__intro">
        <span className="mono blue">Materials, up close</span>
        <Reveal className="h-l" text={'Scroll fast.\nIt bends back.'} />
        <p className="lede">Stills from the Orbit One film. The page has a little give, like leather under a thumb.</p>
      </div>
      <div className="jelly__grid">
        {CARDS.map((c) => (
          <figure className="jelly__card" key={c.img} style={{ ['--h' as string]: c.h }}>
            <div className="jelly__img"><img src={asset(c.img)} alt={c.text} loading="lazy" decoding="async" /></div>
            <figcaption><span className="mono">{c.tag}</span><span className="small">{c.text}</span></figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}
