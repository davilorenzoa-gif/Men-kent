import { useCallback, useEffect, useRef, useState } from 'react'
import { Stage } from './three/stage'
import { scene } from './three/state'
import { Loader, Nav, Cursor, Film } from './components/chrome'
import { Hero, Engineered, Macro, Comfort } from './sections/Story'
import { PortalLetter } from './effects/PortalLetter'
import { ParticlePortrait } from './effects/ParticlePortrait'
import { JellyGallery } from './effects/JellyGallery'
import { PhotoTunnel } from './effects/PhotoTunnel'
import { Performance, Collection, Experience, Footer } from './sections/Finale'
import { gsap, ScrollTrigger, reduced } from './lib/motion'
import { asset, video, videoFallback } from './lib/assets'

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(true)
  const [film, setFilm] = useState(false)
  const [webgl, setWebgl] = useState(true)

  useEffect(() => {
    history.scrollRestoration = 'manual'
    scrollTo(0, 0)
    let stage: Stage | null = null
    try {
      stage = new Stage(canvas.current!)
      stage.init()
    } catch (e) {
      console.warn('WebGL indisponível, usando imagem', e)
      scene.webgl = false
      scene.intro = 0
      setWebgl(false)
    }
    // vídeo ambiente atrás do fone: mais forte no topo, some nas seções de leitura
    const v = backdrop.current!.querySelector('video')
    if (v && !reduced()) { videoFallback(v, 'ambient'); v.src = video('ambient'); v.play().catch(() => {}) }
    const sts = [...document.querySelectorAll<HTMLElement>('[data-bg]')].map((el) =>
      ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 45%', onToggle: (s) => s.isActive && gsap.to(backdrop.current, { opacity: Number(el.dataset.bg) / 0.42, duration: 1.2, ease: 'power2.out' }) }),
    )
    const refresh = () => { ScrollTrigger.refresh(); stage?.measure() }
    document.fonts.ready.then(refresh)
    addEventListener('load', refresh)
    return () => { stage?.destroy(); sts.forEach((s) => s.kill()); removeEventListener('load', refresh) }
  }, [])

  const done = useCallback(() => setLoading(false), [])
  const openFilm = useCallback(() => setFilm(true), [])
  const closeFilm = useCallback(() => setFilm(false), [])

  return (
    <>
      <div className="backdrop" ref={backdrop} aria-hidden>
        <video muted loop playsInline poster={asset('ambient-poster.webp')} />
      </div>
      <canvas className="stage" ref={canvas} aria-hidden style={{ display: webgl ? 'block' : 'none' }} />
      {!webgl && <div className="stage-fallback" aria-hidden><img src={asset('hero-rotunda-poster.webp')} alt="" /></div>}
      <Nav onFilm={openFilm} />
      <main>
        <Hero onFilm={openFilm} />
        <PortalLetter />
        <ParticlePortrait />
        <Engineered />
        <Macro />
        <Comfort />
        <JellyGallery />
        <Performance />
        <Collection />
        <PhotoTunnel />
        <Experience onFilm={openFilm} />
      </main>
      <Footer />
      <Cursor />
      <div className="grain" aria-hidden />
      {film && <Film onClose={closeFilm} />}
      {loading && <Loader onDone={done} />}
    </>
  )
}
