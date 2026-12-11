import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { stickyProgress, reduced } from '../lib/motion'
import { asset } from '../lib/assets'

/**
 * Túnel de fotos (efeito 8 do vídeo de referência): quadros dos 4 filmes do Flow forrando um túnel;
 * a rolagem voa por dentro, gira e acelera até a luz azul do fim.
 */
export function PhotoTunnel() {
  const sec = useRef<HTMLElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = cv.current!
    const mobile = innerWidth < 768
    let renderer: THREE.WebGLRenderer
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }) } catch { return }
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#050607')
    scene.fog = new THREE.Fog('#050607', 4, 22)
    const cam = new THREE.PerspectiveCamera(70, 1, 0.1, 60)
    const loader = new THREE.TextureLoader()
    const texs = Array.from({ length: 20 }, (_, i) => {
      const t = loader.load(asset(`tunnel/t${String(i + 1).padStart(2, '0')}.webp`))
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 4
      return t
    })
    const rings = mobile ? 16 : 22, per = 8, R = 2.3, gap = 2.0
    const geo = new THREE.PlaneGeometry(1.72, 0.97)
    const tunnel = new THREE.Group()
    const mats: THREE.MeshBasicMaterial[] = []
    let k = 0
    for (let r = 0; r < rings; r++)
      for (let i = 0; i < per; i++) {
        const a = (i / per) * Math.PI * 2 + (r % 2) * (Math.PI / per)
        const m = new THREE.MeshBasicMaterial({ map: texs[(k++ * 7) % texs.length], side: THREE.DoubleSide, fog: true })
        mats.push(m)
        const mesh = new THREE.Mesh(geo, m)
        mesh.position.set(Math.cos(a) * R, Math.sin(a) * R, -r * gap)
        mesh.up.set(0, 0, 1) // lado comprido da foto na volta do anel
        mesh.lookAt(0, 0, -r * gap)
        tunnel.add(mesh)
      }
    // luz do fim do túnel
    const glow = new THREE.Mesh(new THREE.CircleGeometry(2.6, 64), new THREE.MeshBasicMaterial({ color: '#3d9bff', transparent: true, opacity: 0.0, fog: false }))
    glow.position.z = -rings * gap - 1
    tunnel.add(glow)
    scene.add(tunnel)

    const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.8 ? 85 : 70; cam.updateProjectionMatrix() }
    resize()
    addEventListener('resize', resize)
    const mouse = new THREE.Vector2()
    const onMove = (e: PointerEvent) => mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)
    addEventListener('pointermove', onMove, { passive: true })
    const flash = sec.current!.querySelector<HTMLElement>('.tunnel__flash')!
    const words = sec.current!.querySelectorAll<HTMLElement>('.tunnel__line')
    let p = 0, ps = 0, vis = false, raf = 0
    const st = stickyProgress(sec.current!, (v) => (p = v))
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) } })
    io.observe(canvas)
    const red = reduced()
    const tick = () => {
      if (!vis) return
      raf = requestAnimationFrame(tick)
      const prevPs = ps
      ps += (p - ps) * 0.12
      const speed = Math.abs(ps - prevPs) * 60
      const z = 2 - ps * (rings * gap - 2)
      cam.position.z = z
      cam.position.x += (mouse.x * 0.5 - cam.position.x) * 0.06
      cam.position.y += (-mouse.y * 0.4 - cam.position.y) * 0.06
      cam.lookAt(cam.position.x * 0.3, cam.position.y * 0.3, z - 5)
      tunnel.rotation.z = red ? 0 : ps * Math.PI * 1.4
      cam.fov += ((innerWidth / innerHeight < 0.8 ? 85 : 70) + speed * 40 - cam.fov) * 0.1 // acelera = abre a lente
      cam.updateProjectionMatrix()
      ;(glow.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (ps - 0.7) / 0.3)
      flash.style.opacity = String(Math.max(0, (ps - 0.9) / 0.1))
      words.forEach((w, i) => {
        const c = 0.18 + i * 0.26
        const o = Math.max(0, 1 - Math.abs(ps - c) / 0.11)
        w.style.opacity = String(o)
        w.style.transform = `translate(-50%, -50%) scale(${0.85 + (ps - c + 0.11) * 1.4})`
      })
      renderer.render(scene, cam)
    }
    return () => { cancelAnimationFrame(raf); io.disconnect(); st.kill(); removeEventListener('resize', resize); removeEventListener('pointermove', onMove); geo.dispose(); mats.forEach((m) => m.dispose()); texs.forEach((t) => t.dispose()); renderer.dispose() }
  }, [])
  return (
    <section className="sec tunnel" ref={sec} data-opaque aria-label="Into the film">
      <div className="tunnel__pin">
        <canvas className="tunnel__canvas" ref={cv} aria-hidden />
        <p className="tunnel__line h-l">Every frame.</p>
        <p className="tunnel__line h-l">Every angle.</p>
        <p className="tunnel__line h-l">One ring of light.</p>
        <div className="tunnel__flash" aria-hidden />
      </div>
    </section>
  )
}
