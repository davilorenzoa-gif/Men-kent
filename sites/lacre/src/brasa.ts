// Foto que queima com borda em brasa e revela a próxima. Shaders: Originkit
// "Liquid Burn Reveal" (brasa-base.ts), convertido de React pra JS puro pela GuDev:
// aqui vira uma sequência (tosta leve → média → forte → a taça), cada toque queima uma etapa.
import * as THREE from "three"
import {
    VERTEX_SRC, FRAGMENT_SRC, PLANE_H, OVERSCAN, TILT, REF_RATE, REF_BURN_VEL,
    MOUSE_RATE, RAGGED_CAP, FOV, CAM_Z,
} from "./brasa-base"

type Src = HTMLCanvasElement | string

export type Burn = { reset: () => void; ignite: (x?: number, y?: number) => void; stage: () => number }

const IDLE = 0, BURNING = 1, BURNED = 2

export function createBurn(host: HTMLElement, sources: Src[], onStage: (i: number) => void): Burn | null {
    let renderer: THREE.WebGLRenderer
    try {
        renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" })
    } catch {
        return null
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    const cv = renderer.domElement
    cv.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y"
    host.appendChild(cv)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100)
    camera.position.z = CAM_Z

    const textures: THREE.Texture[] = []
    const sizes: THREE.Vector2[] = []
    const loader = new THREE.TextureLoader()
    sources.forEach((s, i) => {
        if (typeof s === "string") {
            sizes[i] = new THREE.Vector2(1, 1)
            textures[i] = loader.load(s, (t) => {
                const img = t.image as HTMLImageElement
                sizes[i].set(img.naturalWidth || img.width, img.naturalHeight || img.height)
            })
        } else {
            textures[i] = new THREE.CanvasTexture(s)
            sizes[i] = new THREE.Vector2(s.width, s.height)
        }
        textures[i].minFilter = THREE.LinearFilter
        textures[i].generateMipmaps = false
    })

    const U: Record<string, THREE.IUniform> = {
        uTexture1: { value: textures[0] }, uTexture2: { value: textures[1] },
        uCenter: { value: new THREE.Vector2(0.5, 0.5) }, uFront: { value: -1 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) }, uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(1, 1) }, uDistortionStrength: { value: 0.3 },
        uEmberWidth: { value: 0.09 }, uRevealRadius: { value: 0.17 },
        uEmberColor: { value: new THREE.Vector3(1, 0.36, 0.06) },
        uSize1: { value: sizes[0] }, uSize2: { value: sizes[1] }, uTilt: { value: TILT },
    }
    const geometry = new THREE.PlaneGeometry(1, 1, 48, 48)
    const mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
        vertexShader: VERTEX_SRC, fragmentShader: FRAGMENT_SRC, uniforms: U, depthTest: false, depthWrite: false,
    }))
    scene.add(mesh)

    let cw = 0, ch = 0
    const resize = () => {
        const w = host.clientWidth || 800, h = host.clientHeight || 600
        if (w === cw && h === ch) return
        cw = w; ch = h
        renderer.setSize(w, h, false)
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        mesh.scale.set(PLANE_H * camera.aspect * OVERSCAN, PLANE_H * OVERSCAN, 1)
        ;(U.uResolution.value as THREE.Vector2).set(w, h)
    }
    resize()
    new ResizeObserver(resize).observe(host)

    let stage = 0
    let mode = IDLE
    let target = 0
    let front = -0.1
    let mx = 0.5, my = 0.5, tmx = 0.5, tmy = 0.5, cx = 0.5, cy = 0.5
    const R = () => (U.uRevealRadius.value as number)
    const aaOf = () => Math.min(Math.max(2 / (ch || 800), 0.0005), 0.05)
    const closedOf = () => -(aaOf() + 0.014 * R())
    const fullOf = () => {
        const A = (cw || 1200) / (ch || 800), ov = (OVERSCAN - 1) / 2
        const ox = cx * A, oy = cy
        const d = Math.max(
            Math.hypot(-ov * A - ox, -ov - oy), Math.hypot((1 + ov) * A - ox, -ov - oy),
            Math.hypot(-ov * A - ox, 1 + ov - oy), Math.hypot((1 + ov) * A - ox, 1 + ov - oy))
        return d + 0.35 * Math.min(R(), RAGGED_CAP) + 2 * R() * 0.09 + 4 * aaOf()
    }

    const setStage = (i: number) => {
        stage = i
        const a = i % textures.length, b = (i + 1) % textures.length
        U.uTexture1.value = textures[a]; U.uTexture2.value = textures[b]
        U.uSize1.value = sizes[a]; U.uSize2.value = sizes[b]
        front = closedOf()
        mode = IDLE
        onStage(a)
    }

    const toLocal = (e: PointerEvent) => {
        const r = host.getBoundingClientRect()
        return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height]
    }
    host.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") target = 1 })
    host.addEventListener("pointerleave", () => { target = 0 })
    host.addEventListener("pointermove", (e) => { [tmx, tmy] = toLocal(e) }, { passive: true })
    const api: Burn = {
        ignite(x?: number, y?: number) {
            if (mode !== IDLE) return
            if (x !== undefined && y !== undefined) { tmx = mx = x; tmy = my = y }
            cx = mx; cy = my
            mode = BURNING
        },
        reset() { setStage(0) },
        stage: () => stage % textures.length,
    }
    host.addEventListener("pointerdown", (e) => {
        const [x, y] = toLocal(e)
        api.ignite(e.pointerType === "mouse" ? undefined : x, e.pointerType === "mouse" ? undefined : y)
    })

    let raf = 0, visible = false, prev = performance.now(), elapsed = 0
    const tick = (now: number) => {
        raf = visible ? requestAnimationFrame(tick) : 0
        const dt = Math.min((now - prev) / 1000, 0.05)
        prev = now
        elapsed += dt
        const km = 1 - Math.exp(-MOUSE_RATE * dt)
        mx += (tmx - mx) * km; my += (tmy - my) * km
        if (mode === IDLE) {
            cx = mx; cy = my
            const goal = target > 0.5 ? R() : closedOf()
            front += (goal - front) * (1 - Math.exp(-REF_RATE * dt))
        } else if (mode === BURNING) {
            const full = fullOf()
            front = Math.min(front + REF_BURN_VEL * 1.15 * dt, full)
            if (front >= full) { mode = BURNED; setTimeout(() => setStage(stage + 1), 60) }
        }
        U.uTime.value = elapsed
        U.uFront.value = front
        ;(U.uCenter.value as THREE.Vector2).set(cx, cy)
        ;(U.uMouse.value as THREE.Vector2).set(mx, my)
        renderer.render(scene, camera)
    }
    new IntersectionObserver((en) => {
        visible = en[0].isIntersecting
        if (visible && !raf) { prev = performance.now(); raf = requestAnimationFrame(tick) }
    }, { threshold: 0.01 }).observe(host)

    setStage(0)
    return api
}
