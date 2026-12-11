import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { stickyProgress, reduced } from '../lib/motion'
import { asset } from '../lib/assets'

/**
 * Retrato de partículas (efeito 1 do vídeo de referência): o close do logo do filme do Flow
 * refeito em dezenas de milhares de pontos. A mão empurra os pontos como onda de som;
 * na rolagem eles chegam do escuro, se juntam e depois atravessam a câmera.
 */
const VERT = /* glsl */ `
uniform float uTime, uAssemble, uExit, uForce, uSize, uRatio;
uniform vec2 uMouse;
attribute vec3 aColor;
attribute vec4 aRnd;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 base = position;
  float luma = dot(aColor, vec3(0.299, 0.587, 0.114));
  // chegada: cada ponto tem seu atraso
  float a = clamp((uAssemble - aRnd.w * 0.45) / 0.55, 0.0, 1.0);
  a = 1.0 - pow(1.0 - a, 3.0);
  vec3 scatter = (aRnd.xyz - 0.5) * vec3(7.0, 4.5, 9.0);
  vec3 p = mix(base + scatter, base, a);
  // onda de som saindo do anel de luz
  float d0 = length(base.xy - vec2(0.55, -0.1));
  p.z += sin(d0 * 9.0 - uTime * 2.4) * 0.035 * (0.3 + luma);
  // a mão empurra
  vec2 dm = p.xy - uMouse;
  float f = exp(-dot(dm, dm) / 0.09) * uForce;
  p.xy += normalize(dm + 1e-4) * f * 0.42;
  p.z += f * (0.6 + aRnd.x);
  // saída: os pontos atravessam a câmera
  p.z += uExit * (2.0 + aRnd.y * 6.0);
  p.xy *= 1.0 + uExit * aRnd.z * 0.6;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uRatio * (0.55 + luma * 0.9) * (2.6 / -mv.z);
  vColor = aColor * (1.0 + f * 1.4);
  vAlpha = smoothstep(0.0, 0.25, a) * (1.0 - uExit * 0.85);
}`
const FRAG = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor * 1.25, vAlpha * smoothstep(0.5, 0.15, d));
}`

export function ParticlePortrait() {
  const sec = useRef<HTMLElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const canvas = cv.current!
    const mobile = innerWidth < 768
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' })
    } catch { return }
    const dpr = Math.min(devicePixelRatio, 2)
    renderer.setPixelRatio(dpr)
    const scene = new THREE.Scene()
    const cam = new THREE.PerspectiveCamera(35, 1, 0.1, 50)
    cam.position.z = 2.6
    const uni = {
      uTime: { value: 0 }, uAssemble: { value: 0 }, uExit: { value: 0 }, uForce: { value: 0 },
      uSize: { value: mobile ? 2.4 : 2.1 }, uRatio: { value: dpr }, uMouse: { value: new THREE.Vector2(9, 9) },
    }
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    let points: THREE.Points | null = null
    let aspect = 16 / 9

    const img = new Image()
    img.onload = () => {
      const W = mobile ? 320 : 560
      const H = Math.round((W * img.height) / img.width)
      aspect = img.width / img.height
      const c = document.createElement('canvas')
      c.width = W; c.height = H
      const g = c.getContext('2d', { willReadFrequently: true })!
      g.drawImage(img, 0, 0, W, H)
      const data = g.getImageData(0, 0, W, H).data
      const pos: number[] = [], col: number[] = [], rnd: number[] = []
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const i = (y * W + x) * 4
          const r = data[i] / 255, gg = data[i + 1] / 255, b = data[i + 2] / 255
          const l = 0.299 * r + 0.587 * gg + 0.114 * b
          if (l < 0.07) continue // o fundo escuro some: fica só o fone
          const jx = (Math.random() - 0.5) / W, jy = (Math.random() - 0.5) / H
          pos.push(((x / W - 0.5) + jx) * 2 * aspect, (-(y / H - 0.5) + jy) * 2, (l - 0.3) * 0.25)
          col.push(r, gg, b)
          rnd.push(Math.random(), Math.random(), Math.random(), Math.random())
        }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      geo.setAttribute('aColor', new THREE.Float32BufferAttribute(col, 3))
      geo.setAttribute('aRnd', new THREE.Float32BufferAttribute(rnd, 4))
      points = new THREE.Points(geo, mat)
      scene.add(points)
      setCount(pos.length / 3)
      resize()
    }
    img.src = asset('particles-src.jpg')

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight
      renderer.setSize(w, h, false)
      cam.aspect = w / h
      // enquadra a imagem inteira (largura no celular, altura no computador)
      const fit = Math.max(aspect / cam.aspect, 1)
      cam.position.z = (fit > 1 ? 0.96 * fit : 1.5) / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))
      cam.updateProjectionMatrix()
    }
    addEventListener('resize', resize)

    // mão: posição no plano z = 0
    const target = new THREE.Vector2(9, 9)
    let force = 0, lastMove = 0
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = -((e.clientY - r.top) / r.height) * 2 + 1
      const hh = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z
      target.set(nx * hh * cam.aspect, ny * hh)
      lastMove = performance.now()
    }
    const onLeave = () => target.set(9, 9)
    const pin = sec.current!.querySelector<HTMLElement>('.pp__pin')!
    pin.addEventListener('pointermove', onMove)
    pin.addEventListener('pointerdown', onMove)
    pin.addEventListener('pointerleave', onLeave)

    let p = 0, vis = false, raf = 0
    const st = stickyProgress(sec.current!, (v) => (p = v))
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { cancelAnimationFrame(raf); raf = requestAnimationFrame(tick) } })
    io.observe(canvas)
    const clock = new THREE.Timer()
    const red = reduced()
    const tick = () => {
      if (!vis) return
      raf = requestAnimationFrame(tick)
      clock.update()
      const dt = Math.min(clock.getDelta(), 0.05)
      uni.uTime.value += red ? 0 : dt
      const goalA = red ? 1 : Math.min(1, p / 0.32)
      uni.uAssemble.value += (goalA - uni.uAssemble.value) * (1 - Math.exp(-dt * 6))
      const goalE = red ? 0 : Math.max(0, (p - 0.8) / 0.2)
      uni.uExit.value += (goalE * goalE - uni.uExit.value) * (1 - Math.exp(-dt * 6))
      const moving = performance.now() - lastMove < 140
      force += ((moving ? 1 : 0.35) - force) * (1 - Math.exp(-dt * (moving ? 10 : 2)))
      uni.uForce.value = target.x > 8 ? force * 0 : force
      uni.uMouse.value.lerp(target, 1 - Math.exp(-dt * 12))
      if (points) {
        points.rotation.y = (uni.uMouse.value.x > 8 ? 0 : uni.uMouse.value.x) * 0.06
        points.rotation.x = (uni.uMouse.value.y > 8 ? 0 : -uni.uMouse.value.y) * 0.05
      }
      renderer.render(scene, cam)
    }
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); st.kill(); removeEventListener('resize', resize)
      pin.removeEventListener('pointermove', onMove); pin.removeEventListener('pointerdown', onMove); pin.removeEventListener('pointerleave', onLeave)
      points?.geometry.dispose(); mat.dispose(); renderer.dispose()
    }
  }, [])

  return (
    <section className="sec pp" ref={sec} data-opaque aria-label="Orbit One drawn in points of light">
      <div className="pp__pin" data-cursor="Touch">
        <canvas className="pp__canvas" ref={cv} aria-hidden />
        <div className="pp__copy">
          <span className="mono blue">{count ? `${count.toLocaleString('en-US')} points of light` : 'Points of light'}</span>
          <h3 className="h-m">Touch the sound.</h3>
          <p className="small">Orbit One, redrawn from the film one point at a time. Move your hand across it and the light moves with you.</p>
        </div>
      </div>
    </section>
  )
}
