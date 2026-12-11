import { useEffect, useRef } from 'react'
import { stickyProgress } from '../lib/motion'
import { FlowVideo } from '../components/ui'

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/**
 * Portal na letra (efeito 10 do vídeo de referência): o filme mora dentro do nome ORBIT;
 * a rolagem mergulha pelo miolo do "O" até o filme ocupar a tela.
 */
export function PortalLetter() {
  const sec = useRef<HTMLElement>(null)
  const title = 'Silence first. Then everything you came to hear.'
  useEffect(() => {
    const el = sec.current!
    const svg = el.querySelector<SVGSVGElement>('.portal__svg')!
    const text = svg.querySelectorAll<SVGTextElement>('text')
    const g = svg.querySelector<SVGGElement>('.portal__zoom')!
    const film = el.querySelector<HTMLElement>('.portal__film')!
    const hint = el.querySelector<HTMLElement>('.portal__hint')!
    const shade = el.querySelector<HTMLElement>('.portal__shade')!
    const copy = el.querySelector<HTMLElement>('.portal__copy')!
    const words = el.querySelectorAll('.w')
    let cx = 0, cy = 0, last = -1
    const layout = () => {
      const W = innerWidth, H = innerHeight
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      text.forEach((t) => { t.setAttribute('font-size', '100'); t.setAttribute('x', String(W / 2)); t.setAttribute('y', String(H / 2)) })
      const len = text[1].getComputedTextLength() || 300
      const fs = (100 * W * (W < 768 ? 0.92 : 0.84)) / len
      text.forEach((t) => { t.setAttribute('font-size', String(fs)); t.setAttribute('y', String(H / 2 + fs * 0.35)) })
      // mergulha pela haste esquerda do "O" (o miolo é vazado e daria no preto)
      try {
        const b = text[1].getExtentOfChar(0)
        cx = b.x + b.width * 0.13
        cy = b.y + b.height / 2 + fs * 0.02
      } catch { cx = W * 0.2; cy = H / 2 }
      apply(last < 0 ? 0 : last)
    }
    const apply = (p: number) => {
      last = p
      const e = ss(0.04, 0.5, p)
      const s = Math.exp(Math.log(90) * e * e)
      g.setAttribute('transform', `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`)
      svg.style.opacity = String(1 - ss(0.44, 0.52, p))
      film.style.transform = `scale(${1.35 - 0.35 * e})`
      hint.style.opacity = String(1 - ss(0.02, 0.1, p))
      shade.style.opacity = String(ss(0.52, 0.64, p))
      copy.style.opacity = String(ss(0.54, 0.64, p))
      copy.style.transform = `translateY(${(1 - ss(0.54, 0.7, p)) * 40}px)`
      const lit = ss(0.6, 0.92, p) * words.length
      words.forEach((w, i) => w.classList.toggle('on', i < lit))
    }
    document.fonts.ready.then(layout)
    layout()
    addEventListener('resize', layout)
    const st = stickyProgress(el, apply)
    return () => { st.kill(); removeEventListener('resize', layout) }
  }, [])
  return (
    <section className="sec portal" id="sound" ref={sec} data-opaque>
      <div className="portal__pin">
        <div className="portal__film"><FlowVideo name="hero-rotunda" alt="Orbit One floating in a concrete rotunda" /></div>
        <svg className="portal__svg" aria-hidden>
          <g className="portal__zoom">
            <mask id="portal-mask-2" maskUnits="userSpaceOnUse">
              <rect x="-1e5" y="-1e5" width="2e5" height="2e5" fill="#fff" />
              <text textAnchor="middle" fill="#000" className="portal__word">ORBIT</text>
            </mask>
            <rect x="-1e5" y="-1e5" width="2e5" height="2e5" fill="#050607" mask="url(#portal-mask-2)" />
            <text textAnchor="middle" fill="none" stroke="rgba(233,237,240,.35)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" className="portal__word">ORBIT</text>
          </g>
        </svg>
        <div className="portal__shade" />
        <div className="portal__top">
          <span className="kicker"><b>01</b>The Sound</span>
          <span className="portal__hint mono">Scroll to step inside the name</span>
        </div>
        <div className="portal__copy" style={{ opacity: 0 }}>
          <h2 className="h-l" aria-label={title}>
            {title.split(' ').map((w, i) => <span className="w" key={i} aria-hidden>{w} </span>)}
          </h2>
          <p className="lede">Orbit One opens a quiet room around you and lets the recording fill it. No boost, no tricks. The track, the way it was mixed.</p>
        </div>
      </div>
    </section>
  )
}
