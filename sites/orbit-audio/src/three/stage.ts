import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildHeadphones, type Parts } from './headphones'
import { scene, labels } from './state'
import { PRODUCT_GLB } from '../data/product'

/**
 * Palco fixo atrás da página. Cada seção com data-pose vira uma "âncora" na rolagem;
 * entre âncoras a pose é interpolada, dentro de uma seção alta (sticky) a pose recebe o progresso p.
 */
type Pose = { x: number; y: number; s: number; rx: number; ry: number; rz: number; explode: number; spin: number; drag: number }
type PoseFn = (p: number, mobile: boolean) => Pose

const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const P = (o: Partial<Pose>): Pose => ({ x: 0, y: 0, s: 1, rx: 0.1, ry: 0, rz: 0, explode: 0, spin: 0, drag: 0, ...o })

export const POSES: Record<string, PoseFn> = {
  hero: (_p, m) => (m ? P({ y: 0.24, s: 1.08, rx: 0.16, ry: -0.5, spin: 1, drag: 1 }) : P({ x: 0.03, y: -0.02, s: 1.08, rx: 0.14, ry: -0.55, spin: 1, drag: 1 })),
  engineered: (p, m) => {
    const e = ss(0.06, 0.42, p) * (1 - ss(0.84, 0.98, p)) // explode e remonta no fim
    return m
      ? P({ y: 0.36, s: 0.95 - e * 0.5, rx: 0.12, ry: -1.0 + p * 0.55, explode: e })
      : P({ x: 0.3, y: 0.04, s: 0.92 - e * 0.32, rx: 0.12, ry: -1.05 + p * 0.6, rz: -0.04, explode: e })
  },
  comfort: (_p, m) => (m ? P({ y: 0.34, s: 0.95, rx: 0.06, ry: 0.0 }) : P({ x: 0.27, y: 0.0, s: 0.98, rx: 0.08, ry: 0.02 })),
  performance: (_p, m) => (m ? P({ x: 0.05, y: 0.62, s: 1.15, rx: 0.15, ry: -1.42, rz: 0.02 }) : P({ x: 0.38, y: 0.2, s: 1.25, rx: 0.16, ry: -1.36, rz: 0.04 })),
  collection: (_p, m) => (m ? P({ y: 0.12, s: 1.0, rx: 0.14, ry: -0.45, spin: 0.6, drag: 1 }) : P({ x: 0, y: 0.02, s: 1.02, rx: 0.14, ry: -0.5, spin: 0.6, drag: 1 })),
}

type Anchor = { el: HTMLElement; name: string; start: number; end: number }

export class Stage {
  renderer!: THREE.WebGLRenderer
  scene3 = new THREE.Scene()
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  holder = new THREE.Group() // posição/escala da pose
  tilt = new THREE.Group() // inclinação do cursor
  model!: Parts
  anchors: Anchor[] = []
  opaque: HTMLElement[] = []
  mobile = false
  pose = P({})
  mouse = new THREE.Vector2()
  mouseS = new THREE.Vector2()
  key!: THREE.SpotLight
  rim!: THREE.DirectionalLight
  spinT = 0
  raf = 0
  visible = true
  lastScroll = -1
  lowPower = false

  static isMobile() {
    return matchMedia('(max-width: 767px), (max-width: 1024px) and (orientation: portrait)').matches
  }

  constructor(private canvas: HTMLCanvasElement) {}

  init() {
    this.mobile = Stage.isMobile()
    this.lowPower = this.mobile || (navigator.hardwareConcurrency ?? 8) <= 4
    const r = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: !this.lowPower, alpha: true, powerPreference: 'high-performance' })
    r.setPixelRatio(Math.min(devicePixelRatio, this.lowPower ? 1.5 : 2))
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1.05
    r.outputColorSpace = THREE.SRGBColorSpace
    this.renderer = r

    const pmrem = new THREE.PMREMGenerator(r)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    this.scene3.environment = env
    this.scene3.environmentIntensity = 1.0
    pmrem.dispose()

    // Luz de cinema: chave alta e fria pela esquerda, contraluz azul atrás, preenchimento quase nada
    this.key = new THREE.SpotLight('#e9f1ff', 38, 14, 0.5, 0.7, 1.4)
    this.key.position.set(-3.2, 4.2, 3.6)
    this.scene3.add(this.key, this.key.target)
    this.rim = new THREE.DirectionalLight('#5aa8ff', 2.2)
    this.rim.position.set(2.5, 1.5, -4)
    this.scene3.add(this.rim)
    const fill = new THREE.DirectionalLight('#9fb4c8', 0.35)
    fill.position.set(3, -1, 3)
    this.scene3.add(fill)

    this.camera.position.set(0, 0, 7)
    this.scene3.add(this.holder)
    this.holder.add(this.tilt)

    this.model = buildHeadphones({ mobile: this.mobile })
    this.tilt.add(this.model.root)
    if (PRODUCT_GLB) this.loadGlb(PRODUCT_GLB)

    this.measure()
    addEventListener('resize', this.onResize)
    addEventListener('pointermove', this.onMove, { passive: true })
    new ResizeObserver(() => this.measure()).observe(document.body)
    this.onResize()
    this.loop()
  }

  /** Troca o fone feito em código por um GLB real, mantendo poses, luz e interações de giro. */
  async loadGlb(url: string) {
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
    const gltf = await new GLTFLoader().loadAsync(url)
    const obj = gltf.scene
    const box = new THREE.Box3().setFromObject(obj)
    const size = box.getSize(new THREE.Vector3()).y || 1
    obj.scale.setScalar(2.1 / size)
    obj.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(2.1 / size))
    this.model.root.visible = false
    this.tilt.add(obj)
  }

  measure = () => {
    const y = scrollY
    this.anchors = [...document.querySelectorAll<HTMLElement>('[data-pose]')].map((el) => {
      const r = el.getBoundingClientRect()
      const top = r.top + y
      return { el, name: el.dataset.pose!, start: top, end: Math.max(top, top + r.height - innerHeight) }
    })
    this.opaque = [...document.querySelectorAll<HTMLElement>('[data-opaque]')]
  }

  onResize = () => {
    const w = innerWidth, h = innerHeight
    this.mobile = Stage.isMobile()
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    // no celular em pé, afasta a câmera para o fone caber na largura
    this.camera.fov = w / h < 0.8 ? 38 : 30
    this.camera.updateProjectionMatrix()
    this.measure()
  }

  onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
  }

  /** Pose do quadro atual a partir da rolagem. */
  currentPose(): Pose {
    const A = this.anchors
    if (!A.length) return POSES.hero(0, this.mobile)
    const y = scrollY
    const fn = (a: Anchor, p: number) => (POSES[a.name] ?? POSES.hero)(p, this.mobile)
    if (y <= A[0].start) return fn(A[0], 0)
    for (let i = 0; i < A.length; i++) {
      const a = A[i]
      if (y >= a.start && y <= a.end) return fn(a, a.end > a.start ? (y - a.start) / (a.end - a.start) : 0)
      const b = A[i + 1]
      if (b && y > a.end && y < b.start) {
        const t = ss(a.end, b.start, y)
        const pa = fn(a, 1), pb = fn(b, 0)
        const o = {} as Pose
        for (const k of Object.keys(pa) as (keyof Pose)[]) o[k] = pa[k] + (pb[k] - pa[k]) * t
        return o
      }
    }
    return fn(A[A.length - 1], 1)
  }

  covered() {
    const h = innerHeight
    for (const el of this.opaque) {
      const r = el.getBoundingClientRect()
      if (r.top <= 0 && r.bottom >= h) return true
    }
    return false
  }

  clock = new THREE.Timer()
  vtmp = new THREE.Vector3()

  loop = () => {
    this.raf = requestAnimationFrame(this.loop)
    this.clock.update()
    const dt = Math.min(this.clock.getDelta(), 0.05)
    if (document.hidden || this.covered()) return

    const target = this.currentPose()
    const k = 1 - Math.exp(-dt * 7)
    for (const key of Object.keys(target) as (keyof Pose)[]) this.pose[key] += (target[key] - this.pose[key]) * k
    const p = this.pose

    // tamanho da tela no plano z = 0
    const vh = 2 * this.camera.position.z * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2))
    const vw = vh * this.camera.aspect
    const fitScale = Math.min(vh / 2.6, (vw * 0.92) / 2.4)
    this.holder.position.set(p.x * vw * 0.5, p.y * vh * 0.5, 0)
    this.holder.scale.setScalar(fitScale * p.s * 0.7)

    // giro: pose + arraste com inércia + giro lento de vitrine
    if (!scene.dragging) {
      scene.dragY += scene.dragVel
      scene.dragVel *= Math.pow(0.04, dt)
      // sem arraste, volta devagar para a pose quando a seção não aceita giro
      if (p.drag < 0.5) scene.dragY += (0 - scene.dragY) * (1 - Math.exp(-dt * 2))
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!reduce) this.spinT += dt * p.spin
    const idle = Math.sin(this.spinT * 0.35) * 0.28
    this.model.root.rotation.set(p.rx, p.ry + idle + scene.dragY, p.rz)

    // o cursor inclina de leve e move a luz-chave
    this.mouseS.lerp(this.mouse, 1 - Math.exp(-dt * 4))
    this.tilt.rotation.set(-this.mouseS.y * 0.12, this.mouseS.x * 0.22, 0)
    this.key.position.x = -3.2 + this.mouseS.x * 2.2
    this.key.position.y = 4.2 + this.mouseS.y * 1.2

    // flutuação
    if (!reduce) this.model.root.position.y = -0.04 + Math.sin(this.clock.getElapsed() * 0.9) * 0.025

    this.model.setExplode(Math.round((p.explode + scene.intro * 0.9) * 1000) / 1000)
    this.model.setFit(scene.fit)
    this.model.setDial(scene.dial)
    scene.pulse *= Math.pow(0.15, dt)
    const breath = reduce ? 0 : Math.sin(this.clock.getElapsed() * 1.6) * 0.08
    this.model.setLed(Math.min(1.4, scene.led * (0.85 + breath) + scene.pulse))
    this.model.setFinish(scene.finish, 1 - Math.exp(-dt * 5))

    this.renderer.render(this.scene3, this.camera)
    this.updateLabels()
    if (!scene.ready) {
      scene.ready = true
      dispatchEvent(new Event('orbit:ready'))
    }
  }

  updateLabels() {
    if (!labels.size) return
    for (const [el, part] of labels) {
      const o = this.model.anchors[part]
      o.getWorldPosition(this.vtmp)
      this.vtmp.project(this.camera)
      el.style.setProperty('--px', `${((this.vtmp.x + 1) / 2) * innerWidth}px`)
      el.style.setProperty('--py', `${((1 - this.vtmp.y) / 2) * innerHeight}px`)
    }
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    removeEventListener('resize', this.onResize)
    removeEventListener('pointermove', this.onMove)
    this.model.dispose()
    this.renderer.dispose()
  }
}
